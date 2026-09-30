<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Cv;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $monthStart = now()->startOfMonth();
        $prevMonthStart = now()->subMonthNoOverflow()->startOfMonth();
        $paid = fn () => Order::where('status', Order::PAID);

        $revenueMonth = (float) $paid()->where('paid_at', '>=', $monthStart)->sum('amount');
        $revenuePrev = (float) $paid()->whereBetween('paid_at', [$prevMonthStart, $monthStart])->sum('amount');

        // Daily revenue for the last 30 days, zero-filled.
        $from = now()->subDays(29)->startOfDay();
        $daily = $paid()->where('paid_at', '>=', $from)
            ->selectRaw('DATE(paid_at) as day, SUM(amount) as total, COUNT(*) as orders')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        $series = collect(range(0, 29))->map(function (int $i) use ($from, $daily) {
            $day = $from->copy()->addDays($i)->toDateString();

            return [
                'date' => $day,
                'total' => round((float) ($daily[$day]->total ?? 0), 2),
                'orders' => (int) ($daily[$day]->orders ?? 0),
            ];
        });

        $plans = Plan::orderBy('sort_order')->get()->map(fn (Plan $plan) => [
            'id' => $plan->id,
            'name' => $plan->name,
            'name_ar' => $plan->name_ar,
            'orders' => $plan->orders()->where('status', Order::PAID)->count(),
            'revenue' => (float) $plan->orders()->where('status', Order::PAID)->sum('amount'),
        ]);

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'revenue_total' => (float) $paid()->sum('amount'),
                'revenue_month' => $revenueMonth,
                'revenue_change' => $revenuePrev > 0 ? round((($revenueMonth - $revenuePrev) / $revenuePrev) * 100, 1) : null,
                'orders_review' => Order::where('status', Order::REVIEW)->count(),
                'orders_pending' => Order::where('status', Order::PENDING)->count(),
                'orders_paid_month' => $paid()->where('paid_at', '>=', $monthStart)->count(),
                'users_total' => User::count(),
                'users_month' => User::where('created_at', '>=', $monthStart)->count(),
                'cvs_total' => Cv::count(),
                'cvs_month' => Cv::where('created_at', '>=', $monthStart)->count(),
                'active_subscriptions' => Subscription::usable()->count(),
            ],
            'series' => $series,
            'plans' => $plans,
            'pendingPayments' => Payment::with(['user:id,name,email,avatar', 'order:id,number,plan_name'])
                ->where('status', Payment::PENDING)->latest()->take(5)->get(),
            'recentOrders' => Order::with('user:id,name,email,avatar')->latest()->take(6)->get(),
            'recentUsers' => User::latest()->take(6)->get(['id', 'name', 'email', 'avatar', 'created_at']),
            'generatedAt' => Carbon::now()->toIso8601String(),
        ]);
    }
}
