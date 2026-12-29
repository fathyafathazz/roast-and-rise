<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\VoucherRequest;
use App\Models\Voucher;
use Illuminate\Http\RedirectResponse;

class VoucherController extends Controller
{
    public function store(VoucherRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['min_subtotal'] = $data['min_subtotal'] ?? 0;
        $data['is_active'] = $data['is_active'] ?? true;

        Voucher::create($data);

        return back()->with('success', 'Voucher berhasil ditambahkan.');
    }

    public function update(VoucherRequest $request, Voucher $voucher): RedirectResponse
    {
        $data = $request->validated();
        $data['min_subtotal'] = $data['min_subtotal'] ?? 0;

        $voucher->update($data);

        return back()->with('success', 'Voucher berhasil diperbarui.');
    }

    public function destroy(Voucher $voucher): RedirectResponse
    {
        $voucher->delete();

        return back()->with('success', 'Voucher berhasil dihapus.');
    }
}
