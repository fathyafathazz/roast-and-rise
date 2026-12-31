<?php

namespace Tests\Feature;

use App\Enums\DeliveryStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PaymentAndDeliveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_quick_demo_login_can_switch_from_kasir_to_customer_cleanly(): void
    {
        config(['roast.demo_mode' => true]);

        $kasir = User::factory()->kasir()->create([
            'email' => 'kasir@roastandrise.test',
            'name' => 'Kasir Pagi',
        ]);
        $customer = User::factory()->create([
            'email' => 'pelanggan@roastandrise.test',
            'name' => 'Nadia Kusuma',
        ]);

        $this->actingAs($kasir)
            ->post('/auth/demo', ['role' => 'user'])
            ->assertRedirect('/menu');

        $this->assertAuthenticatedAs($customer);
    }

    public function test_manual_vs_sandbox_payment_driver_initiation(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Americano',
            'slug' => 'americano',
            'price' => 28000,
        ]);

        config(['roast.payment_driver' => 'manual']);
        $this->actingAs($user)->post('/orders', [
            'idempotency_key' => 'drv-manual-1',
            'customer_name' => 'Nadia',
            'order_type' => 'takeaway',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->assertRedirect();

        $manualOrder = Order::where('idempotency_key', 'drv-manual-1')->firstOrFail();
        $this->assertSame('qris_manual', $manualOrder->payment_method);
        $this->assertNull($manualOrder->payment_url);

        config(['roast.payment_driver' => 'sandbox']);
        $this->actingAs($user)->post('/orders', [
            'idempotency_key' => 'drv-sandbox-1',
            'customer_name' => 'Nadia',
            'order_type' => 'delivery',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->assertRedirect();

        $sandboxOrder = Order::where('idempotency_key', 'drv-sandbox-1')->firstOrFail();
        $this->assertSame('doku', $sandboxOrder->payment_method);
        $this->assertNotNull($sandboxOrder->payment_url);
        $this->assertSame(DeliveryStatus::Pending, $sandboxOrder->delivery_status);
        $this->assertNotNull($sandboxOrder->expires_at);
    }

    public function test_manual_proof_upload_guard_and_staff_verification_roles(): void
    {
        Storage::fake('public');

        $customer = User::factory()->create();
        $kasir = User::factory()->kasir()->create();

        $order = Order::create([
            'order_number' => 'RR-20261229-PAY01',
            'user_id' => $customer->id,
            'customer_name' => $customer->name,
            'order_type' => 'delivery',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::Pending,
            'delivery_status' => DeliveryStatus::Pending,
            'subtotal' => 40000,
            'total_amount' => 40000,
        ]);

        config(['roast.demo_mode' => true]);
        $this->actingAs($customer)
            ->post("/orders/{$order->id}/proof", [
                'proof_file' => UploadedFile::fake()->image('bukti.jpg'),
            ])
            ->assertForbidden();

        $this->actingAs($customer)
            ->post("/orders/{$order->id}/proof", [
                'proof_note' => 'Transfer BCA a.n. Nadia',
            ])
            ->assertRedirect();

        $this->assertSame(PaymentStatus::PendingVerification, $order->fresh()->payment_status);

        // Pelanggan tidak boleh verifikasi pembayaran
        $this->actingAs($customer)
            ->patch("/staff/orders/{$order->id}/verify-payment")
            ->assertForbidden();

        // Kasir boleh verifikasi pembayaran
        $this->actingAs($kasir)
            ->patch("/staff/orders/{$order->id}/verify-payment")
            ->assertRedirect();

        $order->refresh();
        $this->assertSame(PaymentStatus::Paid, $order->payment_status);
        $this->assertSame(OrderStatus::Processing, $order->order_status);
        $this->assertSame(DeliveryStatus::Preparing, $order->delivery_status);
        $this->assertSame($kasir->id, $order->payment_verified_by);
    }

    public function test_doku_webhook_verifies_signature_and_is_idempotent(): void
    {
        config(['services.doku.secret_key' => 'test-doku-secret']);

        $order = Order::create([
            'order_number' => 'RR-20261229-WH01',
            'payment_reference' => 'DOKU-RR-20261229-WH01',
            'customer_name' => 'Raka',
            'order_type' => 'delivery',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::Pending,
            'delivery_status' => DeliveryStatus::Pending,
            'subtotal' => 50000,
            'total_amount' => 50000,
        ]);

        $payload = json_encode([
            'invoice_number' => 'DOKU-RR-20261229-WH01',
            'status' => 'PAID',
        ]);

        $this->postJson('/webhooks/doku', json_decode($payload, true), [
            'X-DOKU-Signature' => 'invalid-signature',
        ])->assertStatus(401);

        $validSignature = hash_hmac('sha256', $payload, 'test-doku-secret');

        $this->call('POST', '/webhooks/doku', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_DOKU_SIGNATURE' => $validSignature,
        ], $payload)
            ->assertOk()
            ->assertJson(['status' => 'paid']);

        $firstPaidAt = $order->fresh()->paid_at;
        $this->assertSame(PaymentStatus::Paid, $order->fresh()->payment_status);
        $this->assertNotNull($firstPaidAt);

        // Retry webhook yang sama tidak menimpa paid_at
        $this->travel(5)->minutes();
        $this->call('POST', '/webhooks/doku', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_DOKU_SIGNATURE' => $validSignature,
        ], $payload)
            ->assertOk()
            ->assertJson(['status' => 'already_paid']);

        $this->assertTrue($firstPaidAt->equalTo($order->fresh()->paid_at));
    }

    public function test_expired_unpaid_orders_are_cancelled_and_stock_is_restored(): void
    {
        $category = Category::create(['name' => 'Bakery', 'slug' => 'bakery']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Pistachio Croissant',
            'slug' => 'pistachio-croissant',
            'price' => 38000,
            'track_stock' => true,
            'stock' => 7,
        ]);

        $expiredOrder = Order::create([
            'order_number' => 'RR-20261229-EXP01',
            'customer_name' => 'Tamu',
            'order_type' => 'delivery',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::Pending,
            'delivery_status' => DeliveryStatus::Pending,
            'subtotal' => 76000,
            'total_amount' => 76000,
            'expires_at' => now()->subMinutes(5),
        ]);

        OrderItem::create([
            'order_id' => $expiredOrder->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price' => 38000,
            'quantity' => 3,
            'line_total' => 114000,
        ]);

        $this->artisan('orders:cancel-expired')->assertExitCode(0);

        $expiredOrder->refresh();
        $this->assertSame(PaymentStatus::Cancelled, $expiredOrder->payment_status);
        $this->assertSame(OrderStatus::Cancelled, $expiredOrder->order_status);
        $this->assertSame(DeliveryStatus::Cancelled, $expiredOrder->delivery_status);
        $this->assertSame(10, $product->fresh()->stock);
    }

    public function test_staff_can_advance_delivery_status_and_customer_is_forbidden(): void
    {
        $customer = User::factory()->create();
        $kasir = User::factory()->kasir()->create();

        $order = Order::create([
            'order_number' => 'RR-20261229-DLV01',
            'user_id' => $customer->id,
            'customer_name' => $customer->name,
            'order_type' => 'delivery',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Processing,
            'delivery_status' => DeliveryStatus::Preparing,
            'subtotal' => 42000,
            'total_amount' => 42000,
        ]);

        $this->actingAs($customer)
            ->patch("/staff/orders/{$order->id}/delivery-status", ['delivery_status' => 'out_for_delivery'])
            ->assertForbidden();

        $this->actingAs($kasir)
            ->patch("/staff/orders/{$order->id}/delivery-status", ['delivery_status' => 'out_for_delivery'])
            ->assertRedirect();

        $this->assertSame(DeliveryStatus::OutForDelivery, $order->fresh()->delivery_status);
        $this->assertSame(OrderStatus::Ready, $order->fresh()->order_status);

        $this->actingAs($kasir)
            ->patch("/staff/orders/{$order->id}/delivery-status", ['delivery_status' => 'completed'])
            ->assertRedirect();

        $this->assertSame(DeliveryStatus::Completed, $order->fresh()->delivery_status);
        $this->assertSame(OrderStatus::Completed, $order->fresh()->order_status);
    }
}
