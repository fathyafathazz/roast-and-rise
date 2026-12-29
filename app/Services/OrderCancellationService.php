<?php

namespace App\Services;

use App\Enums\DeliveryStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

class OrderCancellationService
{
    public function cancelExpiredOrders(): int
    {
        $expiredIds = Order::query()
            ->where('payment_status', PaymentStatus::Unpaid->value)
            ->where('order_status', '!=', OrderStatus::Cancelled->value)
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->pluck('id');

        $cancelledCount = 0;

        foreach ($expiredIds as $orderId) {
            $cancelled = $this->cancelById($orderId, 'Melewati batas waktu pembayaran.');
            if ($cancelled) {
                $cancelledCount++;
            }
        }

        return $cancelledCount;
    }

    public function cancelOrder(Order $order, ?string $reason = null, bool $allowPaid = false): bool
    {
        return $this->cancelById($order->id, $reason, $allowPaid);
    }

    protected function cancelById(int $orderId, ?string $reason = null, bool $allowPaid = false): bool
    {
        return DB::transaction(function () use ($orderId, $reason, $allowPaid): bool {
            $lockedOrder = Order::query()
                ->whereKey($orderId)
                ->with('items')
                ->lockForUpdate()
                ->first();

            if (! $lockedOrder) {
                return false;
            }

            if (
                (! $allowPaid && $lockedOrder->payment_status === PaymentStatus::Paid)
                || $lockedOrder->order_status === OrderStatus::Cancelled
            ) {
                return false;
            }

            $productIds = $lockedOrder->items
                ->pluck('product_id')
                ->filter()
                ->unique()
                ->sort()
                ->values()
                ->all();

            $lockedProducts = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($lockedOrder->items as $item) {
                if (! $item->product_id) {
                    continue;
                }

                /** @var Product|null $product */
                $product = $lockedProducts->get($item->product_id);
                if ($product && $product->track_stock) {
                    $product->increment('stock', $item->quantity);
                }
            }

            $updates = [
                'payment_status' => $lockedOrder->payment_status === PaymentStatus::Paid
                    ? PaymentStatus::Refunded
                    : PaymentStatus::Cancelled,
                'order_status' => OrderStatus::Cancelled,
                'cancelled_at' => now(),
            ];

            if ($lockedOrder->order_type === 'delivery') {
                $updates['delivery_status'] = DeliveryStatus::Cancelled;
            }

            if ($reason) {
                $updates['notes'] = trim(($lockedOrder->notes ? $lockedOrder->notes.' | ' : '').$reason);
            }

            $lockedOrder->update($updates);
            app(PointService::class)->voidForOrder($lockedOrder);

            return true;
        });
    }
}
