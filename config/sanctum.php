<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Stateful Domains (Disabled — Stateless Bearer Token API)
    |--------------------------------------------------------------------------
    |
    | Aplikasi ini menggunakan autentikasi Personal Access Token (Bearer token)
    | melalui header Authorization, bukan cookie sesi SPA. Mengosongkan daftar
    | ini mencegah middleware CSRF Sanctum aktif pada request /api/v1/*.
    |
    */
    'stateful' => [],

    'guard' => ['web'],

    'expiration' => env('SANCTUM_EXPIRATION', 480),

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),

    'middleware' => [
        'authenticate_session' => Laravel\Sanctum\Http\Middleware\AuthenticateSession::class,
        'encrypt_cookies' => Illuminate\Cookie\Middleware\EncryptCookies::class,
        'validate_csrf_token' => Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
    ],
];
