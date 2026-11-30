<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Services\BillingService;
use App\Support\JawwalPay;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * Paying an order with the Jawwal Pay API: the customer's Jawwal mobile → the gateway texts an OTP →
 * the customer types it here → paid, and the plan is activated right away (no manual review).
 */
class JawwalPayController extends Controller
{
    public function __construct(private BillingService $billing, private JawwalPay $jawwal) {}

    /** Step 1: send the OTP to the customer's mobile. */
    public function start(Request $request, Order $order): RedirectResponse
    {
        abort_unless(JawwalPay::configured(), 404);
        abort_unless($order->user_id === $request->user()->id, 404);

        if (! $order->isPayable()) {
            return back()->with('warning', __('This order is not awaiting payment.'));
        }

        $data = $request->validate(
            ['mobile' => ['required', 'string', 'regex:/^05[0-9]{8}$/']],
            ['mobile.regex' => __('Enter your Jawwal mobile number, e.g. 0599123456.')],
        );

        // Only one open OTP per order: close any earlier one first.
        $order->payments()->where('status', Payment::OTP)->get()->each(fn (Payment $p) => $this->close($p, 'replaced by a new attempt'));

        $payment = $order->payments()->create([
            'user_id' => $order->user_id,
            'amount' => $order->amount,
            'currency' => $order->currency,
            'method' => 'jawwal_pay',
            'reference' => 'pending-'.uniqid(),
            'payer_name' => $request->user()->name,
            'payer_phone' => $data['mobile'],
            'status' => Payment::OTP,
        ]);

        try {
            $res = $this->jawwal->create((float) $order->amount, $data['mobile'], 'CVPASS-'.$payment->id, 'CVPass '.$order->plan_name);
        } catch (\Throwable $e) {
            report($e);
            $res = ['error' => 'unreachable'];
        }

        if (isset($res['error']) || ! isset($res['payment_reference']) || in_array($res['status'] ?? '', ['failed', 'cancelled'], true)) {
            $why = JawwalPay::reason($res);
            $payment->update([
                'status' => Payment::REJECTED,
                'gateway_status' => $res['status'] ?? 'failed',
                'reviewed_at' => now(),
                'admin_note' => 'Jawwal Pay: '.$why.(isset($res['provider_message']) ? ' — '.mb_substr($res['provider_message'], 0, 200) : ''),
            ]);

            return back()->with('error', $this->message($why === 'wrong_otp' ? 'rejected' : $why));
        }

        $payment->update([
            'reference' => $res['payment_reference'],
            'gateway_ref' => $res['payment_reference'],
            'gateway_status' => $res['status'] ?? 'otp_sent',
            'attempts_left' => $res['remaining_otp_attempts'] ?? 3,
        ]);

        return back()->with('success', __('We sent a code to :mobile. Enter it below to finish paying.', ['mobile' => $data['mobile']]));
    }

    /** Step 2: the OTP from the SMS → paid activates the plan. */
    public function confirm(Request $request, Order $order, Payment $payment): RedirectResponse
    {
        $this->authorizeOpen($request, $order, $payment);
        $data = $request->validate(['otp' => ['required', 'string', 'regex:/^[0-9]{3,8}$/']]);

        try {
            $res = $this->jawwal->confirm($payment->gateway_ref, $data['otp']);
        } catch (\Throwable $e) {
            report($e);

            return back()->with('error', $this->message('unreachable'));
        }

        $status = $res['status'] ?? null;
        $payment->update([
            'gateway_status' => $status ?? $payment->gateway_status,
            'attempts_left' => $res['remaining_otp_attempts'] ?? $payment->attempts_left,
        ]);

        if ($status === 'paid') {
            $payment->update([
                'status' => Payment::APPROVED,
                'reference' => $res['provider_transaction_id'] ?? $payment->gateway_ref,
                'reviewed_at' => now(),
                'admin_note' => 'Paid with the Jawwal Pay API',
            ]);
            $this->billing->markOrderPaid($order, 'jawwal_pay');

            return back()->with('success', __('Payment confirmed. Your plan is active!'));
        }

        $why = JawwalPay::reason($res);
        if ($why === 'wrong_otp' && ($res['remaining_otp_attempts'] ?? 1) > 0) {
            return back()->withErrors(['otp' => __('Wrong code. :n tries left.', ['n' => $res['remaining_otp_attempts'] ?? 0])]);
        }

        $this->close($payment, $why.(isset($res['provider_message']) ? ' — '.mb_substr($res['provider_message'], 0, 200) : ''), $status);

        return back()->with('error', $this->message($why === 'wrong_otp' ? 'cancelled' : $why));
    }

    /** Use another number / start again. */
    public function cancel(Request $request, Order $order, Payment $payment): RedirectResponse
    {
        $this->authorizeOpen($request, $order, $payment);
        $this->close($payment, 'cancelled by the customer');

        return back();
    }

    private function authorizeOpen(Request $request, Order $order, Payment $payment): void
    {
        abort_unless(
            $order->user_id === $request->user()->id && $payment->order_id === $order->id
                && $payment->method === 'jawwal_pay' && $payment->status === Payment::OTP,
            404,
        );
    }

    /** Ends an open OTP payment here and, while it is still open there, at the gateway too. */
    private function close(Payment $payment, string $why, ?string $gatewayStatus = null): void
    {
        if ($payment->gateway_ref && in_array($gatewayStatus ?? $payment->gateway_status, ['otp_sent', 'otp_rejected', 'pending', null], true)) {
            try {
                $this->jawwal->cancel($payment->gateway_ref);
            } catch (\Throwable $e) {
                report($e);
            }
        }

        $payment->update(['status' => Payment::REJECTED, 'reviewed_at' => now(), 'admin_note' => 'Jawwal Pay: '.$why]);
    }

    private function message(string $why): string
    {
        return match ($why) {
            'balance' => __('Your Jawwal Pay balance is not enough for this payment. Top it up and try again.'),
            'unreachable' => __('Jawwal Pay is not responding right now. Please try again in a few minutes.'),
            'cancelled' => __('The payment was cancelled. You can start again.'),
            default => __('Jawwal Pay declined the payment. Check the number and try again.'),
        };
    }
}
