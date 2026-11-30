<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    public const PENDING = 'pending';

    public const APPROVED = 'approved';

    public const REJECTED = 'rejected';

    /** Jawwal Pay API payment waiting for the customer's SMS code. */
    public const OTP = 'otp';

    protected $fillable = [
        'order_id',
        'user_id',
        'amount',
        'currency',
        'method',
        'reference',
        'payer_name',
        'payer_phone',
        'receipt_path',
        'note',
        'status',
        'reviewed_by',
        'reviewed_at',
        'admin_note',
        'gateway_ref',
        'gateway_status',
        'attempts_left',
    ];

    // The storage path stays server-side; receipts are streamed through an authorized route.
    protected $hidden = ['receipt_path'];

    protected $appends = ['has_receipt'];

    protected function casts(): array
    {
        return [
            'amount' => 'float',
            'reviewed_at' => 'datetime',
        ];
    }

    public function getHasReceiptAttribute(): bool
    {
        return ! empty($this->receipt_path);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
