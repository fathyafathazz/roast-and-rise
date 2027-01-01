<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class TeamAndPasswordTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['roast.demo_mode' => false]);
    }

    public function test_admin_creates_and_deactivates_cashier(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->post('/admin/team/cashiers', [
            'name' => 'Dinda', 'email' => 'dinda@example.test', 'password' => 'rahasia123',
        ])->assertSessionHasNoErrors();

        $cashier = User::where('email', 'dinda@example.test')->firstOrFail();
        $this->assertTrue($cashier->isKasir());

        $this->actingAs($admin)->patch("/admin/team/{$cashier->id}/active", ['is_active' => false]);
        $this->assertFalse($cashier->fresh()->is_active);

        // Sesi yang masih terbuka ikut ditolak.
        $this->actingAs($cashier->fresh())->get('/pos')->assertRedirect('/login');
    }

    public function test_inactive_account_cannot_log_in(): void
    {
        $user = User::factory()->create(['is_active' => false]);

        $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_cashier_cannot_open_team_page(): void
    {
        $this->actingAs(User::factory()->kasir()->create())->get('/admin/team')->assertForbidden();
    }

    public function test_customer_can_reset_password_but_cashier_cannot_request_it(): void
    {
        Notification::fake();
        $customer = User::factory()->create();
        $cashier = User::factory()->kasir()->create();

        $this->post('/forgot-password', ['email' => $cashier->email])->assertSessionHas('success');
        Notification::assertNothingSent();

        $this->post('/forgot-password', ['email' => $customer->email])->assertSessionHas('success');

        Notification::assertSentTo($customer, ResetPasswordNotification::class, function ($notification) use ($customer): bool {
            $this->post('/reset-password', [
                'token' => $notification->token,
                'email' => $customer->email,
                'password' => 'sandibaru123',
                'password_confirmation' => 'sandibaru123',
            ])->assertRedirect('/login');

            return Hash::check('sandibaru123', $customer->fresh()->password);
        });
    }

    public function test_receipt_is_for_staff_only(): void
    {
        $order = Order::create([
            'order_number' => 'RR-TEST-STRUK',
            'customer_name' => 'Tamu',
            'order_type' => 'takeaway',
            'channel' => 'web',
        ]);

        $this->actingAs(User::factory()->create())->get("/pos/orders/{$order->id}/receipt")->assertForbidden();
        $this->actingAs(User::factory()->kasir()->create())->get("/pos/orders/{$order->id}/receipt")->assertOk();
    }
}
