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
        'announcement' => '',
        'announcement_ar' => '',
        // Only Jawwal Pay is on: payments go to the SANO AI account holder.
        'payment_methods' => [
            [
                'key' => 'jawwal_pay',
                'name' => 'Jawwal Pay',
                'name_ar' => 'جوال باي',
                'enabled' => true,
                'account' => '0599 000 000',
                'account_name' => 'وسام مجدي البلعاوي',
                'instructions' => "1. Open the Jawwal Pay app.\n2. Choose \"Send money\" and enter the wallet number above.\n3. Send the exact amount.\n4. Copy the transaction number from the confirmation SMS and paste it below.",
                'instructions_ar' => "1. افتح تطبيق جوال باي.\n2. اختر «تحويل أموال» وأدخل رقم المحفظة أعلاه.\n3. أرسل المبلغ كاملاً.\n4. انسخ رقم العملية من رسالة التأكيد والصقه في النموذج أدناه.",
            ],
            [
                'key' => 'palpay',
                'name' => 'PalPay',
                'name_ar' => 'بال باي',
                'enabled' => false,
                'account' => '0569 000 000',
                'account_name' => '',
                'instructions' => 'Send the amount via PalPay and enter the transaction number.',
                'instructions_ar' => 'أرسل المبلغ عبر بال باي وأدخل رقم العملية.',
            ],
            [
                'key' => 'bank',
                'name' => 'Bank transfer',
                'name_ar' => 'تحويل بنكي',
                'enabled' => false,
                'account' => 'Bank of Palestine — IBAN PS00 PALS 0000 0000 0000 0000 0000',
                'account_name' => '',
                'instructions' => 'Transfer the exact amount, then enter the transfer reference number below.',
                'instructions_ar' => 'حوّل المبلغ كاملاً، ثم أدخل رقم الحوالة في النموذج أدناه.',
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
        return array_values(array_filter(static::get('payment_methods', []), fn ($m) => ! empty($m['enabled'])));
    }
}
