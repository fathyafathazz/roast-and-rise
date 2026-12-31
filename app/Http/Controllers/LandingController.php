<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Voucher;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function index(): Response
    {
        $nowWib = now('Asia/Jakarta');

        $activeVoucher = Voucher::query()
            ->where('is_active', true)
            ->where(function ($query) use ($nowWib): void {
                $query->whereNull('starts_at')->orWhere('starts_at', '<=', $nowWib);
            })
            ->where(function ($query) use ($nowWib): void {
                $query->whereNull('expires_at')->orWhere('expires_at', '>=', $nowWib);
            })
            ->where(function ($query): void {
                $query->whereNull('usage_limit')->orWhereColumn('used_count', '<', 'usage_limit');
            })
            ->orderByDesc('discount_value')
            ->first();

        $promo = null;

        if ($activeVoucher) {
            $discountLabel = $activeVoucher->discount_type === 'percent'
                ? "Diskon {$activeVoucher->discount_value}%"
                : 'Potongan Rp'.number_format($activeVoucher->discount_value, 0, ',', '.');

            $terms = [];
            if ($activeVoucher->min_subtotal > 0) {
                $terms[] = 'Minimal belanja Rp'.number_format($activeVoucher->min_subtotal, 0, ',', '.');
            }
            if ($activeVoucher->max_discount) {
                $terms[] = 'Maksimal potongan Rp'.number_format($activeVoucher->max_discount, 0, ',', '.');
            }
            if ($activeVoucher->usage_limit !== null) {
                $remaining = max(0, $activeVoucher->usage_limit - $activeVoucher->used_count);
                $terms[] = "Tersisa {$remaining} kuota";
            }

            $promo = [
                'code' => $activeVoucher->code,
                'title' => $activeVoucher->name,
                'discount_label' => $discountLabel,
                'ends_label' => $activeVoucher->expires_at
                    ? 'Berlaku sampai '.$activeVoucher->expires_at->copy()->setTimezone('Asia/Jakarta')->format('d M Y')
                    : 'Promo aktif hari ini',
                'terms' => $terms,
            ];
        }

        $dbReviews = Review::query()
            ->where('is_approved', true)
            ->latest()
            ->limit(3)
            ->get()
            ->map(fn (Review $review) => [
                'id' => $review->id,
                'author' => $review->author_name,
                'role' => $review->role_label ?: 'Pelanggan Terverifikasi',
                'rating' => $review->rating,
                'quote' => $review->quote,
            ])
            ->values()
            ->all();

        return Inertia::render('Landing', [
            'navbarDockOnScroll' => (bool) config('roast.navbar_dock_on_scroll', true),
            'brand' => [
                'name' => 'ROAST & RISE',
                'tagline' => 'Coffee · Bakery · Daily Ritual',
                'hours' => '07:00 — 21:00 WIB',
                'location' => 'Jl. Kemang Timur No. 42, Jakarta Selatan',
                'roastNote' => 'Dipanggang segar setiap Selasa & Jumat dalam batch kecil.',
            ],
            'showcaseItems' => [
                [
                    'id' => 'tiramisu',
                    'name' => 'Classic Mascarpone Tiramisu',
                    'category' => 'Artisan Bakery',
                    'badge' => 'Signature Dessert',
                    'description' => 'Ladyfinger direndam double espresso Gayo, dilapisi krim mascarpone lembut dan taburan kakao murni.',
                    'price' => 45000,
                    'rating' => '4.9',
                    'notes' => ['Espresso Soaked', 'Mascarpone', 'Rich Cacao'],
                    'tint' => '#FAF7F2',
                    'accent' => '#C47344',
                    'image' => '/images/assets/showcase_tiramisu.webp',
                ],
                [
                    'id' => 'croissant',
                    'name' => '27-Layer Butter Croissant',
                    'category' => 'Artisan Bakery',
                    'badge' => 'Panggang 06.30',
                    'description' => 'Adonan fermentasi dingin 48 jam dengan mentega Prancis beraroma kacang yang renyah di luar dan lembut di dalam.',
                    'price' => 36000,
                    'rating' => '4.9',
                    'notes' => ['Flaky Layers', 'Cultured Butter', 'Warm Oven'],
                    'tint' => '#F7F1E7',
                    'accent' => '#C47344',
                    'image' => '/images/assets/showcase_croissant.webp',
                ],
                [
                    'id' => 'buttercream-caramel-latte',
                    'name' => 'Buttercream Caramel Latte',
                    'category' => 'Signature Espresso',
                    'badge' => 'Best Seller',
                    'description' => 'Espresso panggang medium-light dengan saus karamel asin buatan dapur dan foam buttercream lembut.',
                    'price' => 42000,
                    'rating' => '4.9',
                    'notes' => ['Salted Caramel', 'Velvety', 'Espresso'],
                    'tint' => '#F5EDE2',
                    'accent' => '#1B3B2B',
                    'image' => '/images/assets/showcase_caramel_latte.webp',
                ],
                [
                    'id' => 'iced-uji-matcha-latte',
                    'name' => 'Iced Uji Matcha Latte',
                    'category' => 'Ceremonial Tea',
                    'badge' => 'Favorit Siang',
                    'description' => 'Matcha ceremonial grade dari Uji dikocok segar bersama susu pilihan dan sentuhan manis alami.',
                    'price' => 44000,
                    'rating' => '4.8',
                    'notes' => ['Uji Ceremonial', 'Umami', 'Creamy'],
                    'tint' => '#F2F4EE',
                    'accent' => '#1B3B2B',
                    'image' => '/images/assets/showcase_matcha_latte.webp',
                ],
            ],
            'promo' => $promo,
            'reviews' => ! empty($dbReviews) ? $dbReviews : [
                [
                    'id' => 1,
                    'author' => 'Nadia Kusuma',
                    'role' => 'Arsitek · Pelanggan Pagi',
                    'rating' => 5,
                    'quote' => 'Buttercream Caramel Latte dan Croissant di sini selalu konsisten. Tempat paling tenang sebelum jam kerja dimulai.',
                ],
                [
                    'id' => 2,
                    'author' => 'Raka Pratama',
                    'role' => 'Desainer Produk',
                    'rating' => 5,
                    'quote' => 'Suka sekali dengan aroma roastery-nya yang tidak berlebihan. Tiramisu-nya lembut dan pastry-nya masih hangat.',
                ],
                [
                    'id' => 3,
                    'author' => 'Sinta Maharani',
                    'role' => 'Penulis Lepas',
                    'rating' => 5,
                    'quote' => 'Pelayanannya hangat, musiknya pas, dan Iced Uji Matcha Latte mereka benar-benar menyegarkan di siang hari.',
                ],
            ],
        ]);
    }
}
