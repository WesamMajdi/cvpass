<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirectResponse;

class GoogleAuthController extends Controller
{
    /**
     * Redirect the user to Google's OAuth consent screen.
     */
    public function redirectToGoogle(): SymfonyRedirectResponse|RedirectResponse
    {
        if (! $this->isConfigured()) {
            return redirect()->route('login')->withErrors([
                'google' => 'Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the .env file.',
            ]);
        }

        return $this->driver()->redirect();
    }

    /**
     * Handle the callback from Google after authentication.
     * Creates or updates the user record, logs them in, and redirects to the dashboard.
     */
    public function handleGoogleCallback(Request $request): RedirectResponse
    {
        // The user pressed "Cancel" on Google's consent screen.
        if ($request->filled('error')) {
            return redirect()->route('login')->withErrors(['google' => 'Google sign-in was cancelled.']);
        }

        try {
            $googleUser = $this->driver()->user();
        } catch (\Throwable $e) {
            Log::warning('Google OAuth callback failed', ['message' => $e->getMessage()]);

            return redirect()->route('login')->withErrors(['google' => 'Google authentication failed. Please try again.']);
        }

        if (! $googleUser->getEmail()) {
            return redirect()->route('login')->withErrors(['google' => 'Your Google account did not share an email address.']);
        }

        // Find user by google_id first, then by email (links existing email/password accounts).
        $user = User::where('google_id', $googleUser->getId())->first()
            ?? User::where('email', $googleUser->getEmail())->first();

        if ($user) {
            $user->forceFill([
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'name' => $user->name ?: $googleUser->getName(),
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        } else {
            // Brand-new user: password is null (OAuth-only account).
            $user = User::create([
                'name' => $googleUser->getName() ?: strstr($googleUser->getEmail(), '@', true),
                'email' => $googleUser->getEmail(),
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'password' => null,
            ]);
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        Auth::login($user, remember: true);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }

    /**
     * Build the callback URL from the current host so it works on both
     * localhost:8000 and 127.0.0.1:8000 (the session cookie must match the host).
     */
    private function driver()
    {
        return Socialite::driver('google')->redirectUrl(route('auth.google.callback'));
    }

    private function isConfigured(): bool
    {
        $id = (string) config('services.google.client_id');
        $secret = (string) config('services.google.client_secret');

        return $id !== '' && $secret !== '' && ! str_starts_with($id, 'your-') && ! str_starts_with($secret, 'your-');
    }
}
