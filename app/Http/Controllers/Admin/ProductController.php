<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdjustStockRequest;
use App\Http\Requests\Admin\ProductRequest;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ProductController extends Controller
{
    public function store(ProductRequest $request): RedirectResponse
    {
        Gate::authorize('create', Product::class);

        $data = $this->preparePayload($request);
        $modifierGroupIds = $data['modifier_group_ids'] ?? [];
        unset($data['modifier_group_ids'], $data['image_file']);

        $product = Product::create($data);
        $product->modifierGroups()->sync($modifierGroupIds);

        return back()->with('success', 'Produk berhasil ditambahkan.');
    }

    public function update(ProductRequest $request, Product $product): RedirectResponse
    {
        Gate::authorize('update', $product);

        $data = $this->preparePayload($request, $product);
        $modifierGroupIds = $data['modifier_group_ids'] ?? [];
        unset($data['modifier_group_ids'], $data['image_file']);

        $product->update($data);
        $product->modifierGroups()->sync($modifierGroupIds);

        return back()->with('success', 'Produk berhasil diperbarui.');
    }

    public function adjustStock(AdjustStockRequest $request, Product $product): RedirectResponse
    {
        Gate::authorize('update', $product);

        $validated = $request->validated();

        DB::transaction(function () use ($product, $validated): void {
            $locked = Product::query()->whereKey($product->id)->lockForUpdate()->firstOrFail();

            if (! $locked->track_stock) {
                throw ValidationException::withMessages([
                    'stock' => 'Pelacakan stok tidak aktif untuk produk ini.',
                ]);
            }

            $newStock = array_key_exists('stock', $validated) && $validated['stock'] !== null
                ? (int) $validated['stock']
                : $locked->stock + (int) $validated['delta'];

            if ($newStock < 0) {
                throw ValidationException::withMessages([
                    'delta' => 'Stok tidak boleh bernilai negatif.',
                ]);
            }

            $locked->update(['stock' => $newStock]);
        });

        return back()->with('success', 'Stok produk berhasil disesuaikan.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        Gate::authorize('delete', $product);

        $product->delete();

        return back()->with('success', 'Produk berhasil dihapus.');
    }

    public function bulkDestroy(Request $request): RedirectResponse
    {
        abort_if(config('roast.demo_mode'), 403, 'Hapus massal dinonaktifkan pada mode demo publik.');
        Gate::authorize('create', Product::class);

        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:products,id'],
        ]);

        Product::whereIn('id', $validated['ids'])->delete();

        return back()->with('success', 'Produk terpilih berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    protected function preparePayload(ProductRequest $request, ?Product $existing = null): array
    {
        $data = $request->validated();

        if ($request->hasFile('image_file')) {
            abort_if(config('roast.demo_mode'), 403, 'Upload file dinonaktifkan pada mode demo publik.');
            $path = $request->file('image_file')->store('products', 'public');
            $data['image'] = '/storage/'.$path;
        }

        $data['slug'] = $data['slug'] ?? Str::slug($data['name']);
        $data['track_stock'] = $data['track_stock'] ?? ($existing?->track_stock ?? false);
        $data['stock'] = $data['track_stock'] ? (int) ($data['stock'] ?? 0) : 0;
        $data['is_available'] = $data['is_available'] ?? ($existing?->is_available ?? true);
        $data['is_featured'] = $data['is_featured'] ?? ($existing?->is_featured ?? false);
        $data['is_active'] = $data['is_active'] ?? ($existing?->is_active ?? true);
        $data['sort_order'] = $data['sort_order'] ?? ($existing?->sort_order ?? 0);

        return $data;
    }
}
