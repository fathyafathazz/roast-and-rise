<?php

namespace App\Services;

use App\Enums\PaymentStatus;
use App\Enums\PointLedgerType;
use App\Models\Order;
use App\Models\PointLedger;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PointService
{
    public function maxRedeemablePoints(int $eligibleSubtotal): int
    {
        $pointValue = max(1, (int) config('roast.point_value_rupiah', 100));
        $maxPercent = (int) config('roast.point_max_redeem_percent', 50);
        $maxDiscountRupiah = (int) floor(($eligibleSubtotal * $maxPercent) / 100);

        return intdiv($maxDiscountRupiah, $pointValue);
    }

    /**
     * Redeem customer points inside an active transaction, returning discount in Rupiah.
     */
    public function redeemForOrder(
        User $user,
        Order $order,
        int $pointsToRedeem,
        int $eligibleSubtotal,
    ): int {
        if ($pointsToRedeem <= 0) {
            return 0;
        }

        return DB::transaction(function () use ($user, $order, $pointsToRedeem, $eligibleSubtotal): int {
            $lockedUser = User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();

            $maxAllowed = $this->maxRedeemablePoints($eligibleSubtotal);
            if ($pointsToRedeem > $maxAllowed) {
                throw ValidationException::withMessages([
                    'points_to_redeem' => "Maksimal penukaran poin untuk transaksi ini adalah {$maxAllowed} poin.",
                ]);
            }

            if ($lockedUser->points_balance < $pointsToRedeem) {
                throw ValidationException::withMessages([
                    'points_to_redeem' => 'Saldo poin tidak mencukupi.',
                ]);
            }

            $newBalance = $lockedUser->points_balance - $pointsToRedeem;
            $lockedUser->update(['points_balance' => $newBalance]);

            PointLedger::create([
                'user_id' => $lockedUser->id,
                'order_id' => $order->id,
                'type' => PointLedgerType::Redeem,
                'points' => -$pointsToRedeem,
                'balance_after' => $newBalance,
                'description' => "Penukaran poin untuk order {$order->order_number}",
            ]);

            $pointValue = (int) config('roast.point_value_rupiah', 100);

            return $pointsToRedeem * $pointValue;
        });
    }

    /**
     * Idempotently award points once an order is Paid.
     */
    public function earnForPaidOrder(Order $order): void
    {
        if (! $order->user_id || $order->payment_status !== PaymentStatus::Paid) {
            return;
        }

        $unit = max(1, (int) config('roast.point_earn_unit', 10000));
        $pointsEarned = intdiv(max(0, (int) $order->total_amount - (int) $order->tax_amount), $unit);

        if ($pointsEarned <= 0) {
            return;
        }

        DB::transaction(function () use ($order, $pointsEarned): void {
            $alreadyEarned = PointLedger::query()
                ->where('order_id', $order->id)
                ->where('type', PointLedgerType::Earn->value)
                ->lockForUpdate()
                ->exists();

            if ($alreadyEarned) {
                return;
            }

            $lockedUser = User::query()->whereKey($order->user_id)->lockForUpdate()->first();
            if (! $lockedUser) {
                return;
            }

            $newBalance = $lockedUser->points_balance + $pointsEarned;
            $lockedUser->update(['points_balance' => $newBalance]);

            PointLedger::create([
                'user_id' => $lockedUser->id,
                'order_id' => $order->id,
                'type' => PointLedgerType::Earn,
                'points' => $pointsEarned,
                'balance_after' => $newBalance,
                'description' => "Poin dari order {$order->order_number}",
            ]);
        });
    }

    /**
     * Idempotently void/reverse all point movements for a cancelled/refunded order.
     */
    public function voidForOrder(Order $order): void
    {
        if (! $order->user_id) {
            return;
        }

        DB::transaction(function () use ($order): void {
            $alreadyVoided = PointLedger::query()
                ->where('order_id', $order->id)
                ->where('type', PointLedgerType::Void->value)
                ->lockForUpdate()
                ->exists();

            if ($alreadyVoided) {
                return;
            }

            $netOrderPoints = (int) PointLedger::query()
                ->where('order_id', $order->id)
                ->whereIn('type', [PointLedgerType::Earn->value, PointLedgerType::Redeem->value])
                ->lockForUpdate()
                ->sum('points');

            if ($netOrderPoints === 0) {
                return;
            }

            $lockedUser = User::query()->whereKey($order->user_id)->lockForUpdate()->first();
            if (! $lockedUser) {
                return;
            }

            $reversal = -$netOrderPoints;
            $newBalance = max(0, $lockedUser->points_balance + $reversal);
            $lockedUser->update(['points_balance' => $newBalance]);

            PointLedger::create([
                'user_id' => $lockedUser->id,
                'order_id' => $order->id,
                'type' => PointLedgerType::Void,
                'points' => $reversal,
                'balance_after' => $newBalance,
                'description' => "Reversal poin order {$order->order_number}",
            ]);
        });
    }
}
