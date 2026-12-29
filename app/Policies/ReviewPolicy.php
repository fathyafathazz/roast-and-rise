<?php

namespace App\Policies;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\Review;
use App\Models\User;

class ReviewPolicy
{
    public function createForOrder(User $user, Order $order): bool
    {
        return $order->user_id === $user->id
            && $order->order_status === OrderStatus::Completed;
    }

    public function moderate(User $user, Review $review): bool
    {
        return $user->isAdmin();
    }
}
