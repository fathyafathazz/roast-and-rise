<?php

namespace Tests\Feature;

use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LandingPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_renders_with_required_props_and_null_promo_when_no_voucher(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Landing')
            ->has('brand')
            ->has('navbarDockOnScroll')
            ->has('showcaseItems', 4)
            ->where('promo', null)
            ->has('reviews', 3)
        );
    }

    public function test_landing_page_renders_promo_only_for_active_valid_wib_voucher(): void
    {
        // Voucher expired -> promo harus null
        Voucher::create([
            'code' => 'EXPIRED',
            'name' => 'Promo Lama',
            'discount_type' => 'fixed',
            'discount_value' => 10000,
            'expires_at' => now('Asia/Jakarta')->subHour(),
            'is_active' => true,
        ]);

        // Voucher kuota habis -> promo harus null
        Voucher::create([
            'code' => 'HABIS',
            'name' => 'Kuota Habis',
            'discount_type' => 'fixed',
            'discount_value' => 15000,
            'usage_limit' => 5,
            'used_count' => 5,
            'is_active' => true,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Landing')
                ->where('promo', null)
            );

        // Voucher aktif valid -> promo terkirim
        Voucher::create([
            'code' => 'PAGICERIA',
            'name' => 'Diskon Pagi Ceria',
            'discount_type' => 'percent',
            'discount_value' => 15,
            'min_subtotal' => 40000,
            'max_discount' => 20000,
            'usage_limit' => 10,
            'used_count' => 2,
            'starts_at' => now('Asia/Jakarta')->subHour(),
            'expires_at' => now('Asia/Jakarta')->addDay(),
            'is_active' => true,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Landing')
                ->where('promo.code', 'PAGICERIA')
                ->where('promo.title', 'Diskon Pagi Ceria')
                ->where('promo.discount_label', 'Diskon 15%')
            );
    }
}
