<?php

namespace App\Services\Payment;

use App\Models\Order;

interface PaymentGatewayInterface
{
    /**
     * @return array<string, mixed>
     */
    public function initiate(Order $order, ?string $preferredMethod = null): array;
}
