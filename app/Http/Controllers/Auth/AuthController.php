<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showRegister(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        // role ditentukan server, jadi pendaftar tidak bisa jadi admin/kasir
        $user = User::create([...$data, 'role' => UserRole::User]);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect('/menu');
    }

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

        if (! $request->user()->is_active) {
            Auth::logout();

            return back()->withErrors([
                'email' => 'Akun ini sudah dinonaktifkan. Hubungi admin kedai.',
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

        abort_unless($user->is_active, 403, 'Akun demo ini sedang dinonaktifkan.');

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
        if (in_array($user->role, [UserRole::Admin, UserRole::Kasir], true)) {
            session()->forget('url.intended');

            return redirect($user->role === UserRole::Admin ? '/admin' : '/pos');
        }

        return redirect()->intended('/menu');
    }
}
