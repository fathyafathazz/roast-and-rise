<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Article;
use App\Models\Order;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CmsAndReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_crud_articles_and_demo_mode_guards_upload_and_bulk_delete(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $kasir = User::factory()->kasir()->create();

        $this->actingAs($kasir)
            ->post('/admin/articles', [
                'title' => 'Ditolak',
                'body' => 'Konten',
            ])
            ->assertForbidden();

        config(['roast.demo_mode' => true]);

        $this->actingAs($admin)
            ->post('/admin/articles', [
                'title' => 'Artikel Demo',
                'excerpt' => 'Ringkasan singkat',
                'body' => 'Isi artikel lengkap.',
                'is_published' => true,
            ])
            ->assertRedirect();

        $article = Article::where('slug', 'artikel-demo')->firstOrFail();

        // Upload & bulk delete diblokir pada mode demo
        $this->actingAs($admin)
            ->post('/admin/articles', [
                'title' => 'Upload Diblokir',
                'body' => 'Konten',
                'thumbnail_file' => UploadedFile::fake()->image('thumb.jpg'),
            ])
            ->assertForbidden();

        $this->actingAs($admin)
            ->delete('/admin/articles/bulk', ['ids' => [$article->id]])
            ->assertForbidden();

        // Tampil di landing page
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Landing')
                ->where('articles.0.slug', 'artikel-demo')
            );
    }

    public function test_customer_can_submit_review_on_completed_order_and_admin_can_curate_it(): void
    {
        $owner = User::factory()->create(['name' => 'Nadia Kusuma']);
        $otherUser = User::factory()->create();
        $admin = User::factory()->admin()->create();

        $pendingOrder = Order::create([
            'order_number' => 'RR-REV-PEND',
            'user_id' => $owner->id,
            'customer_name' => $owner->name,
            'order_type' => 'takeaway',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Processing,
            'subtotal' => 40000,
            'total_amount' => 40000,
        ]);

        $completedOrder = Order::create([
            'order_number' => 'RR-REV-DONE',
            'user_id' => $owner->id,
            'customer_name' => $owner->name,
            'order_type' => 'takeaway',
            'channel' => 'web',
            'payment_status' => PaymentStatus::Paid,
            'order_status' => OrderStatus::Completed,
            'subtotal' => 42000,
            'total_amount' => 42000,
        ]);

        // Orang lain tidak boleh mengulas order milik owner
        $this->actingAs($otherUser)
            ->post("/orders/{$completedOrder->id}/review", [
                'rating' => 5,
                'quote' => 'Ulasan palsu',
            ])
            ->assertForbidden();

        // Order belum completed tidak boleh diulas
        $this->actingAs($owner)
            ->post("/orders/{$pendingOrder->id}/review", [
                'rating' => 5,
                'quote' => 'Belum selesai',
            ])
            ->assertSessionHasErrors('quote');

        // Submit ulasan pada order completed
        $this->actingAs($owner)
            ->post("/orders/{$completedOrder->id}/review", [
                'rating' => 5,
                'quote' => 'Kopi susu brown butter paling pas untuk pagi hari.',
            ])
            ->assertRedirect();

        $review = Review::where('order_id', $completedOrder->id)->firstOrFail();
        $this->assertFalse($review->is_approved);

        // Pelanggan tidak boleh moderasi ulasan
        $this->actingAs($owner)
            ->patch("/admin/reviews/{$review->id}/toggle")
            ->assertForbidden();

        // Admin menyetujui ulasan -> tampil di landing page
        $this->actingAs($admin)
            ->patch("/admin/reviews/{$review->id}/toggle")
            ->assertRedirect();

        $this->assertTrue($review->fresh()->is_approved);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Landing')
                ->where('reviews.0.quote', 'Kopi susu brown butter paling pas untuk pagi hari.')
            );
    }
}
