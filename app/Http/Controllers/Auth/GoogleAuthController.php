<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        $googleUser = Socialite::driver('google')->user();

        $user = User::where('google_id', $googleUser->getId())
            ->orWhere('email', $googleUser->getEmail())
            ->first();

        if ($user && $user->role !== UserRole::User) {
            abort(403, 'Login Google hanya diperuntukkan bagi akun pelanggan.');
        }

        if ($user && ! $user->is_active) {
            return redirect()->route('login')->withErrors(['email' => 'Akun ini sudah dinonaktifkan.']);
        }
        if ($user && $user->role !== UserRole::User) {
            return redirect()->route('login')->withErrors(['email' => 'Akun staf masuk dengan email dan kata sandi.']);
        }
        if (! $user) {
            $user = User::create([
                'name' => $googleUser->getName() ?: 'Pelanggan ROAST & RISE',
                'email' => $googleUser->getEmail(),
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'role' => UserRole::User,
                'email_verified_at' => now(),
            ]);
        } else {
            $user->update([
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar() ?? $user->avatar,
            ]);
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect()->intended('/menu');
    }
}
