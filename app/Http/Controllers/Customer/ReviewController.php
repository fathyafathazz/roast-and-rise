<?php

namespace App\Http\Controllers\Customer;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function store(Request $request, Order $order): RedirectResponse
    {
        if ($order->user_id !== $request->user()->id) {
            abort(403, 'Anda tidak dapat mengulas pesanan milik pengguna lain.');
        }

        if ($order->order_status !== OrderStatus::Completed) {
            return back()->withErrors([
                'quote' => 'Ulasan hanya dapat dikirim setelah pesanan selesai.',
            ]);
        }

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'quote' => ['required', 'string', 'min:5', 'max:500'],
            'role_label' => ['nullable', 'string', 'max:80'],
        ]);

        Review::updateOrCreate(
            ['order_id' => $order->id],
            [
                'user_id' => $request->user()->id,
                'author_name' => $request->user()->name,
                'role_label' => $validated['role_label'] ?? 'Pelanggan Terverifikasi',
                'rating' => (int) $validated['rating'],
                'quote' => $validated['quote'],
                'is_approved' => false,
            ],
        );

        return back()->with('success', 'Terima kasih! Ulasan Anda sedang menunggu kurasi admin.');
    }
}
