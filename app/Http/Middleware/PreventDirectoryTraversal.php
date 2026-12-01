<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Rejects HTTP requests containing raw or URL-encoded directory traversal sequences
 * (../, ..\, %2e%2e, %252e, %5c, null bytes) in the request URI or route parameters.
 */
class PreventDirectoryTraversal
{
    public function handle(Request $request, Closure $next): Response
    {
        $rawUri = $request->getRequestUri();

        if ($this->containsTraversal($rawUri)) {
            abort(400, 'Invalid request path.');
        }

        // Inspect path segments from the normalized path as well
        if ($this->containsTraversal($request->path())) {
            abort(400, 'Invalid request path.');
        }

        return $next($request);
    }

    protected function containsTraversal(string $input): bool
    {
        if ($input === '') {
            return false;
        }

        // Only inspect the path portion (before any query string)
        $pathPart = explode('?', $input, 2)[0];

        $decoded = $pathPart;
        for ($i = 0; $i < 3; $i++) {
            if (
                str_contains($decoded, "\0")
                || str_contains($decoded, '\\')
                || preg_match('#(^|/)\.\.(/|$)#', $decoded)
                || str_contains($decoded, '..')
            ) {
                return true;
            }

            $next = rawurldecode($decoded);
            if ($next === $decoded) {
                break;
            }
            $decoded = $next;
        }

        return false;
    }
}
