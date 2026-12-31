<?php

namespace App\Models;

use App\Enums\DeliveryStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Support\PhoneNormalizer;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'idempotency_key',
        'user_id',
        'cashier_id',
        'voucher_id',
        'voucher_code',
        'customer_name',
        'customer_phone',
        'order_type',
        'channel',
        'ojol_platform',
        'ojol_commission_rate',
        'ojol_commission_amount',
        'payment_status',
        'order_status',
        'delivery_status',
        'payment_method',
        'payment_reference',
        'payment_url',
        'payment_proof_path',
        'payment_proof_note',
        'payment_verified_by',
        'subtotal',
        'tax_percent',
        'tax_amount',
        'discount_amount',
        'voucher_discount',
        'points_redeemed',
        'points_discount',
        'delivery_fee',
        'total_amount',
        'queue_number',
        'queue_date',
        'notes',
        'expires_at',
        'proof_submitted_at',
        'paid_at',
        'ready_at',
        'completed_at',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'payment_status' => PaymentStatus::class,
            'order_status' => OrderStatus::class,
            'delivery_status' => DeliveryStatus::class,
            'ojol_commission_rate' => 'decimal:2',
            'ojol_commission_amount' => 'integer',
            'subtotal' => 'integer',
            'tax_percent' => 'integer',
            'tax_amount' => 'integer',
            'discount_amount' => 'integer',
            'voucher_discount' => 'integer',
            'points_redeemed' => 'integer',
            'points_discount' => 'integer',
            'delivery_fee' => 'integer',
            'total_amount' => 'integer',
            'queue_number' => 'integer',
            'queue_date' => 'date',
            'expires_at' => 'datetime',
            'proof_submitted_at' => 'datetime',
            'paid_at' => 'datetime',
            'ready_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    protected function customerPhone(): Attribute
    {
        return Attribute::make(
            set: fn (?string $value) => PhoneNormalizer::normalize($value),
        );
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function cashier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cashier_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function pointLedgers(): HasMany
    {
        return $this->hasMany(PointLedger::class);
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }
}
