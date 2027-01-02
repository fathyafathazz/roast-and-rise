<?php

namespace App\Http\Controllers\Customer;

use App\Enums\DeliveryStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreOrderRequest;
use App\Models\Modifier;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemModifier;
use App\Models\Product;
use App\Services\Payment\PaymentGatewayManager;
use App\Services\PointService;
use App\Services\TaxService;
use App\Services\VoucherService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $orders = Order::query()
            ->where('user_id', $request->user()->id)
            ->with(['items.modifiers', 'items.product:id,image'])
            ->latest()
            ->get();

        return Inertia::render('Customer/Orders', [
            'orders' => $orders,
        ]);
    }

    public function updates(Request $request): JsonResponse
    {
        $orders = Order::query()
            ->where('user_id', $request->user()->id)
            ->latest()
            ->limit(5)
            ->get(['id', 'order_number', 'order_status', 'payment_status', 'delivery_status']);

        return response()->json(['orders' => $orders]);
    }

    public function show(Order $order): Response
    {
        Gate::authorize('view', $order);

        $order->load(['items.modifiers', 'review']);

        return Inertia::render('Customer/OrderDetail', [
            'order' => $order,
            'paymentDriver' => config('roast.payment_driver', 'manual'),
            'demoMode' => config('roast.demo_mode', false),
            'storeAddress' => config('roast.address'),
        ]);
    }

    public function store(
        StoreOrderRequest $request,
        PaymentGatewayManager $paymentManager,
        VoucherService $voucherService,
        PointService $pointService,
    ): RedirectResponse|JsonResponse {
        $validated = $request->validated();
        $idempotencyKey = $validated['idempotency_key'];

        $order = DB::transaction(function () use ($validated, $idempotencyKey, $request, $paymentManager, $voucherService, $pointService): Order {
            $existing = Order::query()
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing) {
                return $existing;
            }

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
                        "items.{$index}.modifier_ids" => 'Terdapat opsi modifier yang tidak valid untuk produk ini.',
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

            $pointsToRedeem = (int) ($validated['points_to_redeem'] ?? 0);
            if ($pointsToRedeem > 0 && ! $request->user()) {
                throw ValidationException::withMessages([
                    'points_to_redeem' => 'Penukaran poin hanya tersedia untuk akun yang sudah login.',
                ]);
            }

            $afterVoucher = max(0, $subtotal - $voucherDiscount);

            $tax = app(TaxService::class)->calculate($afterVoucher);

            $order = Order::create([
                'order_number' => 'RR-'.now('Asia/Jakarta')->format('Ymd').'-'.strtoupper(Str::random(5)),
                'idempotency_key' => $idempotencyKey,
                'user_id' => $request->user()?->id,
                'voucher_id' => $voucher?->id,
                'voucher_code' => $voucher?->code,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'] ?? null,
                'order_type' => $validated['order_type'],
                'channel' => 'web',
                'payment_status' => PaymentStatus::Unpaid,
                'order_status' => OrderStatus::Pending,
                'delivery_status' => $validated['order_type'] === 'delivery' ? DeliveryStatus::Pending : null,
                'subtotal' => $subtotal,
                'discount_amount' => $voucherDiscount,
                'voucher_discount' => $voucherDiscount,
                'points_redeemed' => 0,
                'points_discount' => 0,
                'delivery_fee' => 0,
                ...$tax,
                'total_amount' => $afterVoucher + $tax['tax_amount'],
                'notes' => $validated['notes'] ?? null,
                'expires_at' => now()->addMinutes((int) config('roast.payment_expiry_minutes', 15)),
            ]);

            if ($pointsToRedeem > 0 && $request->user()) {
                $pointsDiscount = $pointService->redeemForOrder(
                    $request->user(),
                    $order,
                    $pointsToRedeem,
                    $afterVoucher,
                );

                $base = max(0, $afterVoucher - $pointsDiscount);
                $tax = app(TaxService::class)->calculate($base);

                $order->update([
                    ...$tax,
                    'points_redeemed' => $pointsToRedeem,
                    'points_discount' => $pointsDiscount,
                    'discount_amount' => $voucherDiscount + $pointsDiscount,
                    'total_amount' => $base + $tax['tax_amount'],
                ]);
            }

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

            if (! $order->payment_reference) {
                $paymentManager->driver()->initiate($order);
            }

            return $order;
        });

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'order' => $order->load('items.modifiers'),
            ], 201);
        }

        if ($request->user()) {
            return redirect()->route('orders.show', $order)->with('success', 'Pesanan berhasil dibuat.');
        }

        return redirect()->route('menu.index')->with('success', "Pesanan {$order->order_number} berhasil dibuat.");
    }
}
