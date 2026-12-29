<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateFromCookieOrBearer
{
    public const SESSION_COOKIE_NAME = 'lbh_cms_session';

    public function handle(Request $request, Closure $next): Response
    {
        // Prefer explicit Authorization: Bearer header (API clients, mobile, CLI).
        if (! $request->headers->has('Authorization')) {
            $cookieToken = $request->cookie(self::SESSION_COOKIE_NAME);
            if (is_string($cookieToken) && trim($cookieToken) !== '') {
                $method = strtoupper($request->method());
                if (in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true) && ! $this->passesCookieOriginCheck($request)) {
                    return response()->json([
                        'message' => 'Permintaan lintas-situs tidak diizinkan.',
                    ], 403);
                }

                $request->headers->set('Authorization', 'Bearer ' . trim($cookieToken));
            }
        }

        return $next($request);
    }

    private function passesCookieOriginCheck(Request $request): bool
    {
        // Custom headers cannot be sent cross-origin without an explicit CORS preflight.
        $requestedWith = trim((string) $request->header('X-Requested-With', ''));
        if ($requestedWith !== '') {
            return true;
        }

        $origin = trim((string) $request->header('Origin', ''));
        if ($origin === '') {
            return false;
        }

        $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
        if ($originHost === '') {
            return false;
        }

        $forwardedHost = trim((string) $request->header('X-Forwarded-Host', ''));
        $rawHost = $forwardedHost !== '' ? explode(',', $forwardedHost)[0] : $request->getHost();
        $expectedHost = strtolower(trim(explode(':', $rawHost)[0]));

        return $expectedHost !== '' && $originHost === $expectedHost;
    }
}
