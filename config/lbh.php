<?php

return [
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:3000'),

    'api_base_url' => rtrim((string) env('APP_URL', 'http://localhost:8000'), '/').'/api/v1',

    'admin' => [
        'initial_name' => env('ADMIN_INITIAL_NAME', 'Administrator Utama'),
        'initial_email' => env('ADMIN_INITIAL_EMAIL'),
        'initial_password' => env('ADMIN_INITIAL_PASSWORD'),
    ],
];
