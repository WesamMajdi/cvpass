<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Setting;
use App\Services\BillingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->string('status')->toString();
        $search = trim($request->string('search')->toString());

        $payments = Payment::with(['user:id,name,email,avatar', 'order:id,number,plan_name,status', 'reviewer:id,name'])
            ->when(in_array($status, [Payment::PENDING, Payment::APPROVED, Payment::REJECTED], true), fn ($q) => $q->where('status', $status))
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('reference', 'like', "%{$search}%")
                ->orWhere('payer_name', 'like', "%{$search}%")
                ->orWhere('payer_phone', 'like', "%{$search}%")
                ->orWhereHas('order', fn ($o) => $o->where('number', 'like', "%{$search}%"))
                ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"))))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/payments/index', [
            'payments' => $payments,
            'counts' => Payment::selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status'),
            'totals' => [
                'approved' => (float) Payment::where('status', Payment::APPROVED)->sum('amount'),
                'pending' => (float) Payment::where('status', Payment::PENDING)->sum('amount'),
            ],
            'methods' => Setting::get('payment_methods', []),
            'filters' => ['status' => $status, 'search' => $search],
        ]);
    }

    public function approve(Request $request, Payment $payment, BillingService $billing): RedirectResponse
    {
        abort_unless($payment->status === Payment::PENDING, 422);

        $billing->approvePayment($payment, $request->user(), $request->string('admin_note')->toString() ?: null);

        return back()->with('success', __('Payment approved and plan activated.'));
    }

    public function reject(Request $request, Payment $payment, BillingService $billing): RedirectResponse
    {
        abort_unless($payment->status === Payment::PENDING, 422);

        $validated = $request->validate(['admin_note' => ['required', 'string', 'max:1000']]);

        $billing->rejectPayment($payment, $request->user(), $validated['admin_note']);

        return back()->with('success', __('Payment rejected. The customer can submit it again.'));
    }
}
