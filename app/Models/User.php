<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    public const ROLE_USER = 'user';

    public const ROLE_ADMIN = 'admin';

    /** Partner who markets the site: sees the partner dashboard (sales, her share, stuck customers). */
    public const ROLE_MARKETER = 'marketer';

    /**
     * The attributes that are mass assignable.
     * `role` and `is_active` are deliberately excluded; admins change them with forceFill.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'google_id',
        'avatar',
        'phone',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'google_id',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_seen_at' => 'datetime',
            'password' => 'hashed',
            'avatar' => 'string',
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        // Optional welcome credit configured by the admin (Settings → signup bonus).
        static::created(function (User $user) {
            $bonus = (int) Setting::get('signup_bonus_cvs', 0);

            if ($bonus > 0) {
                $user->subscriptions()->create([
                    'name' => 'Welcome bonus',
                    'source' => 'bonus',
                    'cv_limit' => $bonus,
                    'starts_at' => now(),
                ]);
            }
        });
    }

    /**
     * @return HasMany<Cv, $this>
     */
    public function cvs(): HasMany
    {
        return $this->hasMany(Cv::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isMarketer(): bool
    {
        return $this->role === self::ROLE_MARKETER;
    }

    public function canSeePartnerDashboard(): bool
    {
        return $this->isAdmin() || $this->isMarketer();
    }

    /**
     * CV quota snapshot shared with the UI.
     *
     * @return array{unlimited: bool, remaining: int, can_create: bool, plan: ?string, ends_at: ?string}
     */
    public function quota(): array
    {
        if ($this->isAdmin()) {
            return ['unlimited' => true, 'remaining' => 0, 'can_create' => true, 'plan' => 'Admin', 'ends_at' => null];
        }

        $usable = $this->subscriptions()->usable()->orderByRaw('ends_at IS NULL')->orderBy('ends_at')->get();
        $unlimited = $usable->firstWhere('cv_limit', null);
        $headline = $unlimited ?? $usable->first();

        return [
            'unlimited' => (bool) $unlimited,
            'remaining' => (int) $usable->sum(fn (Subscription $s) => $s->remaining ?? 0),
            'can_create' => $usable->isNotEmpty(),
            'plan' => $headline?->name,
            'ends_at' => $headline?->ends_at?->toIso8601String(),
        ];
    }

    public function canCreateCv(): bool
    {
        return $this->isAdmin() || $this->subscriptions()->usable()->exists();
    }

    /** Subscriptions in the order their credits get spent. */
    protected function spendableSubscriptions(): HasMany
    {
        return $this->subscriptions()->usable()
            ->orderByRaw('cv_limit IS NOT NULL')
            ->orderByRaw('ends_at IS NULL')
            ->orderBy('ends_at');
    }

    /** Whether the next CV this user creates comes from a basic-plan credit. */
    public function nextCvIsBasic(): bool
    {
        return ! $this->isAdmin() && (bool) $this->spendableSubscriptions()->first()?->is_basic;
    }

    /**
     * Uses one CV from the best subscription: unlimited plans cost nothing,
     * otherwise the credit that expires soonest is spent first.
     *
     * @return false|array{basic: bool} false when no credit is left
     */
    public function consumeCvCredit(): false|array
    {
        if ($this->isAdmin()) {
            return ['basic' => false];
        }

        return DB::transaction(function () {
            $subscription = $this->spendableSubscriptions()->lockForUpdate()->first();

            if (! $subscription) {
                return false;
            }

            // Counted on unlimited plans too, for usage stats in the admin panel.
            $subscription->increment('cvs_used');

            return ['basic' => (bool) $subscription->is_basic];
        });
    }
}
