<?php

namespace App\Http\Requests\Admin;

use App\Models\ModifierGroup;
use App\Models\Product;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['description.required' => 'Deskripsi wajib diisi untuk produk unggulan.'];
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $productId = $this->route('product')?->id;

        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'slug' => [
                'nullable',
                'string',
                'max:170',
                Rule::unique('products', 'slug')->ignore($productId),
            ],
            'description' => [Rule::requiredIf(fn () => $this->boolean('is_featured')), 'nullable', 'string', 'max:2000'],
            'price' => ['required', 'integer', 'min:0', 'max:100000000'],
            'image' => ['nullable', 'string', 'max:255'],
            'image_file' => ['nullable', 'image', 'max:2048'],
            'is_available' => ['sometimes', 'boolean'],
            'is_featured' => [
                'sometimes',
                'boolean',
                function (string $attribute, mixed $value, Closure $fail) use ($productId): void {
                    if ($this->boolean('is_featured')
                        && Product::query()->where('is_featured', true)->whereKeyNot($productId ?? 0)->count() >= Product::MAX_FEATURED) {
                        $fail('Maksimal '.Product::MAX_FEATURED.' produk unggulan. Matikan salah satu dulu.');
                    }
                },
            ],
            'is_active' => ['sometimes', 'boolean'],
            'track_stock' => ['sometimes', 'boolean'],
            'stock' => ['required_if:track_stock,true', 'nullable', 'integer', 'min:0', 'max:1000000'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'modifier_group_ids' => ['nullable', 'array'],
            'modifier_group_ids.*' => [
                'integer',
                'exists:modifier_groups,id',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $categories = ModifierGroup::find($value)?->categories;

                    if ($categories?->isNotEmpty() && ! $categories->contains('id', (int) $this->input('category_id'))) {
                        $fail('Grup modifier ini tidak berlaku untuk kategori yang dipilih.');
                    }
                },
            ],
        ];
    }
}
