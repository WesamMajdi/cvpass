<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\Setting;
use App\Services\BillingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Customer side of billing: pricing page, checkout, payment submission and billing history.
 */
class BillingController extends Controller
{
    public function __construct(private BillingService $billing) {}

    public function pricing(): Response
    {
        return Inertia::render('pricing', [
            'plans' => Plan::active()->get(),
        ]);
    }

    /** Billing overview: current plans, CV usage and order history. */
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('billing/index', [
            'subscriptions' => $user->subscriptions()->latest()->get(),
            'orders' => $user->orders()->with('payments')->latest()->get(),
            'plans' => Plan::active()->get(),
        ]);
    }

    /** Starts a new order for a plan and sends the customer to checkout. */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'plan_id' => ['required', Rule::exists('plans', 'id')->where('is_active', true)],
        ]);

        $user = $request->user();
        $plan = Plan::findOrFail($validated['plan_id']);

        // Reuse an unpaid order for the same plan instead of piling up duplicates.
        $order = $user->orders()
            ->where('plan_id', $plan->id)
            ->whereIn('status', [Order::PENDING, Order::REJECTED])
            ->latest()
            ->first() ?? $this->billing->createOrder($user, $plan);

        return redirect()->route('orders.show', $order);
    }

    public function show(Request $request, Order $order): Response
    {
        abort_unless($order->user_id === $request->user()->id, 404);

        $otp = $order->payments()->where('status', Payment::OTP)->where('created_at', '>', now()->subMinutes(15))->latest()->first();

        return Inertia::render('billing/checkout', [
            'order' => $order->load(['plan', 'payments' => fn ($q) => $q->where('status', '!=', Payment::OTP)]),
            'methods' => Setting::enabledPaymentMethods(),
            'jawwalOtp' => $otp ? ['id' => $otp->id, 'mobile' => $otp->payer_phone, 'attempts_left' => $otp->attempts_left] : null,
        ]);
    }

    /** Customer submits proof of a bank/wallet transfer for review. */
    public function pay(Request $request, Order $order): RedirectResponse
    {
        abort_unless($order->user_id === $request->user()->id, 404);

        if (! $order->isPayable()) {
            return back()->with('warning', __('This order is not awaiting payment.'));
        }

        // Jawwal Pay goes through the API (JawwalPayController), not a manual transfer.
        $methods = array_diff(array_column(Setting::enabledPaymentMethods(), 'key'), ['jawwal_pay']);

        $validated = $request->validate([
            'method' => ['required', Rule::in($methods)],
            'reference' => ['required', 'string', 'max:120'],
            'payer_name' => ['required', 'string', 'max:120'],
            'payer_phone' => ['required', 'string', 'max:30'],
            'note' => ['nullable', 'string', 'max:1000'],
            'receipt' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $receiptPath = $request->file('receipt')?->store('receipts/'.$order->user_id, 'local');

        $order->payments()->create([
            'user_id' => $order->user_id,
            'amount' => $order->amount,
            'currency' => $order->currency,
            'method' => $validated['method'],
            'reference' => $validated['reference'],
            'payer_name' => $validated['payer_name'],
            'payer_phone' => $validated['payer_phone'],
            'note' => $validated['note'] ?? null,
            'receipt_path' => $receiptPath,
            'status' => Payment::PENDING,
        ]);

        $order->update(['status' => Order::REVIEW, 'payment_method' => $validated['method']]);

        return back()->with('success', __('Payment submitted! We will activate your plan once it is verified.'));
    }

    public function cancel(Request $request, Order $order): RedirectResponse
    {
        abort_unless($order->user_id === $request->user()->id, 404);

        if ($order->isPayable()) {
            $order->update(['status' => Order::CANCELLED]);
        }

        return redirect()->route('billing.index')->with('success', __('Order cancelled.'));
    }
}
