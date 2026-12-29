<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class ReviewController extends Controller
{
    public function toggle(Review $review): RedirectResponse
    {
        Gate::authorize('moderate', $review);

        $review->update([
            'is_approved' => ! $review->is_approved,
        ]);

        return back()->with('success', 'Status moderasi ulasan diperbarui.');
    }

    public function destroy(Review $review): RedirectResponse
    {
        Gate::authorize('moderate', $review);

        $review->delete();

        return back()->with('success', 'Ulasan berhasil dihapus.');
    }
}
