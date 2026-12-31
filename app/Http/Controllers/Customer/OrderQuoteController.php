<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Services\PointService;
use App\Services\TaxService;
use App\Services\VoucherService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * Pratinjau rincian harga sebelum pesanan dibuat. Hanya untuk tampilan:
 * total yang dipakai tetap dihitung ulang di server saat pesanan disimpan.
 */
class OrderQuoteController extends Controller
{
    public function __invoke(
        Request $request,
        VoucherService $voucherService,
        PointService $pointService,
        TaxService $taxService,
    ): JsonResponse {
        $validated = $request->validate([
            'subtotal' => ['required', 'integer', 'min:0', 'max:100000000'],
            'voucher_code' => ['nullable', 'string', 'max:40'],
            'points' => ['nullable', 'integer', 'min:0'],
        ]);

        $subtotal = (int) $validated['subtotal'];
        $voucherDiscount = 0;
        $voucherCode = null;
        $voucherError = null;

        if (! empty($validated['voucher_code'])) {
            try {
                $preview = $voucherService->preview($validated['voucher_code'], $subtotal);
                $voucherDiscount = $preview['discount'];
                $voucherCode = $preview['voucher']->code;
            } catch (ValidationException $e) {
                $voucherError = collect($e->errors())->flatten()->first();
            }
        }

        $afterVoucher = max(0, $subtotal - $voucherDiscount);

        $points = 0;
        if ($request->user()) {
            $points = min(
                (int) ($validated['points'] ?? 0),
                (int) $request->user()->points_balance,
                $pointService->maxRedeemablePoints($afterVoucher),
            );
        }
        $pointsDiscount = $points * (int) config('roast.point_value_rupiah', 100);

        $base = max(0, $afterVoucher - $pointsDiscount);
        $tax = $taxService->calculate($base);

        return response()->json([
            'subtotal' => $subtotal,
            'voucher_code' => $voucherCode,
            'voucher_discount' => $voucherDiscount,
            'voucher_error' => $voucherError,
            'points_used' => $points,
            'points_discount' => $pointsDiscount,
            ...$tax,
            'total_amount' => $base + $tax['tax_amount'],
        ]);
    }
}
