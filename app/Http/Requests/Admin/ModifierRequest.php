<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ModifierRequest extends FormRequest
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
            'modifier_group_id' => ['required', 'integer', 'exists:modifier_groups,id'],
            'name' => ['required', 'string', 'max:120'],
            'price_delta' => ['required', 'integer', 'min:-1000000', 'max:1000000'],
            'is_available' => ['sometimes', 'boolean'],
        ];
    }
}
