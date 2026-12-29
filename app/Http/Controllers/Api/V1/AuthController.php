<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Middleware\AuthenticateFromCookieOrBearer;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Cookie;

class AuthController extends Controller
{
    public function status(Request $request): JsonResponse
    {
        $user = null;
        $cookieToken = $request->cookie(AuthenticateFromCookieOrBearer::SESSION_COOKIE_NAME);
        if (is_string($cookieToken) && trim($cookieToken) !== '') {
            $accessToken = PersonalAccessToken::findToken(trim($cookieToken));
            $notExpired = $accessToken && (! $accessToken->expires_at || $accessToken->expires_at->isFuture());
            $tokenable = $notExpired ? $accessToken->tokenable : null;
            if ($tokenable instanceof User && $tokenable->status === 'Aktif') {
                $user = [
                    'id' => (string) $tokenable->id,
                    'name' => $tokenable->name,
                    'email' => $tokenable->email,
                    'role' => $tokenable->role,
                ];
            }
        }

        return response()->json([
            'configured' => User::exists(),
            'envManaged' => false,
            'user' => $user,
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || $user->status !== 'Aktif') {
            return response()->json([
                'message' => 'Sesi admin tidak valid atau telah berakhir.',
            ], 401);
        }

        return response()->json([
            'user' => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function setup(Request $request): JsonResponse
    {
        if (User::exists()) {
            return response()->json([
                'message' => 'Akun admin sudah dikonfigurasi. Silakan masuk melalui formulir login.',
            ], 409);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'password' => ['required', 'string', 'min:8'],
            'passwordConfirmation' => ['required', 'same:password'],
        ], [
            'passwordConfirmation.same' => 'Konfirmasi kata sandi tidak cocok.',
        ]);

        $user = User::create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'password' => Hash::make($validated['password']),
            'role' => 'Super Admin',
            'status' => 'Aktif',
            'last_login_at' => now(),
        ]);

        $token = $user->createToken('cms-admin-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ], 201)->withCookie($this->makeSessionCookie($request, $token));
    }

    public function login(Request $request): JsonResponse
    {
        $rawIdentifier = trim((string) (
            $request->input('identifier')
            ?? $request->input('username')
            ?? $request->input('email')
            ?? ''
        ));
        $password = (string) $request->input('password', '');

        if ($rawIdentifier === '' || mb_strlen($rawIdentifier) > 150 || $password === '') {
            return response()->json([
                'message' => 'Email/username dan kata sandi wajib diisi.',
            ], 422);
        }

        $needle = mb_strtolower($rawIdentifier);
        $user = User::whereRaw('LOWER(email) = ?', [$needle])->first();

        if (! $user && Schema::hasColumn('users', 'username')) {
            $user = User::whereRaw('LOWER(username) = ?', [$needle])->first();
        }

        if (! $user) {
            $nameMatches = User::whereRaw('LOWER(name) = ?', [$needle])->limit(2)->get();
            if ($nameMatches->count() === 1) {
                $user = $nameMatches->first();
            }
        }

        if (! $user || $user->status !== 'Aktif' || ! Hash::check($password, $user->password)) {
            return response()->json([
                'message' => 'Email/username atau kata sandi tidak valid.',
            ], 401);
        }

        $user->forceFill(['last_login_at' => now()])->save();

        $token = $user->createToken('cms-admin-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ])->withCookie($this->makeSessionCookie($request, $token));
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Sesi admin berhasil diakhiri.',
        ])->withCookie($this->clearSessionCookie($request));
    }

    private function isSecureRequest(Request $request): bool
    {
        $forwardedProto = strtolower(trim(explode(',', (string) $request->header('X-Forwarded-Proto', ''))[0]));
        return $request->isSecure() || $forwardedProto === 'https';
    }

    private function makeSessionCookie(Request $request, string $token): Cookie
    {
        $isSecure = $this->isSecureRequest($request);
        $cookie = Cookie::create(
            AuthenticateFromCookieOrBearer::SESSION_COOKIE_NAME,
            $token,
            now()->addHours(8)->getTimestamp(),
            '/',
            null,
            $isSecure,
            true,
            false,
            $isSecure ? Cookie::SAMESITE_NONE : Cookie::SAMESITE_LAX
        );

        if ($isSecure && method_exists($cookie, 'withPartitioned')) {
            $cookie = $cookie->withPartitioned(true);
        }

        return $cookie;
    }

    private function clearSessionCookie(Request $request): Cookie
    {
        $isSecure = $this->isSecureRequest($request);
        $cookie = Cookie::create(
            AuthenticateFromCookieOrBearer::SESSION_COOKIE_NAME,
            '',
            now()->subHour()->getTimestamp(),
            '/',
            null,
            $isSecure,
            true,
            false,
            $isSecure ? Cookie::SAMESITE_NONE : Cookie::SAMESITE_LAX
        );

        if ($isSecure && method_exists($cookie, 'withPartitioned')) {
            $cookie = $cookie->withPartitioned(true);
        }

        return $cookie;
    }
}
