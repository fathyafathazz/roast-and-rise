<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\PointLedgerType;
use App\Models\Article;
use App\Models\Category;
use App\Models\DailyQueueCounter;
use App\Models\Modifier;
use App\Models\ModifierGroup;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemModifier;
use App\Models\PointLedger;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchemaRelationsTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_snapshots_separated_statuses_and_relations_persist(): void
    {
        $user = User::factory()->create(['phone' => '0812-3456-7890']);
        $this->assertSame('6281234567890', $user->phone);

        $category = Category::create([
            'name' => 'Coffee',
            'slug' => 'coffee',
            'sort_order' => 1,
        ]);

        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Brown Butter Latte',
            'slug' => 'brown-butter-latte',
            'price' => 42000,
            'track_stock' => true,
            'stock' => 10,
        ]);

        $group = ModifierGroup::create(['name' => 'Milk', 'max_select' => 1]);
        $modifier = Modifier::create([
            'modifier_group_id' => $group->id,
            'name' => 'Oat Milk',
            'price_delta' => 6000,
        ]);
        $product->modifierGroups()->attach($group->id);

        $order = Order::create([
            'order_number' => 'RR-20261229-001',
            'idempotency_key' => 'idem-uuid-1234',
            'user_id' => $user->id,
            'customer_name' => $user->name,
            'customer_phone' => '+62 812-3456-7890',
            'order_type' => 'ojol',
            'channel' => 'ojol',
            'ojol_platform' => 'gofood',
            'ojol_commission_rate' => 20.00,
            'ojol_commission_amount' => 9600,
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Processing,
            'payment_method' => 'ojol',
            'subtotal' => 48000,
            'total_amount' => 48000,
            'queue_number' => 1,
            'queue_date' => '2026-12-29',
        ]);

        $item = OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price' => $product->price,
            'quantity' => 1,
            'line_total' => 48000,
        ]);

        OrderItemModifier::create([
            'order_item_id' => $item->id,
            'modifier_id' => $modifier->id,
            'modifier_name' => $modifier->name,
            'price_delta' => $modifier->price_delta,
        ]);

        // Mutating catalog price should not alter order item snapshot
        $product->update(['name' => 'Latte Baru', 'price' => 50000]);
        $item->refresh();

        $this->assertSame('Brown Butter Latte', $item->product_name);
        $this->assertSame(42000, $item->unit_price);
        $this->assertSame('6281234567890', $order->customer_phone);
        $this->assertSame(PaymentStatus::Paid, $order->payment_status);
        $this->assertSame(OrderStatus::Processing, $order->order_status);
        $this->assertCount(1, $order->items);
        $this->assertCount(1, $item->modifiers);

        $counter = DailyQueueCounter::create([
            'queue_date' => '2026-12-29',
            'last_number' => 1,
        ]);
        $this->assertSame(1, $counter->last_number);

        $ledger = PointLedger::create([
            'user_id' => $user->id,
            'order_id' => $order->id,
            'type' => PointLedgerType::Earn,
            'points' => 48,
            'balance_after' => 48,
            'description' => 'Poin order RR-20261229-001',
        ]);
        $this->assertSame(PointLedgerType::Earn, $ledger->type);

        $article = Article::create([
            'title' => 'Catatan Seduh Gayo',
            'slug' => 'catatan-seduh-gayo',
            'body' => 'Konten artikel.',
            'is_published' => true,
            'published_at' => now(),
        ]);
        $this->assertTrue($article->is_published);
    }
}
