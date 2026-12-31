<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_excludes_tax_and_unpaid_orders_from_sales(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $base = ['customer_name' => 'Nadia', 'order_type' => 'takeaway', 'order_status' => OrderStatus::Completed];

        Order::create($base + [
            'order_number' => 'RR-1', 'payment_status' => PaymentStatus::Paid,
            'subtotal' => 40000, 'tax_amount' => 4000, 'total_amount' => 44000,
        ]);
        Order::create($base + [
            'order_number' => 'RR-2', 'payment_status' => PaymentStatus::Unpaid,
            'subtotal' => 90000, 'total_amount' => 90000,
        ]);

        $this->actingAs($admin)->get('/admin')->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('today.sales', 40000)
                ->where('today.tax', 4000)
                ->where('today.orders', 1)
                ->has('daily', 7)
                ->has('recentOrders', 2)
        );
    }
}
