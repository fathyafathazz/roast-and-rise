<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use App\Support\PhoneNormalizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class AuthAndRoleGuardTest extends TestCase
{
    use RefreshDatabase;

    public function test_phone_normalizer_handles_indonesian_formats(): void
    {
        $this->assertSame('628123456789', PhoneNormalizer::normalize('08123456789'));
        $this->assertSame('628123456789', PhoneNormalizer::normalize('+62 812-3456-789'));
        $this->assertSame('628123456789', PhoneNormalizer::normalize('628123456789'));
        $this->assertSame('628123456789', PhoneNormalizer::normalize('8123456789'));
        $this->assertNull(PhoneNormalizer::normalize('   '));
        $this->assertNull(PhoneNormalizer::normalize(null));
    }

    public function test_role_guards_enforce_admin_and_kasir_boundaries(): void
    {
        $admin = User::factory()->admin()->create();
        $kasir = User::factory()->kasir()->create();
        $customer = User::factory()->create();

        $this->actingAs($admin)->get('/admin')->assertOk();
        $this->actingAs($admin)->get('/pos')->assertOk();

        $this->actingAs($kasir)->get('/admin')->assertForbidden();
        $this->actingAs($kasir)->get('/pos')->assertOk();

        $this->actingAs($customer)->get('/admin')->assertForbidden();
        $this->actingAs($customer)->get('/pos')->assertForbidden();
    }

    public function test_quick_demo_login_respects_demo_mode_flag(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@roastandrise.test',
        ]);

        config(['roast.demo_mode' => false]);
        $this->post('/auth/demo', ['role' => 'admin'])->assertForbidden();
        $this->assertGuest();

        config(['roast.demo_mode' => true]);
        $this->post('/auth/demo', ['role' => 'admin'])->assertRedirect('/admin');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_google_oauth_creates_customer_user_and_blocks_staff_accounts(): void
    {
        $googleCustomer = Mockery::mock(SocialiteUser::class);
        $googleCustomer->shouldReceive('getId')->andReturn('google-123');
        $googleCustomer->shouldReceive('getEmail')->andReturn('tamu@example.com');
        $googleCustomer->shouldReceive('getName')->andReturn('Tamu Kopi');
        $googleCustomer->shouldReceive('getAvatar')->andReturn('https://example.com/avatar.jpg');

        $driver = Mockery::mock();
        $driver->shouldReceive('user')->once()->andReturn($googleCustomer);
        Socialite::shouldReceive('driver')->with('google')->once()->andReturn($driver);

        $this->get('/auth/google/callback')->assertRedirect('/menu');

        $created = User::where('email', 'tamu@example.com')->first();
        $this->assertNotNull($created);
        $this->assertSame(UserRole::User, $created->role);
        $this->assertAuthenticatedAs($created);

        $this->post('/logout')->assertRedirect('/');

        User::factory()->admin()->create(['email' => 'staff@roastandrise.test']);

        $googleStaff = Mockery::mock(SocialiteUser::class);
        $googleStaff->shouldReceive('getId')->andReturn('google-999');
        $googleStaff->shouldReceive('getEmail')->andReturn('staff@roastandrise.test');

        $staffDriver = Mockery::mock();
        $staffDriver->shouldReceive('user')->once()->andReturn($googleStaff);
        Socialite::shouldReceive('driver')->with('google')->once()->andReturn($staffDriver);

        $this->get('/auth/google/callback')->assertForbidden();
        $this->assertGuest();
    }
}
