<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            if ($request->expectsJson()) {
                abort(Response::HTTP_UNAUTHORIZED, 'Unauthenticated.');
            }

            return redirect()->guest(route('admin.login'));
        }

        if (! $user->isAdmin()) {
            if ($request->expectsJson()) {
                abort(Response::HTTP_FORBIDDEN, 'Access denied. Administrator privileges required.');
            }

            abort(Response::HTTP_FORBIDDEN, 'Access denied. You are not authorized to view the administration console.');
        }

        return $next($request);
    }
}
