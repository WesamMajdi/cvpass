<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/settings', [
            'settings' => Setting::values(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'site_name' => ['required', 'string', 'max:60'],
            'support_email' => ['nullable', 'email', 'max:120'],
            'whatsapp' => ['nullable', 'string', 'max:30'],
            'signup_bonus_cvs' => ['required', 'integer', 'min:0', 'max:50'],
            'announcement' => ['nullable', 'string', 'max:200'],
            'announcement_ar' => ['nullable', 'string', 'max:200'],
            'payment_methods' => ['required', 'array', 'min:1'],
            'payment_methods.*.key' => ['required', 'string', 'max:40', 'regex:/^[a-z0-9_]+$/'],
            'payment_methods.*.name' => ['required', 'string', 'max:60'],
            'payment_methods.*.name_ar' => ['required', 'string', 'max:60'],
            'payment_methods.*.enabled' => ['boolean'],
            'payment_methods.*.account' => ['nullable', 'string', 'max:200'],
            'payment_methods.*.account_name' => ['nullable', 'string', 'max:120'],
            'payment_methods.*.instructions' => ['nullable', 'string', 'max:500'],
            'payment_methods.*.instructions_ar' => ['nullable', 'string', 'max:500'],
        ]);

        $validated['payment_methods'] = array_map(fn (array $m) => [
            'key' => $m['key'],
            'name' => $m['name'],
            'name_ar' => $m['name_ar'],
            'enabled' => (bool) ($m['enabled'] ?? false),
            'account' => $m['account'] ?? '',
            'account_name' => $m['account_name'] ?? '',
            'instructions' => $m['instructions'] ?? '',
            'instructions_ar' => $m['instructions_ar'] ?? '',
        ], $validated['payment_methods']);

        Setting::put($validated);

        return back()->with('success', __('Settings saved.'));
    }
}
