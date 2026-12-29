<?php

namespace App\Http\Controllers\Staff;

use App\Enums\DeliveryStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderCancellationService;
use App\Services\PointService;
use App\Services\QueueNumberService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class OrderManagementController extends Controller
{
    public function verifyPayment(
        Request $request,
        Order $order,
        QueueNumberService $queueService,
        PointService $pointService,
    ): RedirectResponse {
        Gate::authorize('verifyPayment', $order);

        DB::transaction(function () use ($request, $order, $queueService, $pointService): void {
            $locked = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();

            if ($locked->payment_status === PaymentStatus::Paid) {
                return;
            }

            $updates = [
                'payment_status' => PaymentStatus::Paid,
                'paid_at' => now(),
                'payment_verified_by' => $request->user()->id,
            ];

            if ($locked->order_status === OrderStatus::Pending) {
                $updates['order_status'] = OrderStatus::Processing;
            }

            if ($locked->order_type === 'delivery' && $locked->delivery_status === DeliveryStatus::Pending) {
                $updates['delivery_status'] = DeliveryStatus::Preparing;
            }

            if (! $locked->queue_number) {
                $queue = $queueService->next();
                $updates['queue_date'] = $queue['queue_date'];
                $updates['queue_number'] = $queue['queue_number'];
            }

            $locked->update($updates);
            $pointService->earnForPaidOrder($locked);
        });

        return back()->with('success', 'Pembayaran berhasil diverifikasi.');
    }

    public function updateOrderStatus(
        Request $request,
        Order $order,
        OrderCancellationService $cancellationService,
    ): RedirectResponse {
        Gate::authorize('updateStatus', $order);

        $validated = $request->validate([
            'order_status' => [
                'required',
                'string',
                Rule::in(['pending', 'preparing', 'processing', 'ready', 'completed', 'cancelled']),
            ],
        ]);

        $rawStatus = $validated['order_status'] === 'preparing'
            ? OrderStatus::Processing->value
            : $validated['order_status'];

        $target = OrderStatus::from($rawStatus);

        if ($target === OrderStatus::Cancelled) {
            $cancellationService->cancelOrder($order, 'Dibatalkan melalui papan antrean.', true);

            return back()->with('success', 'Order dibatalkan dan stok dikembalikan.');
        }

        $updates = ['order_status' => $target];

        if ($target === OrderStatus::Ready && ! $order->ready_at) {
            $updates['ready_at'] = now();
        }

        if ($target === OrderStatus::Completed && ! $order->completed_at) {
            $updates['completed_at'] = now();
        }

        $order->update($updates);

        return back()->with('success', 'Status antrean order berhasil diperbarui.');
    }

    public function updateDeliveryStatus(
        Request $request,
        Order $order,
        OrderCancellationService $cancellationService,
    ): RedirectResponse {
        Gate::authorize('updateStatus', $order);

        $validated = $request->validate([
            'delivery_status' => [
                'required',
                'string',
                Rule::in(array_column(DeliveryStatus::cases(), 'value')),
            ],
        ]);

        $target = DeliveryStatus::from($validated['delivery_status']);

        if ($target === DeliveryStatus::Cancelled) {
            $cancellationService->cancelOrder($order, 'Dibatalkan oleh staf kedai.', true);

            return back()->with('success', 'Pesanan delivery dibatalkan dan stok dikembalikan.');
        }

        $orderStatus = match ($target) {
            DeliveryStatus::Pending => OrderStatus::Pending,
            DeliveryStatus::Preparing => OrderStatus::Processing,
            DeliveryStatus::OutForDelivery => OrderStatus::Ready,
            DeliveryStatus::Completed => OrderStatus::Completed,
        };

        $updates = [
            'delivery_status' => $target,
            'order_status' => $orderStatus,
        ];

        if ($target === DeliveryStatus::OutForDelivery && ! $order->ready_at) {
            $updates['ready_at'] = now();
        }

        if ($target === DeliveryStatus::Completed && ! $order->completed_at) {
            $updates['completed_at'] = now();
        }

        $order->update($updates);

        return back()->with('success', 'Status delivery berhasil diperbarui.');
    }
}
