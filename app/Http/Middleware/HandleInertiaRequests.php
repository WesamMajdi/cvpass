<?php

namespace App\Http\Middleware;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => Setting::get('site_name', config('app.name')),
            'auth' => [
                'user' => $user,
                'isAdmin' => (bool) $user?->isAdmin(),
                'isPartner' => (bool) $user?->canSeePartnerDashboard(),
                'quota' => fn () => $user?->quota(),
            ],
            // Sidebar counters for the admin panel.
            'adminBadges' => fn () => $user?->isAdmin() ? [
                'orders' => Order::where('status', Order::REVIEW)->count(),
                'payments' => Payment::where('status', Payment::PENDING)->count(),
            ] : null,
            'site' => fn () => [
                'name' => Setting::get('site_name'),
                'whatsapp' => Setting::get('whatsapp'),
                'support_email' => Setting::get('support_email'),
                'announcement' => Setting::get('announcement'),
                'announcement_ar' => Setting::get('announcement_ar'),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
                'status' => fn () => $request->session()->get('status'),
            ],
        ];
    }
}
