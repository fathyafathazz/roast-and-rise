<?php

namespace App\Http\Requests\Admin;

use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class VoucherRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('code')) {
            $this->merge(['code' => strtoupper(trim((string) $this->input('code')))]);
        }

        // Tanggal dari form dibaca sebagai hari penuh WIB, lalu disimpan dalam UTC.
        foreach (['starts_at' => 'startOfDay', 'expires_at' => 'endOfDay'] as $field => $edge) {
            $value = (string) $this->input($field);

            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1) {
                $this->merge([$field => Carbon::parse($value, 'Asia/Jakarta')->{$edge}()
                    ->setTimezone(config('app.timezone'))
                    ->toDateTimeString()]);
            }
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $voucherId = $this->route('voucher')?->id;

        return [
            'code' => [
                'required',
                'string',
                'max:40',
                'alpha_dash',
                Rule::unique('vouchers', 'code')->ignore($voucherId),
            ],
            'name' => ['required', 'string', 'max:120'],
            'discount_type' => ['required', 'string', Rule::in(['fixed', 'percent'])],
            'discount_value' => [
                'required',
                'integer',
                'min:1',
                $this->input('discount_type') === 'percent' ? 'max:100' : 'max:100000000',
            ],
            'min_subtotal' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'max_discount' => ['nullable', 'integer', 'min:1', 'max:100000000'],
            'usage_limit' => ['nullable', 'integer', 'min:1', 'max:1000000'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
