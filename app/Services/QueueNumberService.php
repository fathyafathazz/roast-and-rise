<?php

namespace App\Services;

use App\Models\DailyQueueCounter;
use Carbon\CarbonInterface;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

class QueueNumberService
{
    /**
     * Generate the next unique daily queue number in WIB (Asia/Jakarta).
     *
     * @return array{queue_date: string, queue_number: int}
     */
    public function next(?CarbonInterface $now = null): array
    {
        $wibDate = ($now ?? now('Asia/Jakarta'))->copy()->setTimezone('Asia/Jakarta')->toDateString();

        return DB::transaction(function () use ($wibDate): array {
            $counter = DailyQueueCounter::query()
                ->whereDate('queue_date', $wibDate)
                ->lockForUpdate()
                ->first();

            if (! $counter) {
                try {
                    DailyQueueCounter::create([
                        'queue_date' => $wibDate,
                        'last_number' => 0,
                    ]);
                } catch (QueryException) {
                    // Concurrent insert; lock the existing row below.
                }

                $counter = DailyQueueCounter::query()
                    ->whereDate('queue_date', $wibDate)
                    ->lockForUpdate()
                    ->firstOrFail();
            }

            $nextNumber = $counter->last_number + 1;
            $counter->update(['last_number' => $nextNumber]);

            return [
                'queue_date' => $wibDate,
                'queue_number' => $nextNumber,
            ];
        });
    }
}
