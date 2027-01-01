<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetController extends Controller
{
    private const SENT = 'Kalau email itu terdaftar, tautan untuk membuat kata sandi baru sudah kami kirim.';

    public function request(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function email(Request $request): RedirectResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);
        $user = User::where('email', $data['email'])->first();

        if ($user && $this->canReset($user)) {
            Password::sendResetLink($data);
        }

        // Jawabannya selalu sama supaya orang lain tidak bisa menebak email mana yang terdaftar.
        return back()->with('success', self::SENT);
    }

    public function edit(Request $request, string $token): Response
    {
        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        $user = User::where('email', $data['email'])->first();

        $status = $user && $this->canReset($user)
            ? Password::reset($data, function (User $user, string $password): void {
                $user->forceFill(['password' => $password, 'remember_token' => Str::random(60)])->save();

                if (config('session.driver') === 'database') {
                    DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->delete();
                }
            })
            : Password::INVALID_USER;

        if ($status !== Password::PASSWORD_RESET) {
            return back()->withErrors(['email' => 'Tautan sudah tidak berlaku. Minta tautan baru, ya.']);
        }

        return redirect()->route('login')->with('success', 'Kata sandi berhasil diganti. Silakan masuk.');
    }

    /** Kata sandi kasir diatur admin; akun nonaktif tidak bisa reset. */
    private function canReset(User $user): bool
    {
        return $user->is_active && $user->role !== UserRole::Kasir;
    }
}
