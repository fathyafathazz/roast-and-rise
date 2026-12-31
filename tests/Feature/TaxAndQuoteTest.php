<?php

namespace Tests\Feature;

use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaxAndQuoteTest extends TestCase
{
    use RefreshDatabase;

    public function test_quote_adds_tax_after_voucher_without_consuming_it(): void
    {
        config(['roast.tax_percent' => 10]);

        $voucher = Voucher::query()->create([
            'code' => 'HEMAT15',
            'name' => 'Hemat 15rb',
            'discount_type' => 'fixed',
            'discount_value' => 15000,
            'min_subtotal' => 0,
            'is_active' => true,
        ]);

        $this->getJson('/orders/quote?subtotal=207000&voucher_code=hemat15')
            ->assertOk()
            ->assertJson([
                'voucher_discount' => 15000,
                'tax_amount' => 19200,
                'total_amount' => 211200,
            ]);

        $this->assertSame(0, (int) $voucher->fresh()->used_count);
    }
}
