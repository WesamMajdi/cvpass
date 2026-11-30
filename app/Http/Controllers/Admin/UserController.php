<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use App\Services\BillingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $role = $request->string('role')->toString();
        $status = $request->string('status')->toString();

        $users = User::query()
            ->withCount(['cvs', 'orders'])
            ->withSum(['orders as spent' => fn ($q) => $q->where('status', 'paid')], 'amount')
            ->when($search !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")))
            ->when(in_array($role, [User::ROLE_ADMIN, User::ROLE_MARKETER, User::ROLE_USER], true), fn ($q) => $q->where('role', $role))
            ->when($status === 'blocked', fn ($q) => $q->where('is_active', false))
            ->when($status === 'active', fn ($q) => $q->where('is_active', true))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => ['search' => $search, 'role' => $role, 'status' => $status],
            'totals' => [
                'all' => User::count(),
                'admins' => User::where('role', User::ROLE_ADMIN)->count(),
                'blocked' => User::where('is_active', false)->count(),
            ],
        ]);
    }

    public function show(User $user): Response
    {
        $user->loadCount('cvs');

        return Inertia::render('admin/users/show', [
            'user' => $user,
            'quota' => $user->quota(),
            'subscriptions' => $user->subscriptions()->latest()->get(),
            'orders' => $user->orders()->latest()->take(20)->get(),
            'cvs' => $user->cvs()->with('personalInfo:id,cv_id,full_name,job_title')->latest('updated_at')->take(20)->get(['id', 'user_id', 'title', 'template', 'is_published', 'updated_at']),
            'plans' => Plan::orderBy('sort_order')->get(['id', 'name', 'name_ar', 'price', 'cv_limit', 'duration_days']),
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'role' => ['sometimes', Rule::in([User::ROLE_ADMIN, User::ROLE_MARKETER, User::ROLE_USER])],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        // An admin cannot lock themselves out.
        if ($user->is($request->user())) {
            unset($validated['role'], $validated['is_active']);
        }

        $user->forceFill($validated)->save();

        return back()->with('success', __('User updated.'));
    }

    public function grant(Request $request, User $user, BillingService $billing): RedirectResponse
    {
        $validated = $request->validate([
            'plan_id' => ['nullable', 'exists:plans,id'],
            'credits' => ['nullable', 'integer', 'min:1', 'max:1000'],
        ]);

        if (! empty($validated['plan_id'])) {
            $billing->grant($user, Plan::findOrFail($validated['plan_id']));
        } elseif (! empty($validated['credits'])) {
            $user->subscriptions()->create([
                'name' => 'Admin credit',
                'source' => 'gift',
                'cv_limit' => $validated['credits'],
                'starts_at' => now(),
            ]);
        } else {
            return back()->with('error', __('Choose a plan or a number of CVs to grant.'));
        }

        return back()->with('success', __('Access granted to the user.'));
    }

    public function cancelSubscription(Subscription $subscription): RedirectResponse
    {
        $subscription->update(['status' => 'cancelled']);

        return back()->with('success', __('Subscription cancelled.'));
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_if($user->is($request->user()), 422, 'You cannot delete your own account here.');

        $user->delete();

        return redirect()->route('admin.users.index')->with('success', __('User deleted.'));
    }
}
