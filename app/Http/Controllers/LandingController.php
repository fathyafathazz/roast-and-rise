<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Review;
use Inertia\Inertia;
use Inertia\Response;

class LandingController extends Controller
{
    public function index(): Response
    {
        $dbArticles = Article::query()
            ->where('is_published', true)
            ->orderByDesc('published_at')
            ->limit(3)
            ->get()
            ->map(fn (Article $article) => [
                'slug' => $article->slug,
                'title' => $article->title,
                'excerpt' => $article->excerpt ?? '',
                'body' => $article->body,
                'category' => 'Jurnal Roastery',
                'published_at' => $article->published_at?->setTimezone('Asia/Jakarta')->format('d M Y') ?? '',
                'read_time' => '3 mnt baca',
                'image' => $article->thumbnail ?: '/images/articles/single-origin-gayo.svg',
            ])
            ->values()
            ->all();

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
            'brand' => [
                'name' => 'ROAST & RISE',
                'tagline' => 'Coffee · Bakery · Daily Ritual',
                'hours' => '07:00 — 21:00 WIB',
                'location' => 'Jl. Kemang Timur No. 42, Jakarta Selatan',
                'roastNote' => 'Dipanggang segar setiap Selasa & Jumat dalam batch kecil.',
            ],
            'bakeryHighlights' => [
                [
                    'id' => 'pistachio-croissant',
                    'name' => 'Pistachio Croissant',
                    'subtitle' => 'Lapisan renyah, praline gurih',
                    'description' => 'Croissant 27 lapis dengan isian krim pistachio panggang dan taburan kacang cincang.',
                    'price' => 38000,
                    'tag' => 'Panggang Pagi',
                    'tint' => '#E9ECE4',
                    'accent' => '#1B3B2B',
                    'image' => '/images/products/pistachio-croissant.svg',
                ],
                [
                    'id' => 'dark-choco-brioche',
                    'name' => 'Dark Choco Brioche',
                    'subtitle' => 'Lembut, cokelat 70% pekat',
                    'description' => 'Brioche mentega fermentasi lambat dengan ganache cokelat hitam lokal.',
                    'price' => 34000,
                    'tag' => 'Favorit',
                    'tint' => '#EFE6D8',
                    'accent' => '#C47344',
                    'image' => '/images/products/dark-choco-brioche.svg',
                ],
                [
                    'id' => 'berry-danish',
                    'name' => 'Wild Berry Danish',
                    'subtitle' => 'Segar, custard vanila lembut',
                    'description' => 'Pastry renyah berlapis custard madagascar dan kompot beri musiman.',
                    'price' => 36000,
                    'tag' => 'Musiman',
                    'tint' => '#F4E6E2',
                    'accent' => '#9E4B3B',
                    'image' => '/images/products/berry-danish.svg',
                ],
            ],
            'bestSellers' => [
                [
                    'id' => 'brown-butter-latte',
                    'name' => 'Brown Butter Oat Latte',
                    'category' => 'Signature Espresso',
                    'description' => 'Double espresso Gayo Wine dipadukan susu oat creamy dan sirup brown butter buatan dapur kami.',
                    'price' => 42000,
                    'rating' => '4.9',
                    'badge' => 'Paling Laris',
                    'notes' => ['Caramelized', 'Nutty', 'Velvety'],
                    'image' => '/images/products/brown-butter-latte.svg',
                ],
                [
                    'id' => 'espresso-tonic',
                    'name' => 'Yuzu Espresso Tonic',
                    'category' => 'Refreshing Brew',
                    'description' => 'Ekstraksi espresso Ethiopia floral di atas tonic dingin dengan sentuhan kulit yuzu segar.',
                    'price' => 39000,
                    'rating' => '4.8',
                    'badge' => 'Pilihan Siang',
                    'notes' => ['Citrus', 'Crisp', 'Floral'],
                    'image' => '/images/products/espresso-tonic.svg',
                ],
                [
                    'id' => 'matcha-oat-cloud',
                    'name' => 'Uji Matcha Cloud',
                    'category' => 'Non-Coffee',
                    'description' => 'Matcha ceremonial grade dari Uji dikocok lembut dengan cold foam vanila dan susu oat.',
                    'price' => 44000,
                    'rating' => '4.9',
                    'badge' => 'Favorit Bakery',
                    'notes' => ['Umami', 'Creamy', 'Clean'],
                    'image' => '/images/products/matcha-oat-cloud.svg',
                ],
                [
                    'id' => 'cold-brew-citrus',
                    'name' => '18-Hour Cold Brew',
                    'category' => 'Slow Steep',
                    'description' => 'Seduhan dingin 18 jam biji Toraja Sapan dengan body tebal, cokelat hitam, dan aftertaste bersih.',
                    'price' => 36000,
                    'rating' => '4.7',
                    'badge' => 'Batch Terbatas',
                    'notes' => ['Dark Cacao', 'Smooth', 'Bold'],
                    'image' => '/images/products/cold-brew-citrus.svg',
                ],
            ],
            'articles' => ! empty($dbArticles) ? $dbArticles : [
                [
                    'slug' => 'mengenal-karakter-gayo-pantang-tawar',
                    'title' => 'Mengenal Karakter Kopi Gayo dalam Batch Roast Mingguan Kami',
                    'excerpt' => 'Mengapa kami memilih profil medium-light untuk menjaga rasa manis alami buah batu dan cokelat susu.',
                    'category' => 'Roastery Notes',
                    'published_at' => '24 Des 2026',
                    'read_time' => '4 mnt baca',
                    'image' => '/images/articles/single-origin-gayo.svg',
                ],
                [
                    'slug' => 'rahasia-laminasi-croissant-pagi',
                    'title' => 'Di Balik 27 Lapisan Croissant yang Keluar dari Oven Pukul 06.30',
                    'excerpt' => 'Suhu ruang, mentega fermentasi, dan kesabaran 48 jam sebelum adonan menyentuh loyang.',
                    'category' => 'Bakery Craft',
                    'published_at' => '19 Des 2026',
                    'read_time' => '5 mnt baca',
                    'image' => '/images/articles/butter-lamination.svg',
                ],
                [
                    'slug' => 'ritual-seduh-manual-di-rumah',
                    'title' => 'Panduan Sederhana Menyeduh V60 di Rumah Tanpa Timbangan Rumit',
                    'excerpt' => 'Rasio praktis, suhu air ideal, dan cara membaca aliran ekstraksi untuk pagi yang lebih tenang.',
                    'category' => 'Brew Guide',
                    'published_at' => '12 Des 2026',
                    'read_time' => '3 mnt baca',
                    'image' => '/images/articles/morning-pour-over.svg',
                ],
            ],
            'reviews' => ! empty($dbReviews) ? $dbReviews : [
                [
                    'id' => 1,
                    'author' => 'Nadia Kusuma',
                    'role' => 'Arsitek · Pelanggan Pagi',
                    'rating' => 5,
                    'quote' => 'Brown Butter Oat Latte dan Pistachio Croissant di sini selalu konsisten. Tempat paling tenang sebelum jam kerja dimulai.',
                ],
                [
                    'id' => 2,
                    'author' => 'Raka Pratama',
                    'role' => 'Desainer Produk',
                    'rating' => 5,
                    'quote' => 'Suka sekali dengan aroma roastery-nya yang tidak berlebihan. Cold brew-nya bersih dan pastry-nya masih hangat saat disajikan.',
                ],
                [
                    'id' => 3,
                    'author' => 'Sinta Maharani',
                    'role' => 'Penulis Lepas',
                    'rating' => 5,
                    'quote' => 'Pelayanannya hangat, musiknya pas, dan Yuzu Espresso Tonic mereka benar-benar menyegarkan di siang hari.',
                ],
            ],
        ]);
    }
}
