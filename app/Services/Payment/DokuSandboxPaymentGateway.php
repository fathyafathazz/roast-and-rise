<?php

namespace App\Services\Payment;

use App\Models\Order;
use Illuminate\Http\Request;

class DokuSandboxPaymentGateway implements PaymentGatewayInterface
{
    /**
     * @return array<string, mixed>
     */
    public function initiate(Order $order, ?string $preferredMethod = null): array
    {
        $reference = $order->payment_reference ?: 'DOKU-'.$order->order_number;
        $baseUrl = rtrim((string) config('services.doku.sandbox_url', 'https://sandbox.doku.com/checkout'), '/');
        $paymentUrl = "{$baseUrl}?invoice={$reference}&amount={$order->total_amount}";

        $order->update([
            'payment_method' => 'doku',
            'payment_reference' => $reference,
            'payment_url' => $paymentUrl,
        ]);

        return [
            'driver' => 'sandbox',
            'payment_method' => 'doku',
            'payment_reference' => $reference,
            'payment_url' => $paymentUrl,
        ];
    }

    public function verifyWebhookSignature(Request $request): bool
    {
        $secret = (string) config('services.doku.secret_key');
        $provided = (string) ($request->header('X-DOKU-Signature') ?? $request->header('Signature') ?? '');

        if ($secret === '' || $provided === '') {
            return false;
        }

        $expected = hash_hmac('sha256', $request->getContent(), $secret);

        return hash_equals($expected, $provided);
    }
}
