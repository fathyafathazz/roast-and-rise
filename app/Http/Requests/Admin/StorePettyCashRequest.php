<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePettyCashRequest extends FormRequest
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
            'type' => ['required', 'string', Rule::in(['in', 'out'])],
            'amount' => ['required', 'integer', 'min:1', 'max:100000000'],
            'category' => ['nullable', 'string', 'max:60'],
            'description' => ['required', 'string', 'max:255'],
            'entry_date' => ['nullable', 'date_format:Y-m-d'],
        ];
    }
}
