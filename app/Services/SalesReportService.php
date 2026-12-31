<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\PointLedgerType;
use App\Models\Order;
use App\Models\PettyCashEntry;
use App\Models\PointLedger;
use Carbon\Carbon;

class SalesReportService
{
    /**
     * @return array<string, mixed>
     */
    public function summarize(string $startDateWib, string $endDateWib): array
    {
        $startUtc = Carbon::parse($startDateWib, 'Asia/Jakarta')->startOfDay()->utc();
        $endUtc = Carbon::parse($endDateWib, 'Asia/Jakarta')->endOfDay()->utc();

        $paidOrders = Order::query()
            ->where('payment_status', PaymentStatus::Paid->value)
            ->where('order_status', '!=', OrderStatus::Cancelled->value)
            ->whereBetween('created_at', [$startUtc, $endUtc])
            ->get();

        $grossSales = (int) $paidOrders->sum('subtotal');
        $voucherDiscount = (int) $paidOrders->sum('voucher_discount');
        $pointsDiscount = (int) $paidOrders->sum('points_discount');
        $totalDiscount = (int) $paidOrders->sum('discount_amount');
        $totalReceived = (int) $paidOrders->sum('total_amount');
        $taxTotal = (int) $paidOrders->sum('tax_amount');
        // PB1 adalah titipan pajak daerah, bukan pendapatan toko.
        $netSales = $totalReceived - $taxTotal;

        $ojolOrders = $paidOrders->filter(
            fn (Order $order) => $order->ojol_commission_amount > 0 || $order->order_type === 'ojol'
        );
        $ojolCommissionTotal = (int) $ojolOrders->sum('ojol_commission_amount');

        $byPaymentMethod = $paidOrders
            ->groupBy(fn (Order $order) => $order->payment_method ?: 'lainnya')
            ->map(fn ($group, $method) => [
                'method' => $method,
                'count' => $group->count(),
                'total' => (int) $group->sum('total_amount'),
            ])
            ->values()
            ->all();

        $byOrderType = $paidOrders
            ->groupBy('order_type')
            ->map(fn ($group, $type) => [
                'type' => $type,
                'count' => $group->count(),
                'total' => (int) $group->sum('total_amount'),
            ])
            ->values()
            ->all();

        $pointMovements = PointLedger::query()
            ->whereBetween('created_at', [$startUtc, $endUtc])
            ->get();

        $pettyEntries = PettyCashEntry::query()
            ->with('actor:id,name')
            ->whereBetween('entry_date', [$startDateWib, $endDateWib])
            ->orderByDesc('id')
            ->get();

        $latestPetty = PettyCashEntry::query()->orderByDesc('id')->first();

        return [
            'filters' => [
                'start_date' => $startDateWib,
                'end_date' => $endDateWib,
            ],
            'summary' => [
                'paid_orders_count' => $paidOrders->count(),
                'gross_sales' => $grossSales,
                'voucher_discount_total' => $voucherDiscount,
                'points_discount_total' => $pointsDiscount,
                'total_discount' => $totalDiscount,
                'net_sales' => $netSales,
                'tax_total' => $taxTotal,
                'total_received' => $totalReceived,
                'ojol_orders_count' => $ojolOrders->count(),
                'ojol_commission_total' => $ojolCommissionTotal,
                'points_earned' => (int) $pointMovements->where('type', PointLedgerType::Earn)->sum('points'),
                'points_redeemed' => (int) abs($pointMovements->where('type', PointLedgerType::Redeem)->sum('points')),
                'points_voided' => (int) $pointMovements->where('type', PointLedgerType::Void)->sum('points'),
            ],
            'byPaymentMethod' => $byPaymentMethod,
            'byOrderType' => $byOrderType,
            'pettyCash' => [
                'current_balance' => $latestPetty?->balance_after ?? 0,
                'in_total' => (int) $pettyEntries->where('type', 'in')->sum('amount'),
                'out_total' => (int) $pettyEntries->where('type', 'out')->sum('amount'),
                'entries' => $pettyEntries,
            ],
            'orders' => $paidOrders->map(fn (Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'customer_name' => $order->customer_name,
                'order_type' => $order->order_type,
                'payment_method' => $order->payment_method,
                'subtotal' => $order->subtotal,
                'discount_amount' => $order->discount_amount,
                'tax_amount' => (int) $order->tax_amount,
                'total_amount' => $order->total_amount,
                'ojol_platform' => $order->ojol_platform,
                'ojol_commission_amount' => $order->ojol_commission_amount,
                'created_at_wib' => $order->created_at?->setTimezone('Asia/Jakarta')->format('Y-m-d H:i'),
            ])->values()->all(),
        ];
    }

    public static function sanitizeCsvCell(mixed $value): string
    {
        $text = (string) $value;

        if ($text !== '' && preg_match('/^[=+\-@\t\r]/', $text) === 1) {
            return "'".$text;
        }

        return $text;
    }
}
