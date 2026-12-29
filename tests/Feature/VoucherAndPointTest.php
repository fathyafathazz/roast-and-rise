<?php

namespace Tests\Feature;

use App\Enums\PointLedgerType;
use App\Models\Category;
use App\Models\Order;
use App\Models\PointLedger;
use App\Models\Product;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VoucherAndPointTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_crud_vouchers_and_non_admin_is_forbidden(): void
    {
        $admin = User::factory()->admin()->create();
        $kasir = User::factory()->kasir()->create();

        $this->actingAs($kasir)
            ->post('/admin/vouchers', [
                'code' => 'NOPE10',
                'name' => 'Blocked',
                'discount_type' => 'fixed',
                'discount_value' => 5000,
            ])
            ->assertForbidden();

        $this->actingAs($admin)
            ->post('/admin/vouchers', [
                'code' => 'morning10',
                'name' => 'Diskon Pagi 10%',
                'discount_type' => 'percent',
                'discount_value' => 10,
                'min_subtotal' => 50000,
                'max_discount' => 20000,
                'usage_limit' => 5,
            ])
            ->assertRedirect();

        $voucher = Voucher::where('code', 'MORNING10')->firstOrFail();
        $this->assertSame('percent', $voucher->discount_type);
        $this->assertSame(10, $voucher->discount_value);
    }

    public function test_voucher_validation_rejects_expired_quota_full_and_below_min_subtotal(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Americano',
            'slug' => 'americano',
            'price' => 30000,
        ]);

        Voucher::create([
            'code' => 'EXPIRED10',
            'name' => 'Expired',
            'discount_type' => 'fixed',
            'discount_value' => 5000,
            'expires_at' => now()->subDay(),
            'is_active' => true,
        ]);

        Voucher::create([
            'code' => 'FULL10',
            'name' => 'Quota Full',
            'discount_type' => 'fixed',
            'discount_value' => 5000,
            'usage_limit' => 1,
            'used_count' => 1,
            'is_active' => true,
        ]);

        Voucher::create([
            'code' => 'MIN100K',
            'name' => 'Min 100k',
            'discount_type' => 'fixed',
            'discount_value' => 10000,
            'min_subtotal' => 100000,
            'is_active' => true,
        ]);

        foreach (['EXPIRED10', 'FULL10', 'MIN100K'] as $idx => $code) {
            $this->actingAs($user)->post('/orders', [
                'idempotency_key' => "v-fail-{$idx}",
                'customer_name' => 'Nadia',
                'order_type' => 'takeaway',
                'voucher_code' => $code,
                'items' => [['product_id' => $product->id, 'quantity' => 1]],
            ])->assertSessionHasErrors('voucher_code');
        }

        $this->assertSame(0, Order::count());
    }

    public function test_points_redeem_prevents_negative_balance_and_earn_is_idempotent_on_paid(): void
    {
        config(['services.doku.secret_key' => 'test-secret']);
        config(['roast.payment_driver' => 'sandbox']);

        $customer = User::factory()->create(['points_balance' => 100]);
        $kasir = User::factory()->kasir()->create();
        $category = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Brown Butter Latte',
            'slug' => 'brown-butter-latte',
            'price' => 50000,
        ]);

        Voucher::create([
            'code' => 'RISE5000',
            'name' => 'Potongan 5rb',
            'discount_type' => 'fixed',
            'discount_value' => 5000,
            'min_subtotal' => 30000,
            'is_active' => true,
        ]);

        // Redeem melebihi saldo ditolak
        $this->actingAs($customer)->post('/orders', [
            'idempotency_key' => 'pts-fail-1',
            'customer_name' => $customer->name,
            'order_type' => 'takeaway',
            'points_to_redeem' => 150,
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->assertSessionHasErrors('points_to_redeem');

        // Checkout valid: 2x 50.000 = 100.000 - 5.000 (voucher) - 10.000 (100 poin) = 85.000
        $this->actingAs($customer)->post('/orders', [
            'idempotency_key' => 'pts-ok-1',
            'customer_name' => $customer->name,
            'order_type' => 'takeaway',
            'voucher_code' => 'RISE5000',
            'points_to_redeem' => 100,
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->assertRedirect();

        $order = Order::where('idempotency_key', 'pts-ok-1')->firstOrFail();
        $this->assertSame(5000, $order->voucher_discount);
        $this->assertSame(100, $order->points_redeemed);
        $this->assertSame(10000, $order->points_discount);
        $this->assertSame(85000, $order->total_amount);
        $this->assertSame(0, $customer->fresh()->points_balance);

        // Verifikasi lunas -> earn floor(85000 / 10000) = 8 poin
        $this->actingAs($kasir)
            ->patch("/staff/orders/{$order->id}/verify-payment")
            ->assertRedirect();

        $this->assertSame(8, $customer->fresh()->points_balance);

        // Webhook ulang tidak boleh double-earn
        $payload = json_encode([
            'invoice_number' => $order->payment_reference,
            'status' => 'PAID',
        ]);
        $sig = hash_hmac('sha256', $payload, 'test-secret');

        $this->call('POST', '/webhooks/doku', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_DOKU_SIGNATURE' => $sig,
        ], $payload)->assertOk();

        $this->assertSame(8, $customer->fresh()->points_balance);
        $this->assertSame(
            1,
            PointLedger::where('order_id', $order->id)->where('type', PointLedgerType::Earn)->count(),
        );

        // Batalkan order -> void/reversal net (-100 + 8 = -92 -> reversal +92 -> saldo kembali 100)
        $this->actingAs($kasir)
            ->patch("/staff/orders/{$order->id}/status", ['order_status' => 'cancelled'])
            ->assertRedirect();

        $this->assertSame(100, $customer->fresh()->points_balance);
        $this->assertSame(
            1,
            PointLedger::where('order_id', $order->id)->where('type', PointLedgerType::Void)->count(),
        );
    }
}
