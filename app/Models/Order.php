<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    public const PENDING = 'pending';

    public const REVIEW = 'review';

    public const PAID = 'paid';

    public const REJECTED = 'rejected';

    public const CANCELLED = 'cancelled';

    public const STATUSES = [self::PENDING, self::REVIEW, self::PAID, self::REJECTED, self::CANCELLED];

    protected $fillable = [
        'number',
        'user_id',
        'plan_id',
        'plan_name',
        'amount',
        'currency',
        'status',
        'payment_method',
        'admin_note',
        'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'float',
            'paid_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Order $order) {
            if (empty($order->number)) {
                $order->number = 'CV-'.now()->format('ymd').'-'.strtoupper(bin2hex(random_bytes(3)));
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class)->latest();
    }

    public function subscription(): HasOne
    {
        return $this->hasOne(Subscription::class);
    }

    /** The customer can still (re)submit a payment for this order. */
    public function isPayable(): bool
    {
        return in_array($this->status, [self::PENDING, self::REJECTED], true);
    }
}
