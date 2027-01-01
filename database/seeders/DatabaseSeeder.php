<?php

namespace Database\Seeders;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Modifier;
use App\Models\ModifierGroup;
use App\Models\Order;
use App\Models\OrderItem;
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

        $nonCoffeeCategory = Category::updateOrCreate(
            ['slug' => 'tea-and-chocolate'],
            ['name' => 'Tea & Chocolate', 'sort_order' => 2, 'is_active' => true]
        );

        $bakeryCategory = Category::updateOrCreate(
            ['slug' => 'artisan-bakery'],
            ['name' => 'Artisan Bakery', 'sort_order' => 3, 'is_active' => true]
        );

        $catalogItems = [
            // 4 Showcase items (reusing /images/assets/showcase_*.webp)
            [
                'slug' => 'buttercream-caramel-latte',
                'category_id' => $coffeeCategory->id,
                'name' => 'Buttercream Caramel Latte',
                'description' => 'Espresso panggang medium-light dengan saus karamel asin buatan dapur dan foam buttercream lembut.',
                'price' => 42000,
                'image' => '/images/assets/showcase_caramel_latte.webp',
                'is_featured' => true,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 1,
                'with_milk' => true,
            ],
            [
                'slug' => 'iced-uji-matcha-latte',
                'category_id' => $nonCoffeeCategory->id,
                'name' => 'Iced Uji Matcha Latte',
                'description' => 'Matcha ceremonial grade dari Uji dikocok segar bersama susu pilihan.',
                'price' => 44000,
                'image' => '/images/assets/showcase_matcha_latte.webp',
                'is_featured' => true,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 2,
                'with_milk' => true,
            ],
            [
                'slug' => 'classic-mascarpone-tiramisu',
                'category_id' => $bakeryCategory->id,
                'name' => 'Classic Mascarpone Tiramisu',
                'description' => 'Ladyfinger direndam double espresso Gayo, dilapisi krim mascarpone dan kakao murni.',
                'price' => 45000,
                'image' => '/images/assets/showcase_tiramisu.webp',
                'is_featured' => true,
                'track_stock' => true,
                'stock' => 16,
                'sort_order' => 3,
                'with_milk' => false,
            ],
            [
                'slug' => 'butter-croissant',
                'category_id' => $bakeryCategory->id,
                'name' => '27-Layer Butter Croissant',
                'description' => 'Croissant 27 lapis fermentasi 48 jam dengan mentega Prancis beraroma kacang.',
                'price' => 36000,
                'image' => '/images/assets/showcase_croissant.webp',
                'is_featured' => true,
                'track_stock' => true,
                'stock' => 24,
                'sort_order' => 4,
                'with_milk' => false,
            ],
            // 8 Menu catalog items (/images/products/*.webp)
            [
                'slug' => 'butterscotch-latte',
                'category_id' => $coffeeCategory->id,
                'name' => 'Butterscotch Sea Salt Latte',
                'description' => 'Perpaduan espresso house blend, saus butterscotch hangat, dan sentuhan sea salt.',
                'price' => 41000,
                'image' => '/images/products/butterscotch_latte.webp',
                'is_featured' => false,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 5,
                'with_milk' => true,
            ],
            [
                'slug' => 'aren-latte',
                'category_id' => $coffeeCategory->id,
                'name' => 'Kopi Susu Gula Aren',
                'description' => 'Espresso doble shot berpadu gula aren organik dan susu segar creamy.',
                'price' => 34000,
                'image' => '/images/products/aren_latte.webp',
                'is_featured' => false,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 6,
                'with_milk' => true,
            ],
            [
                'slug' => 'cafe-latte',
                'category_id' => $coffeeCategory->id,
                'name' => 'Classic Cafe Latte',
                'description' => 'Espresso seimbang dengan steamed milk microfoam halus untuk ritual pagi.',
                'price' => 36000,
                'image' => '/images/products/cafe_latte.webp',
                'is_featured' => false,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 7,
                'with_milk' => true,
            ],
            [
                'slug' => 'iced-americano',
                'category_id' => $coffeeCategory->id,
                'name' => 'Iced Long Black / Americano',
                'description' => 'Ekstraksi espresso single-origin di atas air dingin dan es kristal.',
                'price' => 30000,
                'image' => '/images/products/iced_americano.webp',
                'is_featured' => false,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 8,
                'with_milk' => false,
            ],
            [
                'slug' => 'jasmine-tea',
                'category_id' => $nonCoffeeCategory->id,
                'name' => 'Artisan Jasmine Tea Pot',
                'description' => 'Seduhan daun teh melati utuh beraroma floral yang menenangkan.',
                'price' => 32000,
                'image' => '/images/products/jasmine_tea.webp',
                'is_featured' => false,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 9,
                'with_milk' => false,
            ],
            [
                'slug' => 'dirty-matcha',
                'category_id' => $nonCoffeeCategory->id,
                'name' => 'Dirty Uji Matcha',
                'description' => 'Lapisan matcha Uji pekat dengan susu dingin dan siraman espresso shot.',
                'price' => 46000,
                'image' => '/images/products/dirty_matcha.webp',
                'is_featured' => false,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 10,
                'with_milk' => true,
            ],
            [
                'slug' => 'dark-chocolate',
                'category_id' => $nonCoffeeCategory->id,
                'name' => '70% Single-Origin Dark Chocolate',
                'description' => 'Cokelat hitam Nusantara pekat tanpa pemanis berlebih, kaya rasa kakao.',
                'price' => 40000,
                'image' => '/images/products/dark_chocolate.webp',
                'is_featured' => false,
                'track_stock' => false,
                'stock' => 0,
                'sort_order' => 11,
                'with_milk' => true,
            ],
            [
                'slug' => 'basque-cheesecake',
                'category_id' => $bakeryCategory->id,
                'name' => 'Burnt Basque Cheesecake',
                'description' => 'Cheesecake panggang suhu tinggi dengan bagian atas karamel dan tengah creamy.',
                'price' => 48000,
                'image' => '/images/products/basque_cheesecake.webp',
                'is_featured' => false,
                'track_stock' => true,
                'stock' => 12,
                'sort_order' => 12,
                'with_milk' => false,
            ],
        ];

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

        foreach ($catalogItems as $item) {
            $withMilk = $item['with_milk'];
            unset($item['with_milk']);

            $product = Product::updateOrCreate(
                ['slug' => $item['slug']],
                array_merge($item, ['is_available' => true, 'is_active' => true])
            );

            if ($withMilk) {
                $product->modifierGroups()->syncWithoutDetaching([$milkGroup->id]);
            }
        }

        $milkGroup->categories()->syncWithoutDetaching(
            $milkGroup->products()->pluck('category_id')->unique()->all()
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

        // Item pesanan demo, jumlahnya harus sama dengan subtotal (Rp80.000)
        foreach (['iced-uji-matcha-latte', 'butter-croissant'] as $slug) {
            $product = Product::where('slug', $slug)->firstOrFail();

            OrderItem::updateOrCreate(
                ['order_id' => $sampleOrder->id, 'product_id' => $product->id],
                [
                    'product_name' => $product->name,
                    'unit_price' => $product->price,
                    'quantity' => 1,
                    'line_total' => $product->price,
                ]
            );
        }

        Review::updateOrCreate(
            ['order_id' => $sampleOrder->id],
            [
                'user_id' => $customer->id,
                'author_name' => $customer->name,
                'role_label' => 'Arsitek · Pelanggan Pagi',
                'rating' => 5,
                'quote' => 'Iced Uji Matcha Latte dan 27-Layer Butter Croissant di sini selalu konsisten. Tempat paling tenang sebelum jam kerja dimulai.',
                'is_approved' => true,
            ]
        );
    }
}
