<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Str;

class Cv extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'slug',
        'template',
        'theme_color',
        'font_family',
        'is_published',
        'is_basic',
    ];

    /** Templates a CV made with a basic-plan credit may use. */
    public const BASIC_TEMPLATES = ['classic', 'modern', 'minimal'];

    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
            'is_basic' => 'boolean',
        ];
    }

    /** Basic CVs fall back to a basic template if a premium one was picked. */
    public static function allowedTemplate(?string $template, bool $basic, string $fallback = 'modern'): string
    {
        $template = $template ?: $fallback;

        return $basic && ! in_array($template, self::BASIC_TEMPLATES, true) ? 'modern' : $template;
    }

    protected static function booted(): void
    {
        static::creating(function (Cv $cv) {
            if (empty($cv->slug)) {
                $cv->slug = Str::uuid()->toString();
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function personalInfo(): HasOne
    {
        return $this->hasOne(CvPersonalInfo::class);
    }

    public function experiences(): HasMany
    {
        return $this->hasMany(CvExperience::class)->orderBy('sort_order');
    }

    public function educations(): HasMany
    {
        return $this->hasMany(CvEducation::class)->orderBy('sort_order');
    }

    public function skills(): HasMany
    {
        return $this->hasMany(CvSkill::class)->orderBy('sort_order');
    }

    public function languages(): HasMany
    {
        return $this->hasMany(CvLanguage::class)->orderBy('sort_order');
    }

    public function projects(): HasMany
    {
        return $this->hasMany(CvProject::class)->orderBy('sort_order');
    }
}
