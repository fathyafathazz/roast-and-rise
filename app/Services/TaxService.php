<?php

namespace App\Services;

/**
 * PB1 (PBJT makanan & minuman), dihitung dari harga setelah semua potongan.
 */
class TaxService
{
    /**
     * @return array{tax_percent: int, tax_amount: int}
     */
    public function calculate(int $base): array
    {
        $percent = max(0, (int) config('roast.tax_percent', 10));

        return [
            'tax_percent' => $percent,
            'tax_amount' => (int) round(max(0, $base) * $percent / 100),
        ];
    }
}
