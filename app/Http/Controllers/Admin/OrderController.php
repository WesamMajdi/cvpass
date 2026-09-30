<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Setting;
use App\Services\BillingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = trim($request->string('search')->toString());

        $orders = Order::with('user:id,name,email,avatar')
            ->withCount('payments')
            ->when(in_array($status, Order::STATUSES, true), fn ($q) => $q->where('status', $status))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('number', 'like', "%{$search}%")
                ->orWhere('plan_name', 'like', "%{$search}%")
                ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"))))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $counts = Order::selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('admin/orders/index', [
            'orders' => $orders,
            'counts' => $counts,
            'filters' => ['status' => $status, 'search' => $search],
        ]);
    }

    public function show(Order $order): Response
    {
        return Inertia::render('admin/orders/show', [
            'order' => $order->load(['user', 'plan', 'payments.reviewer:id,name', 'subscription']),
            'methods' => Setting::get('payment_methods', []),
        ]);
    }

    public function markPaid(Request $request, Order $order, BillingService $billing): RedirectResponse
    {
        abort_if($order->status === Order::PAID, 422);

        $billing->markOrderPaid($order, $order->payment_method ?? 'manual');

        return back()->with('success', __('Order marked as paid and plan activated.'));
    }

    public function cancel(Order $order): RedirectResponse
    {
        abort_if($order->status === Order::PAID, 422);

        $order->update(['status' => Order::CANCELLED]);

        return back()->with('success', __('Order cancelled.'));
    }

    public function update(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate(['admin_note' => ['nullable', 'string', 'max:2000']]);

        $order->update($validated);

        return back()->with('success', __('Note saved.'));
    }

    public function destroy(Order $order): RedirectResponse
    {
        $order->delete();

        return redirect()->route('admin.orders.index')->with('success', __('Order deleted.'));
    }
}
