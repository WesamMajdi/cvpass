<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Admin-editable key/value settings. Values are JSON encoded so arrays round-trip.
 */
class Setting extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['key', 'value'];

    private const CACHE_KEY = 'app_settings';

    public const DEFAULTS = [
        'site_name' => 'CVPass',
        'support_email' => 'support@cvpass.ps',
        'whatsapp' => '',
        'signup_bonus_cvs' => 0,
        'partner_share_percent' => 50,
        'announcement' => '',
        'announcement_ar' => '',
        // Jawwal Pay is paid through its API (SMS code); PalPay and Bank of Palestine are manual transfers to the account below.
        'payment_methods' => [
            [
                'key' => 'jawwal_pay',
                'name' => 'Jawwal Pay',
                'name_ar' => 'جوال باي',
                'enabled' => true,
                'account' => '',
                'account_name' => '',
                'instructions' => 'Enter your Jawwal Pay mobile number, then type the code you get by SMS. Your plan is activated right away.',
                'instructions_ar' => 'اكتب رقم جوالك المسجّل بجوال باي، وبعدين اكتب الكود اللي بيوصلك برسالة. باقتك بتتفعّل فوراً.',
            ],
            [
                'key' => 'palpay',
                'name' => 'PalPay',
                'name_ar' => 'بال باي',
                'enabled' => true,
                'account' => '0599924216',
                'account_name' => 'وسام مجدي البلعاوي',
                'instructions' => "1. Open the PalPay app.\n2. Send the exact amount to the number above.\n3. Copy the transaction number and paste it below.",
                'instructions_ar' => "1. افتح تطبيق بال باي.\n2. حوّل المبلغ كامل على الرقم اللي فوق.\n3. انسخ رقم العملية وحطه بالنموذج تحت.",
            ],
            [
                'key' => 'bank',
                'name' => 'Bank of Palestine',
                'name_ar' => 'بنك فلسطين',
                'enabled' => true,
                'account' => '4112398',
                'account_name' => 'وسام مجدي البلعاوي',
                'instructions' => "Transfer the exact amount to account number 4112398 at Bank of Palestine, then enter the transfer number below.",
                'instructions_ar' => "حوّل المبلغ كامل على حساب رقم 4112398 ببنك فلسطين، وبعدين حط رقم الحوالة بالنموذج تحت.",
            ],
            [
                'key' => 'cash',
                'name' => 'Cash / In person',
                'name_ar' => 'نقداً / حضورياً',
                'enabled' => false,
                'account' => '',
                'account_name' => '',
                'instructions' => 'Pay at our office and keep your receipt number.',
                'instructions_ar' => 'ادفع في مكتبنا واحتفظ برقم الإيصال.',
            ],
        ],
    ];

    /** @return array<string, mixed> */
    public static function values(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $stored = static::query()->pluck('value', 'key')
                ->map(fn ($value) => json_decode((string) $value, true))
                ->all();

            return array_merge(self::DEFAULTS, $stored);
        });
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        return static::values()[$key] ?? $default;
    }

    /** @param array<string, mixed> $values */
    public static function put(array $values): void
    {
        foreach ($values as $key => $value) {
            static::query()->updateOrCreate(['key' => $key], ['value' => json_encode($value, JSON_UNESCAPED_UNICODE)]);
        }

        Cache::forget(self::CACHE_KEY);
    }

    /** @return list<array<string, mixed>> */
    public static function enabledPaymentMethods(): array
    {
        return array_values(array_filter(
            static::get('payment_methods', []),
            // Jawwal Pay needs the API credentials: hidden until they are set.
            fn ($m) => ! empty($m['enabled']) && ($m['key'] !== 'jawwal_pay' || \App\Support\JawwalPay::configured()),
        ));
    }
}
