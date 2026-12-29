<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    public function index(Request $request): Response
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        $products = Product::query()
            ->where('is_active', true)
            ->with([
                'category:id,name,slug',
                'modifierGroups' => fn ($query) => $query
                    ->orderBy('name')
                    ->with([
                        'modifiers' => fn ($modQuery) => $modQuery
                            ->where('is_available', true)
                            ->orderBy('name'),
                    ]),
            ])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return Inertia::render('Customer/Menu', [
            'categories' => $categories,
            'products' => $products,
            'filters' => [
                'category' => $request->string('category')->toString(),
                'search' => $request->string('search')->toString(),
            ],
        ]);
    }
}
