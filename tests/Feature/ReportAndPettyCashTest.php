<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\PettyCashEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportAndPettyCashTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_roles_receive_403_on_report_and_petty_cash_endpoints(): void
    {
        $kasir = User::factory()->kasir()->create();
        $customer = User::factory()->create();

        foreach ([$kasir, $customer] as $actor) {
            $this->actingAs($actor)->get('/admin/reports')->assertForbidden();
            $this->actingAs($actor)->post('/admin/reports/petty-cash', [
                'type' => 'in',
                'amount' => 10000,
                'description' => 'Modal',
            ])->assertForbidden();
            $this->actingAs($actor)->get('/admin/reports/export')->assertForbidden();
        }
    }

    public function test_petty_cash_recording_tracks_balance_and_prevents_negative_balance(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->post('/admin/reports/petty-cash', [
            'type' => 'in',
            'amount' => 200000,
            'category' => 'setoran_awal',
            'description' => 'Modal laci pagi',
        ])->assertRedirect();

        $this->actingAs($admin)->post('/admin/reports/petty-cash', [
            'type' => 'out',
            'amount' => 75000,
            'category' => 'bahan_baku',
            'description' => 'Beli es batu & susu',
        ])->assertRedirect();

        $this->assertSame(125000, PettyCashEntry::orderByDesc('id')->firstOrFail()->balance_after);

        // Pengeluaran melebihi saldo ditolak
        $this->actingAs($admin)->post('/admin/reports/petty-cash', [
            'type' => 'out',
            'amount' => 150000,
            'category' => 'operasional',
            'description' => 'Terlalu besar',
        ])->assertSessionHasErrors('amount');

        $this->assertSame(125000, PettyCashEntry::orderByDesc('id')->firstOrFail()->balance_after);
        $this->assertSame(2, PettyCashEntry::count());
    }

    public function test_sales_report_calculates_net_sales_separately_from_ojol_commission(): void
    {
        $admin = User::factory()->admin()->create();
        $todayWib = now('Asia/Jakarta')->toDateString();

        Order::create([
            'order_number' => 'RR-RPT-1',
            'customer_name' => 'Nadia',
            'order_type' => 'takeaway',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Completed,
            'payment_method' => 'qris_manual',
            'subtotal' => 100000,
            'discount_amount' => 15000,
            'voucher_discount' => 10000,
            'points_discount' => 5000,
            'total_amount' => 85000,
        ]);

        Order::create([
            'order_number' => 'RR-RPT-2',
            'customer_name' => 'GoFood #12',
            'order_type' => 'ojol',
            'channel' => 'ojol',
            'ojol_platform' => 'gofood',
            'ojol_commission_rate' => 20.00,
            'ojol_commission_amount' => 20000,
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Completed,
            'payment_method' => 'ojol',
            'subtotal' => 100000,
            'discount_amount' => 0,
            'total_amount' => 100000,
        ]);

        // Unpaid order tidak boleh masuk omzet
        Order::create([
            'order_number' => 'RR-RPT-3',
            'customer_name' => 'Belum Bayar',
            'order_type' => 'dine_in',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Unpaid,
            'order_status' => OrderStatus::Pending,
            'subtotal' => 50000,
            'total_amount' => 50000,
        ]);

        $this->actingAs($admin)
            ->get("/admin/reports?start_date={$todayWib}&end_date={$todayWib}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Reports')
                ->where('summary.paid_orders_count', 2)
                ->where('summary.gross_sales', 200000)
                ->where('summary.voucher_discount_total', 10000)
                ->where('summary.points_discount_total', 5000)
                ->where('summary.total_discount', 15000)
                ->where('summary.net_sales', 185000)
                ->where('summary.ojol_orders_count', 1)
                ->where('summary.ojol_commission_total', 20000)
            );
    }

    public function test_csv_export_neutralizes_formula_injection(): void
    {
        $admin = User::factory()->admin()->create();
        $todayWib = now('Asia/Jakarta')->toDateString();

        Order::create([
            'order_number' => 'RR-CSV-1',
            'customer_name' => '=CMD|calc',
            'order_type' => 'takeaway',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Completed,
            'payment_method' => 'cash',
            'subtotal' => 40000,
            'total_amount' => 40000,
        ]);

        $response = $this->actingAs($admin)
            ->get("/admin/reports/export?start_date={$todayWib}&end_date={$todayWib}");

        $response->assertOk();
        $this->assertStringContainsString('text/csv', (string) $response->headers->get('content-type'));
        $csv = $response->streamedContent();
        $this->assertStringContainsString("'=CMD|calc", $csv);
    }
}
