<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Category;
use App\Models\Modifier;
use App\Models\ModifierGroup;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CustomerOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_checkout_creates_order_with_snapshot_and_decrements_stock(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);

        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Brown Butter Latte',
            'slug' => 'brown-butter-latte',
            'price' => 42000,
            'track_stock' => true,
            'stock' => 10,
            'is_active' => true,
            'is_available' => true,
        ]);

        $group = ModifierGroup::create([
            'name' => 'Pilihan Susu',
            'is_required' => true,
            'min_select' => 1,
            'max_select' => 1,
        ]);
        $oatMilk = Modifier::create([
            'modifier_group_id' => $group->id,
            'name' => 'Oat Milk',
            'price_delta' => 6000,
            'is_available' => true,
        ]);
        $product->modifierGroups()->attach($group->id);

        $response = $this->actingAs($user)->post('/orders', [
            'idempotency_key' => 'order-idem-001',
            'customer_name' => 'Nadia',
            'customer_phone' => '0812-3456-7890',
            'order_type' => 'takeaway',
            'notes' => 'Less ice',
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                    'modifier_ids' => [$oatMilk->id],
                    'notes' => 'Extra hot',
                ],
            ],
        ]);

        $order = Order::firstOrFail();
        $response->assertRedirect(route('orders.show', $order));

        $this->assertSame(PaymentStatus::Unpaid, $order->payment_status);
        $this->assertSame(OrderStatus::Pending, $order->order_status);
        $this->assertSame(96000, $order->total_amount);
        $this->assertSame('6281234567890', $order->customer_phone);
        $this->assertSame(8, $product->fresh()->stock);

        // Mutate product and modifier prices after checkout: snapshots must remain unchanged
        $product->update(['name' => 'Nama Baru', 'price' => 99000]);
        $oatMilk->update(['name' => 'Susu Lain', 'price_delta' => 15000]);

        $item = $order->items()->with('modifiers')->firstOrFail();
        $this->assertSame('Brown Butter Latte', $item->product_name);
        $this->assertSame(42000, $item->unit_price);
        $this->assertSame(96000, $item->line_total);
        $this->assertSame('Oat Milk', $item->modifiers->first()->modifier_name);
        $this->assertSame(6000, $item->modifiers->first()->price_delta);
    }

    public function test_idempotency_key_prevents_duplicate_orders_and_double_stock_deduction(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Bakery', 'slug' => 'bakery']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Pistachio Croissant',
            'slug' => 'pistachio-croissant',
            'price' => 38000,
            'track_stock' => true,
            'stock' => 5,
            'is_active' => true,
            'is_available' => true,
        ]);

        $payload = [
            'idempotency_key' => 'retry-same-key-999',
            'customer_name' => 'Raka',
            'order_type' => 'takeaway',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
        ];

        $this->actingAs($user)->post('/orders', $payload)->assertRedirect();
        $this->actingAs($user)->post('/orders', $payload)->assertRedirect();

        $this->assertSame(1, Order::count());
        $this->assertSame(3, $product->fresh()->stock);
    }

    public function test_checkout_rejects_insufficient_stock_and_invalid_modifier_constraints(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Bakery', 'slug' => 'bakery']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Berry Danish',
            'slug' => 'berry-danish',
            'price' => 36000,
            'track_stock' => true,
            'stock' => 2,
            'is_active' => true,
            'is_available' => true,
        ]);

        $this->actingAs($user)->post('/orders', [
            'idempotency_key' => 'stock-fail-1',
            'customer_name' => 'Sinta',
            'order_type' => 'dine_in',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 3],
            ],
        ])->assertSessionHasErrors('items.0.quantity');

        $this->assertSame(0, Order::count());
        $this->assertSame(2, $product->fresh()->stock);

        $group = ModifierGroup::create([
            'name' => 'Level Gula',
            'is_required' => true,
            'min_select' => 1,
            'max_select' => 1,
        ]);
        Modifier::create([
            'modifier_group_id' => $group->id,
            'name' => 'Normal',
            'price_delta' => 0,
        ]);
        $product->modifierGroups()->attach($group->id);

        $this->actingAs($user)->post('/orders', [
            'idempotency_key' => 'mod-fail-1',
            'customer_name' => 'Sinta',
            'order_type' => 'dine_in',
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1, 'modifier_ids' => []],
            ],
        ])->assertSessionHasErrors('items.0.modifier_ids');

        $this->assertSame(0, Order::count());
        $this->assertSame(2, $product->fresh()->stock);
    }

    public function test_customer_cannot_view_another_customers_order(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $order = Order::create([
            'order_number' => 'RR-20261229-OWN01',
            'user_id' => $owner->id,
            'customer_name' => $owner->name,
            'order_type' => 'takeaway',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::Pending,
            'subtotal' => 38000,
            'total_amount' => 38000,
        ]);

        $this->actingAs($owner)
            ->get(route('orders.show', $order))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/OrderDetail')
                ->where('order.id', $order->id)
            );

        $this->actingAs($otherUser)
            ->get(route('orders.show', $order))
            ->assertForbidden();

        $this->actingAs($otherUser)
            ->get(route('orders.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Customer/Orders')
                ->has('orders', 0)
            );
    }
}
