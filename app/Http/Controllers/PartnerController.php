<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Partner (marketer) dashboard: the month's sales and her share, and the customers who got stuck
 * somewhere (payment waiting or refused, unpaid order, signed up without a plan) so she can follow up.
 * Read only: approving payments stays in the admin panel.
 */
class PartnerController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $month = $this->month($request->string('month')->toString());
        $start = $month->copy()->startOfMonth();
        $end = $month->copy()->endOfMonth();
        $share = (float) Setting::get('partner_share_percent', 50);

        $paid = fn () => Order::where('status', Order::PAID);
        $monthOrders = $paid()->whereBetween('paid_at', [$start, $end]);
        $revenue = (float) (clone $monthOrders)->sum('amount');

        $byPlan = (clone $monthOrders)->selectRaw('plan_name, COUNT(*) as orders, SUM(amount) as revenue')
            ->groupBy('plan_name')->orderByDesc('revenue')->get()
            ->map(fn ($r) => ['plan' => $r->plan_name, 'orders' => (int) $r->orders, 'revenue' => round((float) $r->revenue, 2)]);

        $byMethod = (clone $monthOrders)->selectRaw('payment_method, COUNT(*) as orders, SUM(amount) as revenue')
            ->groupBy('payment_method')->orderByDesc('revenue')->get()
            ->map(fn ($r) => ['method' => $r->payment_method ?: 'other', 'orders' => (int) $r->orders, 'revenue' => round((float) $r->revenue, 2)]);

        // The last six months, newest first, for the monthly settlement.
        $history = collect(range(0, 5))->map(function (int $i) use ($paid, $share) {
            $m = now()->startOfMonth()->subMonthsNoOverflow($i);
            $total = (float) $paid()->whereBetween('paid_at', [$m->copy()->startOfMonth(), $m->copy()->endOfMonth()])->sum('amount');

            return [
                'month' => $m->format('Y-m'),
                'orders' => $paid()->whereBetween('paid_at', [$m->copy()->startOfMonth(), $m->copy()->endOfMonth()])->count(),
                'revenue' => round($total, 2),
                'share' => round($total * $share / 100, 2),
            ];
        });

        return Inertia::render('partner/dashboard', [
            'month' => $month->format('Y-m'),
            'sharePercent' => $share,
            'stats' => [
                'revenue' => round($revenue, 2),
                'share' => round($revenue * $share / 100, 2),
                'orders' => (clone $monthOrders)->count(),
                'new_users' => User::whereBetween('created_at', [$start, $end])->count(),
                'waiting' => Payment::where('status', Payment::PENDING)->count(),
            ],
            'byPlan' => $byPlan,
            'byMethod' => $byMethod,
            'history' => $history,
            'issues' => $this->issues(),
        ]);
    }

    private function month(string $value): Carbon
    {
        try {
            $m = preg_match('/^\d{4}-\d{2}$/', $value) ? Carbon::createFromFormat('Y-m-d', $value.'-01') : now();
        } catch (\Throwable) {
            $m = now();
        }

        return $m->isFuture() ? now()->startOfMonth() : $m->startOfMonth();
    }

    /** Customers who need a follow-up, most urgent first. */
    private function issues(): Collection
    {
        $row = fn (string $type, ?User $user, ?string $phone, Carbon $at, array $extra = []) => [
            'type' => $type,
            'user' => $user ? ['id' => $user->id, 'name' => $user->name, 'email' => $user->email] : null,
            'phone' => $phone ?: $user?->phone,
            'at' => $at->toIso8601String(),
        ] + $extra;

        // Transfer sent, waiting for an admin to check it.
        $waiting = Payment::with(['user', 'order'])->where('status', Payment::PENDING)->oldest()->take(50)->get()
            ->map(fn (Payment $p) => $row('payment_waiting', $p->user, $p->payer_phone, $p->created_at, [
                'order' => $p->order?->number, 'plan' => $p->order?->plan_name, 'amount' => $p->amount, 'method' => $p->method,
                'late' => $p->created_at->lt(now()->subDay()),
            ]));

        // Payment refused (by an admin, or by Jawwal Pay: wrong code, balance…) and the order is still unpaid.
        $refused = Payment::with(['user', 'order'])->where('status', Payment::REJECTED)
            ->where('created_at', '>=', now()->subDays(30))
            ->whereHas('order', fn ($q) => $q->whereIn('status', [Order::PENDING, Order::REJECTED]))
            ->where(fn ($q) => $q->whereNull('admin_note')->orWhere('admin_note', 'not like', '%replaced by a new attempt%'))
            ->latest()->get()->unique('order_id')->take(50)
            ->map(fn (Payment $p) => $row('payment_refused', $p->user, $p->payer_phone, $p->created_at, [
                'order' => $p->order?->number, 'plan' => $p->order?->plan_name, 'amount' => $p->amount, 'method' => $p->method,
                'reason' => $p->admin_note,
            ]))->values();

        // Picked a plan but never paid (older than an hour, last 30 days).
        $unpaid = Order::with('user')->where('status', Order::PENDING)
            ->whereBetween('created_at', [now()->subDays(30), now()->subHour()])
            ->whereDoesntHave('payments')
            ->latest()->take(50)->get()
            ->map(fn (Order $o) => $row('order_unpaid', $o->user, null, $o->created_at, [
                'order' => $o->number, 'plan' => $o->plan_name, 'amount' => $o->amount,
            ]));

        // Signed up in the last 14 days but has no plan and no order yet.
        $noPlan = User::where('role', User::ROLE_USER)
            ->where('created_at', '>=', now()->subDays(14))
            ->whereDoesntHave('subscriptions')->whereDoesntHave('orders')
            ->latest()->take(50)->get()
            ->map(fn (User $u) => $row('no_plan', $u, null, $u->created_at));

        return $waiting->concat($refused)->concat($unpaid)->concat($noPlan)->values();
    }
}
