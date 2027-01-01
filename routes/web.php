<?php

use App\Http\Controllers\Admin\CatalogController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ModifierController;
use App\Http\Controllers\Admin\ModifierGroupController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Admin\TeamController;
use App\Http\Controllers\Admin\VoucherController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Customer\MenuController;
use App\Http\Controllers\Customer\OrderController;
use App\Http\Controllers\Customer\OrderQuoteController;
use App\Http\Controllers\Customer\PaymentController;
use App\Http\Controllers\Customer\ReviewController as CustomerReviewController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\Staff\OrderManagementController;
use App\Http\Controllers\Staff\PosController;
use App\Http\Controllers\Staff\ReceiptController;
use App\Http\Controllers\Webhook\DokuWebhookController;
use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Support\Facades\Route;

Route::get('/', [LandingController::class, 'index'])->name('landing');
Route::get('/menu', [MenuController::class, 'index'])->name('menu.index');
Route::post('/orders', [OrderController::class, 'store'])->middleware(EnsureUserIsActive::class)->name('orders.store');
Route::get('/orders/quote', OrderQuoteController::class)->middleware('throttle:60,1')->name('orders.quote');
Route::post('/webhooks/doku', [DokuWebhookController::class, 'handle'])->name('webhooks.doku');

Route::middleware(['auth', EnsureUserIsActive::class])->group(function () {
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::get('/orders/updates', [OrderController::class, 'updates'])->name('orders.updates');
    Route::get('/orders/{order}', [OrderController::class, 'show'])->name('orders.show');
    Route::post('/orders/{order}/pay', [PaymentController::class, 'initiate'])->name('orders.pay');
    Route::post('/orders/{order}/proof', [PaymentController::class, 'submitProof'])->name('orders.proof');
    Route::post('/orders/{order}/review', [CustomerReviewController::class, 'store'])->name('orders.review');
});

Route::middleware(['auth', EnsureUserIsActive::class, 'role:admin,kasir'])
    ->prefix('staff')
    ->name('staff.')
    ->group(function () {
        Route::patch('/orders/{order}/verify-payment', [OrderManagementController::class, 'verifyPayment'])
            ->name('orders.verify-payment');
        Route::patch('/orders/{order}/status', [OrderManagementController::class, 'updateOrderStatus'])
            ->name('orders.status');
        Route::patch('/orders/{order}/delivery-status', [OrderManagementController::class, 'updateDeliveryStatus'])
            ->name('orders.delivery-status');
    });

Route::post('/auth/demo', [AuthController::class, 'quickDemoLogin'])->name('auth.demo');

Route::middleware('guest')->group(function () {
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');

    Route::get('/forgot-password', [PasswordResetController::class, 'request'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetController::class, 'email'])->middleware('throttle:5,1')->name('password.email');
    Route::get('/reset-password/{token}', [PasswordResetController::class, 'edit'])->name('password.reset');
    Route::post('/reset-password', [PasswordResetController::class, 'update'])->middleware('throttle:5,1')->name('password.update');

    Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect'])->name('auth.google.redirect');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
});

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

Route::middleware(['auth', EnsureUserIsActive::class, 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', DashboardController::class)->name('dashboard');
        Route::get('/catalog', [CatalogController::class, 'index'])->name('catalog');

        Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
        Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/bulk', [CategoryController::class, 'bulkDestroy'])->name('categories.bulk-destroy');
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

        Route::post('/products', [ProductController::class, 'store'])->name('products.store');
        Route::put('/products/{product}', [ProductController::class, 'update'])->name('products.update');
        Route::patch('/products/{product}/stock', [ProductController::class, 'adjustStock'])->name('products.stock');
        Route::delete('/products/bulk', [ProductController::class, 'bulkDestroy'])->name('products.bulk-destroy');
        Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

        Route::post('/modifier-groups', [ModifierGroupController::class, 'store'])->name('modifier-groups.store');
        Route::put('/modifier-groups/{modifierGroup}', [ModifierGroupController::class, 'update'])->name('modifier-groups.update');
        Route::delete('/modifier-groups/{modifierGroup}', [ModifierGroupController::class, 'destroy'])->name('modifier-groups.destroy');

        Route::post('/modifiers', [ModifierController::class, 'store'])->name('modifiers.store');
        Route::put('/modifiers/{modifier}', [ModifierController::class, 'update'])->name('modifiers.update');
        Route::delete('/modifiers/{modifier}', [ModifierController::class, 'destroy'])->name('modifiers.destroy');

        Route::post('/vouchers', [VoucherController::class, 'store'])->name('vouchers.store');
        Route::put('/vouchers/{voucher}', [VoucherController::class, 'update'])->name('vouchers.update');
        Route::delete('/vouchers/{voucher}', [VoucherController::class, 'destroy'])->name('vouchers.destroy');

        Route::get('/team', [TeamController::class, 'index'])->name('team');
        Route::post('/team/cashiers', [TeamController::class, 'store'])->name('team.cashiers.store');
        Route::put('/team/cashiers/{user}', [TeamController::class, 'update'])->name('team.cashiers.update');
        Route::patch('/team/{user}/active', [TeamController::class, 'setActive'])->name('team.active');

        Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
        Route::post('/reports/petty-cash', [ReportController::class, 'storePettyCash'])->name('reports.petty-cash.store');
        Route::get('/reports/export', [ReportController::class, 'exportCsv'])->name('reports.export');

        Route::patch('/reviews/{review}/toggle', [AdminReviewController::class, 'toggle'])->name('reviews.toggle');
        Route::delete('/reviews/{review}', [AdminReviewController::class, 'destroy'])->name('reviews.destroy');
    });

Route::middleware(['auth', EnsureUserIsActive::class, 'role:admin,kasir'])->group(function () {
    Route::get('/pos', [PosController::class, 'index'])->name('pos.index');
    Route::post('/pos/orders', [PosController::class, 'store'])->name('pos.orders.store');
    Route::get('/pos/orders/{order}/receipt', ReceiptController::class)->name('pos.orders.receipt');
});
