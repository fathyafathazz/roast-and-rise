<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class AdjustStockRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'delta' => ['required_without:stock', 'nullable', 'integer', 'not_in:0', 'min:-100000', 'max:100000'],
            'stock' => ['required_without:delta', 'nullable', 'integer', 'min:0', 'max:1000000'],
        ];
    }
}
