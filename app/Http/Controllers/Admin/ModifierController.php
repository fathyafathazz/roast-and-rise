<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModifierRequest;
use App\Models\Modifier;
use Illuminate\Http\RedirectResponse;

class ModifierController extends Controller
{
    public function store(ModifierRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['is_available'] = $data['is_available'] ?? true;

        Modifier::create($data);

        return back()->with('success', 'Opsi modifier berhasil ditambahkan.');
    }

    public function update(ModifierRequest $request, Modifier $modifier): RedirectResponse
    {
        $modifier->update($request->validated());

        return back()->with('success', 'Opsi modifier berhasil diperbarui.');
    }

    public function destroy(Modifier $modifier): RedirectResponse
    {
        $modifier->delete();

        return back()->with('success', 'Opsi modifier berhasil dihapus.');
    }
}
