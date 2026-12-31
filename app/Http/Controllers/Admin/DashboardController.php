<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Review;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const TIMEZONE = 'Asia/Jakarta';

    private const LOW_STOCK_LIMIT = 5;

    public function __invoke(): Response
    {
        $today = CarbonImmutable::now(self::TIMEZONE)->startOfDay();
        $weekStart = $today->subDays(6);

        $weekOrders = $this->paidOrders()
            ->where('created_at', '>=', $weekStart->utc())
            ->get(['id', 'total_amount', 'tax_amount', 'payment_method', 'created_at']);

        $byDay = $weekOrders->groupBy(
            fn (Order $order) => $order->created_at->copy()->setTimezone(self::TIMEZONE)->toDateString()
        );

        $daily = collect(range(0, 6))->map(function (int $offset) use ($weekStart, $byDay) {
            $date = $weekStart->addDays($offset)->toDateString();

            return ['date' => $date] + $this->totals($byDay->get($date, collect()));
        });

        return Inertia::render('Admin/Dashboard', [
            'today' => $daily->last(),
            'yesterday' => $daily->get(5),
            'daily' => $daily->values(),
            'topProducts' => OrderItem::query()
                ->whereIn('order_id', $weekOrders->modelKeys())
                ->selectRaw('product_name, SUM(quantity) as quantity, SUM(line_total) as total')
                ->groupBy('product_name')
                ->orderByDesc('quantity')
                ->orderByDesc('total')
                ->limit(5)
                ->get(),
            'paymentMethods' => $weekOrders
                ->groupBy(fn (Order $order) => $order->payment_method ?: 'lainnya')
                ->map(fn (Collection $group, string $method) => [
                    'method' => $method,
                    'count' => $group->count(),
                    'total' => (int) $group->sum('total_amount'),
                ])
                ->sortByDesc('total')
                ->values(),
            'pendingPayments' => Order::query()
                ->where('payment_status', PaymentStatus::PendingVerification->value)
                ->where('order_status', '!=', OrderStatus::Cancelled->value)
                ->count(),
            'pendingReviews' => Review::query()->where('is_approved', false)->count(),
            'lowStock' => Product::query()
                ->where('is_active', true)
                ->where('track_stock', true)
                ->where('stock', '<=', self::LOW_STOCK_LIMIT)
                ->orderBy('stock')
                ->get(['id', 'name', 'stock']),
            'recentOrders' => Order::query()
                ->latest()
                ->latest('id')
                ->limit(5)
                ->get(['id', 'order_number', 'customer_name', 'total_amount', 'payment_status', 'order_status', 'created_at']),
        ]);
    }

    private function paidOrders(): Builder
    {
        return Order::query()
            ->where('payment_status', PaymentStatus::Paid->value)
            ->where('order_status', '!=', OrderStatus::Cancelled->value);
    }

    /**
     * Penjualan bersih tidak memasukkan PB1 karena itu titipan pajak.
     *
     * @return array{sales: int, tax: int, orders: int}
     */
    private function totals(Collection $orders): array
    {
        $tax = (int) $orders->sum('tax_amount');

        return [
            'sales' => (int) $orders->sum('total_amount') - $tax,
            'tax' => $tax,
            'orders' => $orders->count(),
        ];
    }
}
