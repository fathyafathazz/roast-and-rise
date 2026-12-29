<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Category;
use App\Models\ModifierGroup;
use App\Models\Product;
use App\Models\Review;
use App\Models\Voucher;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Catalog', [
            'demoMode' => config('roast.demo_mode'),
            'categories' => Category::query()
                ->withCount('products')
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(),
            'products' => Product::query()
                ->with(['category:id,name', 'modifierGroups:id,name'])
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(),
            'modifierGroups' => ModifierGroup::query()
                ->with(['modifiers' => fn ($query) => $query->orderBy('name')])
                ->orderBy('name')
                ->get(),
            'vouchers' => Voucher::query()
                ->latest()
                ->get(),
            'articles' => Article::query()
                ->latest()
                ->get(),
            'reviews' => Review::query()
                ->with('order:id,order_number')
                ->latest()
                ->get(),
        ]);
    }
}
