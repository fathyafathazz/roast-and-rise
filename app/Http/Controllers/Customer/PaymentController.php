<?php

namespace App\Http\Controllers\Customer;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\Payment\PaymentGatewayManager;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    public function initiate(Request $request, Order $order, PaymentGatewayManager $paymentManager): RedirectResponse
    {
        Gate::authorize('view', $order);

        if ($order->payment_status === PaymentStatus::Paid) {
            return back()->with('success', 'Pesanan ini sudah lunas.');
        }

        $validated = $request->validate([
            'payment_method' => ['nullable', 'string', Rule::in(['qris_manual', 'transfer_manual', 'doku'])],
        ]);

        $paymentManager->driver()->initiate($order, $validated['payment_method'] ?? null);

        return back()->with('success', 'Instruksi pembayaran telah diperbarui.');
    }

    public function submitProof(Request $request, Order $order): RedirectResponse
    {
        Gate::authorize('view', $order);

        if ($order->payment_status === PaymentStatus::Paid) {
            return back()->with('success', 'Pesanan ini sudah lunas.');
        }

        if ($request->hasFile('proof_file')) {
            abort_if(config('roast.demo_mode'), 403, 'Upload bukti bayar dinonaktifkan pada mode demo publik.');
        }

        $validated = $request->validate([
            'proof_note' => ['required_without:proof_file', 'nullable', 'string', 'max:255'],
            'proof_file' => ['required_without:proof_note', 'nullable', 'image', 'max:2048'],
        ]);

        $proofPath = $order->payment_proof_path;
        if ($request->hasFile('proof_file')) {
            $proofPath = '/storage/'.$request->file('proof_file')->store('payment-proofs', 'public');
        }

        $order->update([
            'payment_status' => PaymentStatus::PendingVerification,
            'proof_submitted_at' => now(),
            'payment_proof_path' => $proofPath,
            'payment_proof_note' => $validated['proof_note'] ?? $order->payment_proof_note,
        ]);

        return back()->with('success', 'Bukti pembayaran dikirim. Menunggu verifikasi kasir.');
    }
}
