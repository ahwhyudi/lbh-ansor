<?php

use Illuminate\Support\Facades\Route;

// Serve built React SPA for all non-API routes from the same unified project folder.
// Static assets are served from public/ after running `npm run build:laravel`.
Route::fallback(function () {
    $spaEntry = file_exists(public_path('app.html'))
        ? public_path('app.html')
        : base_path('dist/index.html');

    if (file_exists($spaEntry)) {
        return response()->file($spaEntry, [
            'Content-Type' => 'text/html; charset=UTF-8',
        ]);
    }

    return response()->json([
        'message' => 'Frontend React belum di-build. Jalankan `npm run build:laravel` terlebih dahulu.',
    ], 503);
});
