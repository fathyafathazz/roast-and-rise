<?php

namespace App\Http\Controllers\Staff;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class ReceiptController extends Controller
{
    public function __invoke(Order $order): Response
    {
        $order->load(['items.modifiers', 'cashier']);

        // Pesanan online tidak punya kasir pembuat; pakai staf yang memverifikasi pembayarannya.
        $cashier = $order->cashier
            ?? ($order->payment_verified_by ? User::find($order->payment_verified_by) : null);

        return Inertia::render('Staff/Receipt', [
            'order' => $order->withoutRelations()->setRelation('items', $order->items),
            'cashierName' => $cashier?->name,
            'storeAddress' => config('roast.address'),
        ]);
    }
}
