<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** The partner (marketer) dashboard: marketers and admins only. */
class EnsureUserIsPartner
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless($request->user()?->canSeePartnerDashboard(), 403);

        return $next($request);
    }
}
