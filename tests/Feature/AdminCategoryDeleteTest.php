<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminCategoryDeleteTest extends TestCase
{
    use RefreshDatabase;

    public function test_category_with_products_cannot_be_deleted(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);
        Product::create(['category_id' => $category->id, 'name' => 'Latte', 'slug' => 'latte', 'price' => 30000]);

        $this->actingAs($admin)->delete("/admin/categories/{$category->id}")->assertSessionHasErrors('category');

        $this->assertModelExists($category);
        $this->assertDatabaseCount('products', 1);
    }
}
