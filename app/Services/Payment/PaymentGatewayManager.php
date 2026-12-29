<?php

namespace App\Services\Payment;

class PaymentGatewayManager
{
    public function driver(?string $driver = null): PaymentGatewayInterface
    {
        $selected = $driver ?? config('roast.payment_driver', 'manual');

        return match ($selected) {
            'sandbox' => app(DokuSandboxPaymentGateway::class),
            default => app(ManualPaymentGateway::class),
        };
    }
}
