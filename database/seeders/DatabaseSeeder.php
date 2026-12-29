<?php

namespace Database\Seeders;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Models\Article;
use App\Models\Category;
use App\Models\Modifier;
use App\Models\ModifierGroup;
use App\Models\Order;
use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@roastandrise.test'],
            [
                'name' => 'Admin ROAST & RISE',
                'password' => Hash::make('password'),
                'role' => UserRole::Admin,
                'phone' => '081110001001',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'kasir@roastandrise.test'],
            [
                'name' => 'Kasir Pagi',
                'password' => Hash::make('password'),
                'role' => UserRole::Kasir,
                'phone' => '081110001002',
                'email_verified_at' => now(),
            ]
        );

        $customer = User::updateOrCreate(
            ['email' => 'pelanggan@roastandrise.test'],
            [
                'name' => 'Nadia Kusuma',
                'password' => Hash::make('password'),
                'role' => UserRole::User,
                'phone' => '081234567890',
                'points_balance' => 150,
                'email_verified_at' => now(),
            ]
        );

        $coffeeCategory = Category::updateOrCreate(
            ['slug' => 'signature-coffee'],
            ['name' => 'Signature Coffee', 'sort_order' => 1, 'is_active' => true]
        );

        $bakeryCategory = Category::updateOrCreate(
            ['slug' => 'artisan-bakery'],
            ['name' => 'Artisan Bakery', 'sort_order' => 2, 'is_active' => true]
        );

        $latte = Product::updateOrCreate(
            ['slug' => 'brown-butter-oat-latte'],
            [
                'category_id' => $coffeeCategory->id,
                'name' => 'Brown Butter Oat Latte',
                'description' => 'Double espresso Gayo Wine dengan susu oat creamy dan sirup brown butter.',
                'price' => 42000,
                'image' => '/images/products/brown-butter-latte.svg',
                'is_available' => true,
                'is_featured' => true,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 1,
            ]
        );

        Product::updateOrCreate(
            ['slug' => 'pistachio-croissant'],
            [
                'category_id' => $bakeryCategory->id,
                'name' => 'Pistachio Croissant',
                'description' => 'Croissant 27 lapis dengan isian krim pistachio panggang.',
                'price' => 38000,
                'image' => '/images/products/pistachio-croissant.svg',
                'is_available' => true,
                'is_featured' => true,
                'track_stock' => true,
                'stock' => 24,
                'sort_order' => 2,
            ]
        );

        $milkGroup = ModifierGroup::updateOrCreate(
            ['name' => 'Pilihan Susu'],
            ['is_required' => false, 'min_select' => 0, 'max_select' => 1]
        );

        Modifier::updateOrCreate(
            ['modifier_group_id' => $milkGroup->id, 'name' => 'Oat Milk'],
            ['price_delta' => 6000, 'is_available' => true]
        );

        Modifier::updateOrCreate(
            ['modifier_group_id' => $milkGroup->id, 'name' => 'Soy Milk'],
            ['price_delta' => 4000, 'is_available' => true]
        );

        $latte->modifierGroups()->syncWithoutDetaching([$milkGroup->id]);

        Article::updateOrCreate(
            ['slug' => 'mengenal-karakter-gayo-pantang-tawar'],
            [
                'title' => 'Mengenal Karakter Kopi Gayo dalam Batch Roast Mingguan Kami',
                'excerpt' => 'Mengapa kami memilih profil medium-light untuk menjaga rasa manis alami buah batu dan cokelat susu.',
                'body' => 'Setiap minggu kami memanggang biji pilihan petani Gayo dalam batch kecil untuk menjaga konsistensi rasa manis alami.',
                'thumbnail' => '/images/articles/single-origin-gayo.svg',
                'is_published' => true,
                'published_at' => now()->subDays(5),
            ]
        );

        Voucher::updateOrCreate(
            ['code' => 'MORNING10'],
            [
                'name' => 'Diskon Ritual Pagi 10%',
                'discount_type' => 'percent',
                'discount_value' => 10,
                'min_subtotal' => 50000,
                'max_discount' => 20000,
                'usage_limit' => 100,
                'is_active' => true,
            ]
        );

        Voucher::updateOrCreate(
            ['code' => 'RISE5000'],
            [
                'name' => 'Potongan Langsung Rp 5.000',
                'discount_type' => 'fixed',
                'discount_value' => 5000,
                'min_subtotal' => 30000,
                'is_active' => true,
            ]
        );

        $sampleOrder = Order::updateOrCreate(
            ['order_number' => 'RR-DEMO-0001'],
            [
                'user_id' => $customer->id,
                'customer_name' => $customer->name,
                'customer_phone' => $customer->phone,
                'order_type' => 'takeaway',
                'channel' => 'web',
                'payment_status' => PaymentStatus::Paid,
                'order_status' => OrderStatus::Completed,
                'payment_method' => 'qris_manual',
                'subtotal' => 80000,
                'discount_amount' => 0,
                'total_amount' => 80000,
                'paid_at' => now()->subDay(),
                'completed_at' => now()->subDay(),
            ]
        );

        Review::updateOrCreate(
            ['order_id' => $sampleOrder->id],
            [
                'user_id' => $customer->id,
                'author_name' => $customer->name,
                'role_label' => 'Arsitek · Pelanggan Pagi',
                'rating' => 5,
                'quote' => 'Brown Butter Oat Latte dan Pistachio Croissant di sini selalu konsisten. Tempat paling tenang sebelum jam kerja dimulai.',
                'is_approved' => true,
            ]
        );
    }
}
