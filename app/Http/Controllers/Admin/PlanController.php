<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PlanController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/plans/index', [
            'plans' => Plan::withCount([
                'orders as paid_orders' => fn ($q) => $q->where('status', 'paid'),
                'subscriptions as active_subscriptions' => fn ($q) => $q->usable(),
            ])->withSum(['orders as revenue' => fn ($q) => $q->where('status', 'paid')], 'amount')
                ->orderBy('sort_order')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $data['slug'] = Str::slug($data['name']).'-'.Str::lower(Str::random(4));

        Plan::create($data);

        return back()->with('success', __('Plan created.'));
    }

    public function update(Request $request, Plan $plan): RedirectResponse
    {
        $plan->update($this->validated($request));

        return back()->with('success', __('Plan updated.'));
    }

    public function destroy(Plan $plan): RedirectResponse
    {
        // Plans with sales history are archived instead of removed.
        if ($plan->orders()->exists()) {
            $plan->update(['is_active' => false]);

            return back()->with('success', __('Plan has orders, so it was hidden instead of deleted.'));
        }

        $plan->delete();

        return back()->with('success', __('Plan deleted.'));
    }

    /** @return array<string, mixed> */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'name_ar' => ['required', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:255'],
            'description_ar' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'numeric', 'min:0', 'max:100000'],
            'currency' => ['required', Rule::in(['ILS', 'USD', 'JOD'])],
            'cv_limit' => ['nullable', 'integer', 'min:1', 'max:100000'],
            'duration_days' => ['nullable', 'integer', 'min:1', 'max:3650'],
            'features' => ['array'],
            'features.*' => ['string', 'max:160'],
            'features_ar' => ['array'],
            'features_ar.*' => ['string', 'max:160'],
            'is_popular' => ['boolean'],
            'is_active' => ['boolean'],
            'sort_order' => ['integer', 'min:0', 'max:1000'],
        ]);

        $data['features'] = array_values(array_filter($data['features'] ?? [], 'strlen'));
        $data['features_ar'] = array_values(array_filter($data['features_ar'] ?? [], 'strlen'));

        return $data;
    }
}
