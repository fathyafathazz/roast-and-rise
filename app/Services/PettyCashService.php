<?php

namespace App\Services;

use App\Models\PettyCashEntry;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PettyCashService
{
    public function record(
        User $actor,
        string $type,
        int $amount,
        string $description,
        string $category = 'operasional',
        ?string $entryDate = null,
    ): PettyCashEntry {
        $dateWib = $entryDate ?? now('Asia/Jakarta')->toDateString();

        return DB::transaction(function () use ($actor, $type, $amount, $description, $category, $dateWib): PettyCashEntry {
            $latest = PettyCashEntry::query()
                ->orderByDesc('id')
                ->lockForUpdate()
                ->first();

            $currentBalance = $latest?->balance_after ?? 0;

            if ($type === 'out' && $currentBalance < $amount) {
                throw ValidationException::withMessages([
                    'amount' => "Saldo kas kecil tidak mencukupi (tersedia Rp {$currentBalance}).",
                ]);
            }

            $newBalance = $type === 'in'
                ? $currentBalance + $amount
                : $currentBalance - $amount;

            return PettyCashEntry::create([
                'user_id' => $actor->id,
                'type' => $type,
                'amount' => $amount,
                'category' => $category,
                'description' => $description,
                'entry_date' => $dateWib,
                'balance_after' => $newBalance,
            ]);
        });
    }
}
