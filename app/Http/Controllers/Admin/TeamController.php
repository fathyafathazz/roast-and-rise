<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    private const DEMO_LOCKED = 'Mode demo: data akun tidak bisa diubah.';

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $cashiers = User::query()
            ->where('role', UserRole::Kasir)
            ->withCount('handledOrders')
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => [
                ...$this->summary($user),
                'orders_count' => $user->handled_orders_count,
            ]);

        $customers = User::query()
            ->where('role', UserRole::User)
            ->when($search !== '', fn ($query) => $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%");
            }))
            ->withCount('orders')
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (User $user) => [
                ...$this->summary($user),
                'points_balance' => $user->points_balance,
                'orders_count' => $user->orders_count,
            ]);

        $selected = User::query()
            ->where('role', UserRole::User)
            ->find($request->integer('customer'));

        return Inertia::render('Admin/Team', [
            'cashiers' => $cashiers,
            'customers' => $customers,
            'search' => $search,
            'demoMode' => (bool) config('roast.demo_mode'),
            'customer' => $selected ? [
                ...$this->summary($selected),
                'points_balance' => $selected->points_balance,
                'total_spent' => (int) $selected->orders()->where('payment_status', PaymentStatus::Paid)->sum('total_amount'),
                'orders' => $selected->orders()->latest('id')->limit(20)
                    ->get(['id', 'order_number', 'total_amount', 'payment_status', 'order_status', 'created_at']),
            ] : null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        if (config('roast.demo_mode')) {
            return back()->withErrors(['team' => self::DEMO_LOCKED]);
        }

        $data = $this->validateCashier($request);

        User::create([...$data, 'role' => UserRole::Kasir]);

        return back()->with('success', "Akun kasir {$data['name']} dibuat.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->isKasir(), 404);

        if (config('roast.demo_mode')) {
            return back()->withErrors(['team' => self::DEMO_LOCKED]);
        }

        $data = $this->validateCashier($request, $user);

        // Kata sandi kosong berarti tidak diganti.
        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->fill($data);

        if (isset($data['password'])) {
            $user->remember_token = Str::random(60);
        }

        $user->save();

        if (isset($data['password'])) {
            $this->endSessions($user);
        }

        return back()->with('success', "Akun {$user->name} diperbarui.");
    }

    public function setActive(Request $request, User $user): RedirectResponse
    {
        // Akun admin tidak bisa dinonaktifkan dari sini.
        abort_if($user->isAdmin(), 404);

        if (config('roast.demo_mode')) {
            return back()->withErrors(['team' => self::DEMO_LOCKED]);
        }

        $active = $request->validate(['is_active' => ['required', 'boolean']])['is_active'];

        $user->is_active = (bool) $active;

        if (! $user->is_active) {
            $user->remember_token = Str::random(60);
        }

        $user->save();

        if (! $user->is_active) {
            $this->endSessions($user);
        }

        return back()->with('success', $user->is_active ? "Akun {$user->name} diaktifkan." : "Akun {$user->name} dinonaktifkan.");
    }

    private function validateCashier(Request $request, ?User $user = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:160', Rule::unique('users', 'email')->ignore($user?->id)],
            'password' => [$user ? 'nullable' : 'required', Password::min(8)],
        ], [
            'name.required' => 'Nama wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.unique' => 'Email ini sudah dipakai akun lain.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
        ]);
    }

    private function summary(User $user): array
    {
        $email = $user->email;

        // Di demo publik, email pelanggan asli tidak ditampilkan utuh.
        if (config('roast.demo_mode') && $user->isCustomer()) {
            $email = Str::mask($email, '*', 2, max(0, strpos($email, '@') - 2));
        }

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $email,
            'is_active' => $user->is_active,
            'created_at' => $user->created_at,
        ];
    }

    private function endSessions(User $user): void
    {
        if (config('session.driver') === 'database') {
            DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->delete();
        }
    }
}
