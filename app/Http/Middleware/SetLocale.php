<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/**
 * Applies the interface language chosen in the UI (cvpass_locale cookie: "en" or "ar").
 * Arabic is the default for first-time visitors.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->cookie('cvpass_locale');

        App::setLocale(in_array($locale, ['en', 'ar'], true) ? $locale : 'ar');

        return $next($request);
    }
}
