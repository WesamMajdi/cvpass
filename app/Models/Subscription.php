<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Subscription extends Model
{
    protected $fillable = [
        'user_id',
        'plan_id',
        'order_id',
        'name',
        'source',
        'cv_limit',
        'cvs_used',
        'starts_at',
        'ends_at',
        'status',
        'is_basic',
    ];

    protected $appends = ['remaining', 'is_usable'];

    protected function casts(): array
    {
        return [
            'cv_limit' => 'integer',
            'cvs_used' => 'integer',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'is_basic' => 'boolean',
        ];
    }

    /** Active, started, not expired and (for limited ones) with CVs left. */
    public function scopeUsable(Builder $query): Builder
    {
        return $query->where('status', 'active')
            ->where('starts_at', '<=', now())
            ->where(fn (Builder $q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now()))
            ->where(fn (Builder $q) => $q->whereNull('cv_limit')->orWhereColumn('cvs_used', '<', 'cv_limit'));
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function getRemainingAttribute(): ?int
    {
        return $this->cv_limit === null ? null : max(0, $this->cv_limit - $this->cvs_used);
    }

    public function getIsUsableAttribute(): bool
    {
        return $this->status === 'active'
            && $this->starts_at <= now()
            && ($this->ends_at === null || $this->ends_at->isFuture())
            && ($this->cv_limit === null || $this->cvs_used < $this->cv_limit);
    }
}
