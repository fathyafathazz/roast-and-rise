<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Modifier;
use App\Models\ModifierGroup;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_roles_receive_403_on_admin_catalog_endpoints(): void
    {
        $kasir = User::factory()->kasir()->create();
        $customer = User::factory()->create();

        $category = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Americano',
            'slug' => 'americano',
            'price' => 28000,
        ]);

        foreach ([$kasir, $customer] as $actor) {
            $this->actingAs($actor)->get('/admin')->assertForbidden();
            $this->actingAs($actor)->post('/admin/categories', ['name' => 'Tea'])->assertForbidden();
            $this->actingAs($actor)->post('/admin/products', [
                'category_id' => $category->id,
                'name' => 'Latte',
                'price' => 35000,
            ])->assertForbidden();
            $this->actingAs($actor)->patch("/admin/products/{$product->id}/stock", ['delta' => 5])->assertForbidden();
        }
    }

    public function test_admin_can_crud_categories_products_modifiers_and_sync_relations(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->post('/admin/categories', [
            'name' => 'Signature Espresso',
            'sort_order' => 1,
            'is_active' => true,
        ])->assertRedirect();

        $category = Category::where('slug', 'signature-espresso')->firstOrFail();

        $this->actingAs($admin)->post('/admin/modifier-groups', [
            'name' => 'Pilihan Susu',
            'is_required' => false,
            'min_select' => 0,
            'max_select' => 1,
        ])->assertRedirect();

        $group = ModifierGroup::where('name', 'Pilihan Susu')->firstOrFail();

        $this->actingAs($admin)->post('/admin/modifiers', [
            'modifier_group_id' => $group->id,
            'name' => 'Oat Milk',
            'price_delta' => 6000,
            'is_available' => true,
        ])->assertRedirect();

        $modifier = Modifier::where('name', 'Oat Milk')->firstOrFail();
        $this->assertSame(6000, $modifier->price_delta);

        $this->actingAs($admin)->post('/admin/products', [
            'category_id' => $category->id,
            'name' => 'Brown Butter Latte',
            'price' => 42000,
            'is_active' => true,
            'is_available' => true,
            'track_stock' => true,
            'stock' => 15,
            'modifier_group_ids' => [$group->id],
        ])->assertRedirect();

        $product = Product::where('slug', 'brown-butter-latte')->firstOrFail();
        $this->assertSame(42000, $product->price);
        $this->assertTrue($product->is_active);
        $this->assertTrue($product->modifierGroups->contains($group));

        $this->actingAs($admin)->put("/admin/products/{$product->id}", [
            'category_id' => $category->id,
            'name' => 'Brown Butter Oat Latte',
            'price' => 45000,
            'is_active' => true,
            'track_stock' => true,
            'stock' => 15,
            'modifier_group_ids' => [],
        ])->assertRedirect();

        $product->refresh();
        $this->assertSame('Brown Butter Oat Latte', $product->name);
        $this->assertSame(45000, $product->price);
        $this->assertCount(0, $product->modifierGroups);

        $this->actingAs($admin)->delete("/admin/products/{$product->id}")->assertRedirect();
        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_stock_adjustment_prevents_negative_stock(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::create(['name' => 'Bakery', 'slug' => 'bakery']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Pistachio Croissant',
            'slug' => 'pistachio-croissant',
            'price' => 38000,
            'track_stock' => true,
            'stock' => 5,
        ]);

        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}/stock", ['delta' => 3])
            ->assertRedirect();
        $this->assertSame(8, $product->fresh()->stock);

        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}/stock", ['delta' => -10])
            ->assertSessionHasErrors('delta');
        $this->assertSame(8, $product->fresh()->stock);

        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}/stock", ['stock' => 12])
            ->assertRedirect();
        $this->assertSame(12, $product->fresh()->stock);
    }

    public function test_demo_mode_blocks_bulk_delete_and_file_upload(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $category = Category::create(['name' => 'Coffee', 'slug' => 'coffee']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Cold Brew',
            'slug' => 'cold-brew',
            'price' => 36000,
        ]);

        config(['roast.demo_mode' => true]);

        $this->actingAs($admin)
            ->delete('/admin/products/bulk', ['ids' => [$product->id]])
            ->assertForbidden();

        $this->actingAs($admin)
            ->post('/admin/products', [
                'category_id' => $category->id,
                'name' => 'Matcha Cloud',
                'price' => 44000,
                'image_file' => UploadedFile::fake()->image('matcha.jpg'),
            ])
            ->assertForbidden();

        config(['roast.demo_mode' => false]);

        $this->actingAs($admin)
            ->delete('/admin/products/bulk', ['ids' => [$product->id]])
            ->assertRedirect();

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }
}
