<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Order → payment → subscription lifecycle. Payments are reviewed manually by an admin
 * (bank transfer / wallet), and an approved payment activates the plan.
 */
class BillingService
{
    public function createOrder(User $user, Plan $plan): Order
    {
        return $user->orders()->create([
            'plan_id' => $plan->id,
            'plan_name' => $plan->name,
            'amount' => $plan->price,
            'currency' => $plan->currency,
            'status' => Order::PENDING,
        ]);
    }

    public function approvePayment(Payment $payment, User $admin, ?string $note = null): void
    {
        DB::transaction(function () use ($payment, $admin, $note) {
            $payment->update([
                'status' => Payment::APPROVED,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'admin_note' => $note,
            ]);

            $this->markOrderPaid($payment->order, $payment->method);
        });
    }

    public function rejectPayment(Payment $payment, User $admin, ?string $note = null): void
    {
        DB::transaction(function () use ($payment, $admin, $note) {
            $payment->update([
                'status' => Payment::REJECTED,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'admin_note' => $note,
            ]);

            $order = $payment->order;
            if ($order->status === Order::REVIEW) {
                // Customer can correct the details and submit again.
                $order->update(['status' => Order::REJECTED, 'admin_note' => $note]);
            }
        });
    }

    /** Marks the order paid and activates its plan (idempotent). */
    public function markOrderPaid(Order $order, ?string $method = null): Subscription
    {
        return DB::transaction(function () use ($order, $method) {
            $order->refresh();

            if ($order->status !== Order::PAID) {
                $order->update([
                    'status' => Order::PAID,
                    'paid_at' => now(),
                    'payment_method' => $method ?? $order->payment_method,
                ]);
            }

            return $order->subscription ?? $this->activate($order->user, $order->plan, $order, 'purchase', $order->plan_name);
        });
    }

    /** Gives a plan to a user without payment (admin gift). */
    public function grant(User $user, Plan $plan): Subscription
    {
        return $this->activate($user, $plan, null, 'gift', $plan->name);
    }

    private function activate(User $user, ?Plan $plan, ?Order $order, string $source, string $name): Subscription
    {
        return $user->subscriptions()->create([
            'plan_id' => $plan?->id,
            'order_id' => $order?->id,
            'name' => $name,
            'source' => $source,
            'cv_limit' => $plan?->cv_limit,
            'is_basic' => (bool) $plan?->is_basic,
            'starts_at' => now(),
            'ends_at' => $plan?->duration_days ? now()->addDays($plan->duration_days) : null,
            'status' => 'active',
        ]);
    }
}
