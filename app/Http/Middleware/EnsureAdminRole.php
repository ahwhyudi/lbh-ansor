<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || $user->status !== 'Aktif') {
            return response()->json([
                'message' => 'Akses ditolak. Akun tidak aktif atau belum terautentikasi.',
            ], 401);
        }

        if ($roles !== [] && ! $user->hasAnyRole($roles)) {
            return response()->json([
                'message' => 'Anda tidak memiliki hak akses untuk modul ini.',
            ], 403);
        }

        return $next($request);
    }
}
