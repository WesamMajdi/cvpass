<?php

namespace App\Support;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Jawwal Pay gateway (api.leadersms.ps, "Client Payment API" v1): create a payment → Jawwal texts an OTP to the
 * customer → confirm with the OTP → paid. Every /v1/* call is BASIC-authenticated and HMAC-SHA256 signed:
 *   X-Signature = hex(HMAC_SHA256(private_key, METHOD \n /v1/path \n timestamp \n hex(SHA256(body with LF newlines))))
 * Credentials live in .env (JAWWAL_API_USER / JAWWAL_API_PASSWORD / JAWWAL_API_KEY), never in code.
 */
class JawwalPay
{
    public static function configured(): bool
    {
        return filled(config('services.jawwal.user')) && filled(config('services.jawwal.password')) && filled(config('services.jawwal.key'));
    }

    /** The signature for one request (public so it can be checked against the documented example). */
    public static function sign(string $method, string $path, string $timestamp, string $body, string $key): string
    {
        $bodyHash = hash('sha256', str_replace(["\r\n", "\r"], "\n", $body));
        $canonical = strtoupper($method)."\n".$path."\n".trim($timestamp)."\n".$bodyHash;

        return hash_hmac('sha256', $canonical, $key);
    }

    /** Start a payment: Jawwal sends an OTP to $mobile. Returns the gateway's payment (payment_reference, status, next_action…). */
    public function create(float $amount, string $mobile, string $reference, string $description): array
    {
        return $this->call('POST', '/v1/payments', [
            'amount' => round($amount, 2),
            'mobile' => $mobile,
            'external_reference' => $reference,
            'description' => Str::limit($description, 120, ''),
            'currency' => 'ILS',
        ], ['Idempotency-Key' => $reference]);
    }

    public function confirm(string $paymentReference, string $otp): array
    {
        return $this->call('POST', '/v1/payments/'.rawurlencode($paymentReference).'/confirm', ['otp' => $otp]);
    }

    public function cancel(string $paymentReference): array
    {
        return $this->call('POST', '/v1/payments/'.rawurlencode($paymentReference).'/cancel', null);
    }

    /** Credential check (no payment): is the payment API on for this account, its auth mode and limits. */
    public function client(): array
    {
        return $this->call('GET', '/v1/client', null);
    }

    public function status(string $paymentReference): array
    {
        return $this->call('GET', '/v1/payments/'.rawurlencode($paymentReference), null);
    }

    /** One signed call. Gateway errors come back as ['error' => code, 'message' => …, 'http' => status] instead of throwing. */
    private function call(string $method, string $path, ?array $payload, array $headers = []): array
    {
        if (! self::configured()) {
            throw new RuntimeException('Jawwal Pay is not configured');
        }
        $body = $payload === null ? '' : json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $timestamp = (string) time();
        $signature = self::sign($method, $path, $timestamp, $body, (string) config('services.jawwal.key'));

        $request = Http::baseUrl(rtrim((string) config('services.jawwal.url'), '/'))
            ->withBasicAuth((string) config('services.jawwal.user'), (string) config('services.jawwal.password'))
            ->withHeaders($headers + ['X-Timestamp' => $timestamp, 'X-Signature' => $signature, 'X-Request-Id' => (string) Str::uuid(), 'Accept' => 'application/json'])
            ->withOptions(['verify' => config('services.jawwal.ca_bundle') ?: true])
            ->timeout(30);

        $response = $method === 'GET'
            ? $request->get($path)
            : $request->withBody($body === '' ? '' : $body, 'application/json')->send($method, $path);

        $data = $response->json() ?? [];
        // what the gateway said (never the credentials) — to see real outcomes such as "insufficient balance"
        \Illuminate\Support\Facades\Log::info('jawwal '.$method.' '.$path, ['http' => $response->status()] + array_intersect_key($data, array_flip(
            ['status', 'outcome', 'next_action', 'remaining_otp_attempts', 'otp_rejections_count', 'error', 'message', 'provider_message', 'payment_reference'])));
        if ($response->failed()) {
            return ['error' => $data['error'] ?? 'http_'.$response->status(), 'message' => $data['message'] ?? null, 'http' => $response->status()] + $data;
        }

        return $data;
    }

    /**
     * What a reply means for the student: paid | wrong_otp | balance | rejected | cancelled | unreachable.
     * Insufficient balance is recognised from the provider's message (Arabic or English).
     */
    public static function reason(array $res): string
    {
        if (($res['status'] ?? null) === 'paid') {
            return 'paid';
        }
        $text = mb_strtolower(implode(' ', array_filter([$res['provider_message'] ?? null, $res['message'] ?? null, $res['error'] ?? null])));
        if ($text !== '' && preg_match('/balance|insufficient|funds|رصيد|كافي|كافٍ/u', $text)) {
            return 'balance';
        }
        if (($res['error'] ?? '') === 'unreachable' || in_array((int) ($res['http'] ?? 0), [0, 500, 502, 503, 504], true) && isset($res['error'])) {
            return 'unreachable';
        }
        $status = $res['status'] ?? null;
        $outcome = strtoupper((string) ($res['outcome'] ?? ''));
        if ($status === 'cancelled' || $outcome === 'CANCELLED') {
            return 'cancelled';
        }
        if (in_array($outcome, ['REJECTED', 'FAILED'], true) || $status === 'failed' || isset($res['error'])) {
            return 'rejected';
        }

        return 'wrong_otp'; // otp_rejected with tries left
    }
}
