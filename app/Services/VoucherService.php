<?php

namespace App\Services;

use App\Models\Voucher;
use Illuminate\Validation\ValidationException;

class VoucherService
{
    /**
     * Validate and consume a voucher inside an active DB::transaction.
     *
     * @return array{voucher: Voucher, discount: int}
     */
    public function applyToSubtotal(string $rawCode, int $subtotal, string $errorField = 'voucher_code'): array
    {
        $result = $this->resolve($rawCode, $subtotal, $errorField, true);
        $result['voucher']->increment('used_count');

        return $result;
    }

    /**
     * Hitung potongan tanpa memakai kuota voucher.
     *
     * @return array{voucher: Voucher, discount: int}
     */
    public function preview(string $rawCode, int $subtotal): array
    {
        return $this->resolve($rawCode, $subtotal, 'voucher_code', false);
    }

    /**
     * @return array{voucher: Voucher, discount: int}
     */
    private function resolve(string $rawCode, int $subtotal, string $errorField, bool $lock): array
    {
        $code = strtoupper(trim($rawCode));

        $voucher = Voucher::query()
            ->where('code', $code)
            ->when($lock, fn ($query) => $query->lockForUpdate())
            ->first();

        if (! $voucher || ! $voucher->is_active) {
            throw ValidationException::withMessages([
                $errorField => 'Kode voucher tidak ditemukan atau tidak aktif.',
            ]);
        }

        $now = now();

        if ($voucher->starts_at && $voucher->starts_at->gt($now)) {
            throw ValidationException::withMessages([
                $errorField => 'Voucher belum memasuki masa berlaku.',
            ]);
        }

        if ($voucher->expires_at && $voucher->expires_at->lt($now)) {
            throw ValidationException::withMessages([
                $errorField => 'Voucher sudah kedaluwarsa.',
            ]);
        }

        if ($voucher->usage_limit !== null && $voucher->used_count >= $voucher->usage_limit) {
            throw ValidationException::withMessages([
                $errorField => 'Kuota pemakaian voucher sudah habis.',
            ]);
        }

        if ($subtotal < $voucher->min_subtotal) {
            throw ValidationException::withMessages([
                $errorField => "Minimal belanja untuk voucher ini adalah Rp {$voucher->min_subtotal}.",
            ]);
        }

        $discount = $voucher->discount_type === 'percent'
            ? (int) floor(($subtotal * $voucher->discount_value) / 100)
            : $voucher->discount_value;

        if ($voucher->max_discount !== null) {
            $discount = min($discount, $voucher->max_discount);
        }

        $discount = max(0, min($discount, $subtotal));

        return [
            'voucher' => $voucher,
            'discount' => $discount,
        ];
    }
}
