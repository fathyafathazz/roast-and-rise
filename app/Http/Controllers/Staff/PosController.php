<?php

namespace App\Http\Controllers\Staff;

use App\Enums\DeliveryStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Staff\StorePosOrderRequest;
use App\Models\Category;
use App\Models\Modifier;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemModifier;
use App\Models\Product;
use App\Services\QueueNumberService;
use App\Services\TaxService;
use App\Services\VoucherService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function index(): Response
    {
        $todayWib = now('Asia/Jakarta')->toDateString();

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

        $queueOrders = Order::query()
            ->with(['items.modifiers'])
            ->where(function ($query) use ($todayWib): void {
                $query->whereDate('queue_date', $todayWib)
                    ->orWhereIn('order_status', [
                        OrderStatus::Pending->value,
                        OrderStatus::Processing->value,
                        OrderStatus::Ready->value,
                    ])
                    ->orWhere('payment_status', PaymentStatus::PendingVerification->value);
            })
            // Pesanan aktif selalu didahulukan supaya tidak terpotong limit saat ramai.
            ->orderByRaw("CASE WHEN order_status IN ('completed', 'cancelled') THEN 1 ELSE 0 END")
            ->orderByRaw('CASE WHEN queue_number IS NULL THEN 1 ELSE 0 END')
            ->orderBy('queue_number')
            ->latest()
            ->limit(100)
            ->get();

        return Inertia::render('Staff/Pos', [
            'todayWib' => $todayWib,
            'categories' => $categories,
            'products' => $products,
            'queueOrders' => $queueOrders,
        ]);
    }

    public function store(
        StorePosOrderRequest $request,
        QueueNumberService $queueService,
        VoucherService $voucherService,
    ): RedirectResponse {
        $validated = $request->validated();

        $order = DB::transaction(function () use ($validated, $request, $queueService, $voucherService): Order {
            $productIds = collect($validated['items'])
                ->pluck('product_id')
                ->unique()
                ->sort()
                ->values()
                ->all();

            $lockedProducts = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->with('modifierGroups')
                ->get()
                ->keyBy('id');

            $subtotal = 0;
            $preparedItems = [];

            foreach ($validated['items'] as $index => $itemInput) {
                /** @var Product|null $product */
                $product = $lockedProducts->get($itemInput['product_id']);

                if (! $product || ! $product->is_active || ! $product->is_available) {
                    throw ValidationException::withMessages([
                        "items.{$index}.product_id" => 'Produk sedang tidak tersedia.',
                    ]);
                }

                $qty = (int) $itemInput['quantity'];

                if ($product->track_stock) {
                    if ($product->stock < $qty) {
                        throw ValidationException::withMessages([
                            "items.{$index}.quantity" => "Stok {$product->name} tidak mencukupi (tersisa {$product->stock}).",
                        ]);
                    }

                    $product->decrement('stock', $qty);
                }

                $selectedModifierIds = collect($itemInput['modifier_ids'] ?? [])
                    ->unique()
                    ->values()
                    ->all();

                $allowedGroupIds = $product->modifierGroups->pluck('id')->all();
                $selectedModifiers = empty($selectedModifierIds)
                    ? collect()
                    : Modifier::query()
                        ->whereIn('id', $selectedModifierIds)
                        ->where('is_available', true)
                        ->whereIn('modifier_group_id', $allowedGroupIds)
                        ->get();

                if ($selectedModifiers->count() !== count($selectedModifierIds)) {
                    throw ValidationException::withMessages([
                        "items.{$index}.modifier_ids" => 'Terdapat opsi modifier yang tidak valid.',
                    ]);
                }

                $groupedSelections = $selectedModifiers->groupBy('modifier_group_id');
                foreach ($product->modifierGroups as $group) {
                    $count = $groupedSelections->get($group->id)?->count() ?? 0;
                    $minRequired = $group->is_required ? max(1, $group->min_select) : $group->min_select;

                    if ($count < $minRequired || $count > $group->max_select) {
                        throw ValidationException::withMessages([
                            "items.{$index}.modifier_ids" => "Pilihan {$group->name} harus antara {$minRequired} hingga {$group->max_select} opsi.",
                        ]);
                    }
                }

                $modifierDeltaSum = (int) $selectedModifiers->sum('price_delta');
                $lineTotal = ($product->price + $modifierDeltaSum) * $qty;
                $subtotal += $lineTotal;

                $preparedItems[] = [
                    'product' => $product,
                    'quantity' => $qty,
                    'line_total' => $lineTotal,
                    'notes' => $itemInput['notes'] ?? null,
                    'modifiers' => $selectedModifiers,
                ];
            }

            $voucher = null;
            $voucherDiscount = 0;

            if (! empty($validated['voucher_code'])) {
                $applied = $voucherService->applyToSubtotal($validated['voucher_code'], $subtotal);
                $voucher = $applied['voucher'];
                $voucherDiscount = $applied['discount'];
            }

            $queue = $queueService->next();
            $base = max(0, $subtotal - $voucherDiscount);
            $tax = app(TaxService::class)->calculate($base);

            $order = Order::create([
                'order_number' => 'POS-'.now('Asia/Jakarta')->format('Ymd').'-'.strtoupper(Str::random(5)),
                'user_id' => null,
                'cashier_id' => $request->user()->id,
                'voucher_id' => $voucher?->id,
                'voucher_code' => $voucher?->code,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'] ?? null,
                'order_type' => $validated['order_type'],
                'channel' => 'pos',
                'payment_status' => PaymentStatus::Paid,
                'order_status' => OrderStatus::Processing,
                'delivery_status' => $validated['order_type'] === 'delivery' ? DeliveryStatus::Preparing : null,
                'payment_method' => $validated['payment_method'],
                'payment_verified_by' => $request->user()->id,
                'subtotal' => $subtotal,
                'discount_amount' => $voucherDiscount,
                'voucher_discount' => $voucherDiscount,
                'points_redeemed' => 0,
                'points_discount' => 0,
                'delivery_fee' => 0,
                ...$tax,
                'total_amount' => $base + $tax['tax_amount'],
                'queue_number' => $queue['queue_number'],
                'queue_date' => $queue['queue_date'],
                'notes' => $validated['notes'] ?? null,
                'paid_at' => now(),
            ]);

            foreach ($preparedItems as $prepared) {
                /** @var Product $product */
                $product = $prepared['product'];

                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price' => $product->price,
                    'quantity' => $prepared['quantity'],
                    'line_total' => $prepared['line_total'],
                    'notes' => $prepared['notes'],
                ]);

                foreach ($prepared['modifiers'] as $modifier) {
                    OrderItemModifier::create([
                        'order_item_id' => $orderItem->id,
                        'modifier_id' => $modifier->id,
                        'modifier_name' => $modifier->name,
                        'price_delta' => $modifier->price_delta,
                    ]);
                }
            }

            return $order;
        });

        $num = str_pad((string) $order->queue_number, 3, '0', STR_PAD_LEFT);

        return back()
            ->with('success', "Order {$order->order_number} berhasil dibuat (Antrean #{$num}).")
            ->with('receipt_id', $order->id);
    }
}
