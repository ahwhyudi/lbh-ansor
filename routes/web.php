<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

// Serve uploaded CMS images directly from the public disk when `php artisan storage:link`
// has not been created or symlink traversal is unavailable (e.g. Windows/Laragon/XAMPP).
Route::get('/storage/uploads/{folder}/{filename}', function (string $folder, string $filename) {
    if (str_contains($filename, '..')) {
        abort(404);
    }

    $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
    if (! in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) {
        abort(404);
    }

    $relativePath = "uploads/{$folder}/{$filename}";
    $disk = Storage::disk('public');
    if (! $disk->exists($relativePath)) {
        abort(404);
    }

    $fullPath = $disk->path($relativePath);
    if (! is_file($fullPath)) {
        abort(404);
    }

    return response()->file($fullPath, [
        'X-Content-Type-Options' => 'nosniff',
        'Cache-Control' => 'public, max-age=604800',
    ]);
})
    ->whereIn('folder', ['media', 'articles', 'activities', 'team'])
    ->where('filename', '[a-zA-Z0-9._-]+');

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
