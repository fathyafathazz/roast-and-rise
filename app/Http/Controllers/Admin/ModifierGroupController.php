<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModifierGroupRequest;
use App\Models\ModifierGroup;
use Illuminate\Http\RedirectResponse;

class ModifierGroupController extends Controller
{
    public function store(ModifierGroupRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['is_required'] = $data['is_required'] ?? false;

        ModifierGroup::create($data);

        return back()->with('success', 'Grup modifier berhasil ditambahkan.');
    }

    public function update(ModifierGroupRequest $request, ModifierGroup $modifierGroup): RedirectResponse
    {
        $modifierGroup->update($request->validated());

        return back()->with('success', 'Grup modifier berhasil diperbarui.');
    }

    public function destroy(ModifierGroup $modifierGroup): RedirectResponse
    {
        $modifierGroup->delete();

        return back()->with('success', 'Grup modifier berhasil dihapus.');
    }
}
