<?php

namespace App\Services\Payment;

use App\Models\Order;

class ManualPaymentGateway implements PaymentGatewayInterface
{
    /**
     * @return array<string, mixed>
     */
    public function initiate(Order $order, ?string $preferredMethod = null): array
    {
        $method = in_array($preferredMethod, ['qris_manual', 'transfer_manual'], true)
            ? $preferredMethod
            : 'qris_manual';

        $reference = $order->payment_reference ?: 'MAN-'.$order->order_number;

        $order->update([
            'payment_method' => $method,
            'payment_reference' => $reference,
        ]);

        return [
            'driver' => 'manual',
            'payment_method' => $method,
            'payment_reference' => $reference,
            'instructions' => $method === 'qris_manual'
                ? 'Pindai QRIS statis ROAST & RISE di kasir/meja lalu unggah atau catat bukti bayar.'
                : 'Transfer ke BCA 1234567890 a.n. ROAST & RISE lalu konfirmasi bukti transfer.',
        ];
    }
}
