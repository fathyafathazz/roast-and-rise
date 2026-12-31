<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login', [
            'demoMode' => config('roast.demo_mode'),
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors([
                'email' => 'Email atau kata sandi tidak sesuai.',
            ])->onlyInput('email');
        }

        $request->session()->regenerate();

        return $this->redirectForRole($request->user());
    }

    public function quickDemoLogin(Request $request): RedirectResponse
    {
        abort_unless(config('roast.demo_mode'), 403, 'Mode demo publik tidak aktif.');

        $validated = $request->validate([
            'role' => ['required', 'string', Rule::in(['admin', 'kasir', 'user'])],
        ]);

        $demoEmails = [
            'admin' => 'admin@roastandrise.test',
            'kasir' => 'kasir@roastandrise.test',
            'user' => 'pelanggan@roastandrise.test',
        ];

        $user = User::where('email', $demoEmails[$validated['role']])->first()
            ?? User::where('role', $validated['role'])->firstOrFail();

        Auth::login($user);
        $request->session()->regenerate();

        return $this->redirectForRole($user);
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('landing');
    }

    protected function redirectForRole(User $user): RedirectResponse
    {
        return match ($user->role) {
            UserRole::Admin => redirect()->intended('/admin'),
            UserRole::Kasir => redirect()->intended('/pos'),
            default => redirect()->intended('/menu'),
        };
    }
}
