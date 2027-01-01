<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModifierGroupRequest;
use App\Models\ModifierGroup;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class ModifierGroupController extends Controller
{
    public function store(ModifierGroupRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['is_required'] = $data['is_required'] ?? false;

        $categoryIds = $data['category_ids'] ?? [];
        unset($data['category_ids']);

        ModifierGroup::create($data)->categories()->sync($categoryIds);

        return back()->with('success', 'Grup modifier berhasil ditambahkan.');
    }

    public function update(ModifierGroupRequest $request, ModifierGroup $modifierGroup): RedirectResponse
    {
        $data = $request->validated();
        $categoryIds = $data['category_ids'] ?? null;
        unset($data['category_ids']);

        DB::transaction(function () use ($modifierGroup, $data, $categoryIds): void {
            $modifierGroup->update($data);

            if ($categoryIds === null) {
                return;
            }

            $modifierGroup->categories()->sync($categoryIds);

            // Lepas grup dari produk di kategori yang tidak lagi berlaku.
            if ($categoryIds !== []) {
                $modifierGroup->products()->detach(
                    Product::query()->whereNotIn('category_id', $categoryIds)->pluck('id')
                );
            }
        });

        return back()->with('success', 'Grup modifier berhasil diperbarui.');
    }

    public function destroy(ModifierGroup $modifierGroup): RedirectResponse
    {
        $modifierGroup->delete();

        return back()->with('success', 'Grup modifier berhasil dihapus.');
    }
}
