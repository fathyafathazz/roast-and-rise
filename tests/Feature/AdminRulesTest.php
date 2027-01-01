<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\ModifierGroup;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminRulesTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    public function test_modifier_group_is_limited_to_its_categories(): void
    {
        $coffee = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);
        $bakery = Category::create(['name' => 'Bakery', 'slug' => 'bakery']);
        $milk = ModifierGroup::create(['name' => 'Susu', 'min_select' => 0, 'max_select' => 1]);
        $milk->categories()->attach($coffee);

        $this->actingAs($this->admin())->post('/admin/products', [
            'category_id' => $bakery->id, 'name' => 'Croissant', 'price' => 30000,
            'modifier_group_ids' => [$milk->id],
        ])->assertSessionHasErrors('modifier_group_ids.0');
    }

    public function test_featured_product_needs_a_description(): void
    {
        $coffee = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);

        $this->actingAs($this->admin())->post('/admin/products', [
            'category_id' => $coffee->id, 'name' => 'Latte', 'price' => 30000, 'is_featured' => true,
        ])->assertSessionHasErrors('description');
    }

    public function test_voucher_stays_valid_until_end_of_day_wib(): void
    {
        $this->actingAs($this->admin())->post('/admin/vouchers', [
            'code' => 'akhir', 'name' => 'Akhir Bulan', 'discount_type' => 'fixed',
            'discount_value' => 5000, 'expires_at' => '2027-01-31',
        ])->assertSessionHasNoErrors();

        $this->assertSame('2027-01-31 16:59:59', Voucher::firstOrFail()->expires_at->format('Y-m-d H:i:s'));
    }
}
