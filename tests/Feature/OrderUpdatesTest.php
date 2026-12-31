<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderUpdatesTest extends TestCase
{
    use RefreshDatabase;

    public function test_updates_only_contain_the_signed_in_customers_orders(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        Order::create([
            'order_number' => 'RR-TEST-UPD01',
            'user_id' => $owner->id,
            'customer_name' => $owner->name,
            'order_type' => 'takeaway',
            'channel' => 'web',
            'payment_status' => 'unpaid',
            'order_status' => 'pending',
            'subtotal' => 38000,
            'total_amount' => 38000,
        ]);

        $this->actingAs($owner)->getJson('/orders/updates')->assertOk()->assertJsonCount(1, 'orders');
        $this->actingAs($other)->getJson('/orders/updates')->assertOk()->assertJsonCount(0, 'orders');
    }

    public function test_guest_cannot_read_order_updates(): void
    {
        $this->getJson('/orders/updates')->assertUnauthorized();
    }
}
