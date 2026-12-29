<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\QueueNumberService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PosAndQueueTest extends TestCase
{
    use RefreshDatabase;

    public function test_daily_wib_queue_number_increments_and_resets_on_new_wib_date(): void
    {
        $service = app(QueueNumberService::class);

        $day1 = Carbon::create(2026, 12, 29, 23, 50, 0, 'Asia/Jakarta');
        $q1 = $service->next($day1);
        $q2 = $service->next($day1->copy()->addMinutes(5));

        $this->assertSame('2026-12-29', $q1['queue_date']);
        $this->assertSame(1, $q1['queue_number']);
        $this->assertSame('2026-12-29', $q2['queue_date']);
        $this->assertSame(2, $q2['queue_number']);

        // Lewat tengah malam WIB -> reset ke 1
        $day2 = Carbon::create(2026, 12, 30, 0, 5, 0, 'Asia/Jakarta');
        $q3 = $service->next($day2);

        $this->assertSame('2026-12-30', $q3['queue_date']);
        $this->assertSame(1, $q3['queue_number']);
    }

    public function test_customer_user_role_is_forbidden_from_pos_endpoints(): void
    {
        $customer = User::factory()->create();
        $order = Order::create([
            'order_number' => 'RR-20261229-Q01',
            'user_id' => $customer->id,
            'customer_name' => $customer->name,
            'order_type' => 'takeaway',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Pending,
            'subtotal' => 30000,
            'total_amount' => 30000,
        ]);

        $this->actingAs($customer)->get('/pos')->assertForbidden();
        $this->actingAs($customer)->post('/pos/orders', [])->assertForbidden();
        $this->actingAs($customer)->patch("/staff/orders/{$order->id}/status", [
            'order_status' => 'ready',
        ])->assertForbidden();
    }

    public function test_kasir_can_create_pos_order_assign_queue_number_and_decrement_stock(): void
    {
        $kasir = User::factory()->kasir()->create();
        $category = Category::create(['name' => 'Bakery', 'slug' => 'bakery']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Pistachio Croissant',
            'slug' => 'pistachio-croissant',
            'price' => 38000,
            'track_stock' => true,
            'stock' => 10,
            'is_active' => true,
            'is_available' => true,
        ]);

        $this->actingAs($kasir)
            ->get('/pos')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Staff/Pos'));

        $this->actingAs($kasir)->post('/pos/orders', [
            'customer_name' => 'Walk-in Guest',
            'order_type' => 'dine_in',
            'payment_method' => 'cash',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
        ])->assertRedirect();

        $order = Order::firstOrFail();
        $this->assertSame('pos', $order->channel);
        $this->assertSame(PaymentStatus::Paid, $order->payment_status);
        $this->assertSame(OrderStatus::Processing, $order->order_status);
        $this->assertSame(1, $order->queue_number);
        $this->assertSame(76000, $order->total_amount);
        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_queue_board_status_updates_and_cancellation_restores_stock(): void
    {
        $kasir = User::factory()->kasir()->create();
        $category = Category::create(['name' => 'Bakery', 'slug' => 'bakery']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Berry Danish',
            'slug' => 'berry-danish',
            'price' => 36000,
            'track_stock' => true,
            'stock' => 5,
            'is_active' => true,
            'is_available' => true,
        ]);

        $this->actingAs($kasir)->post('/pos/orders', [
            'customer_name' => 'Tamu 1',
            'order_type' => 'takeaway',
            'payment_method' => 'qris_manual',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
        ])->assertRedirect();

        $order = Order::firstOrFail();
        $this->assertSame(3, $product->fresh()->stock);

        $this->actingAs($kasir)
            ->patch("/staff/orders/{$order->id}/status", ['order_status' => 'ready'])
            ->assertRedirect();
        $this->assertSame(OrderStatus::Ready, $order->fresh()->order_status);

        $this->actingAs($kasir)
            ->patch("/staff/orders/{$order->id}/status", ['order_status' => 'cancelled'])
            ->assertRedirect();

        $this->assertSame(OrderStatus::Cancelled, $order->fresh()->order_status);
        $this->assertSame(5, $product->fresh()->stock);
    }
}
