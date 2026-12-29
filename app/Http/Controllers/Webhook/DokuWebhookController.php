<?php

namespace App\Http\Controllers\Webhook;

use App\Enums\DeliveryStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\Payment\DokuSandboxPaymentGateway;
use App\Services\PointService;
use App\Services\QueueNumberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DokuWebhookController extends Controller
{
    public function handle(
        Request $request,
        DokuSandboxPaymentGateway $gateway,
        QueueNumberService $queueService,
        PointService $pointService,
    ): JsonResponse {
        if (! $gateway->verifyWebhookSignature($request)) {
            return response()->json(['message' => 'Invalid signature'], 401);
        }

        $payload = $request->validate([
            'invoice_number' => ['required', 'string'],
            'status' => ['required', 'string'],
        ]);

        $result = DB::transaction(function () use ($payload, $queueService, $pointService): string {
            $order = Order::query()
                ->where('payment_reference', $payload['invoice_number'])
                ->orWhere('order_number', $payload['invoice_number'])
                ->lockForUpdate()
                ->first();

            if (! $order) {
                return 'not_found';
            }

            if ($order->payment_status === PaymentStatus::Paid) {
                return 'already_paid';
            }

            if (in_array(strtoupper($payload['status']), ['PAID', 'SUCCESS'], true)) {
                $updates = [
                    'payment_status' => PaymentStatus::Paid,
                    'paid_at' => now(),
                ];

                if ($order->order_status === OrderStatus::Pending) {
                    $updates['order_status'] = OrderStatus::Processing;
                }

                if ($order->order_type === 'delivery' && $order->delivery_status === DeliveryStatus::Pending) {
                    $updates['delivery_status'] = DeliveryStatus::Preparing;
                }

                if (! $order->queue_number) {
                    $queue = $queueService->next();
                    $updates['queue_date'] = $queue['queue_date'];
                    $updates['queue_number'] = $queue['queue_number'];
                }

                $order->update($updates);
                $pointService->earnForPaidOrder($order);

                return 'paid';
            }

            return 'ignored';
        });

        if ($result === 'not_found') {
            return response()->json(['message' => 'Order not found'], 404);
        }

        return response()->json(['status' => $result]);
    }
}
