<?php

use App\Http\Controllers\Api\V1\AdminCmsController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ConsultationController;
use App\Http\Controllers\Api\V1\PublicController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Public endpoints
    Route::get('/health', [PublicController::class, 'health']);
    Route::get('/public/bootstrap', [PublicController::class, 'bootstrap']);

    Route::post('/consultations', [ConsultationController::class, 'store'])
        ->middleware('throttle:5,1');

    // Authentication
    Route::get('/auth/status', [AuthController::class, 'status']);
    Route::post('/auth/setup', [AuthController::class, 'setup'])
        ->middleware('throttle:5,1');
    Route::post('/auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:10,1');

    // Protected Admin CMS routes (auth.cookie bridges HttpOnly session cookie to Bearer for Sanctum)
    Route::middleware(['auth.cookie', 'auth:sanctum', 'role'])->group(function (): void {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::prefix('admin')->group(function (): void {
            Route::get('/bootstrap', [AdminCmsController::class, 'bootstrap']);

            // Consultations triage (Super Admin + Petugas Konsultasi)
            Route::middleware('role:Super Admin,Petugas Konsultasi')->group(function (): void {
                Route::get('/consultations', [ConsultationController::class, 'index']);
                Route::patch('/consultations/{id}/status', [ConsultationController::class, 'updateStatus']);
                Route::delete('/consultations/{id}', [ConsultationController::class, 'destroy']);
            });

            // Editorial & Content CMS (Super Admin + Editor Konten)
            Route::middleware('role:Super Admin,Editor Konten')->group(function (): void {
                Route::put('/profile', [AdminCmsController::class, 'updateProfile']);

                Route::post('/services', [AdminCmsController::class, 'upsertService']);
                Route::put('/services/{id}', [AdminCmsController::class, 'upsertService']);
                Route::patch('/services/{id}/toggle', [AdminCmsController::class, 'toggleService']);
                Route::delete('/services/{id}', [AdminCmsController::class, 'deleteService']);

                Route::post('/team', [AdminCmsController::class, 'upsertTeamMember']);
                Route::put('/team/{id}', [AdminCmsController::class, 'upsertTeamMember']);
                Route::delete('/team/{id}', [AdminCmsController::class, 'deleteTeamMember']);

                Route::post('/activities', [AdminCmsController::class, 'upsertActivity']);
                Route::put('/activities/{id}', [AdminCmsController::class, 'upsertActivity']);
                Route::delete('/activities/{id}', [AdminCmsController::class, 'deleteActivity']);

                Route::post('/article-categories', [AdminCmsController::class, 'upsertArticleCategory']);
                Route::put('/article-categories/{id}', [AdminCmsController::class, 'upsertArticleCategory']);
                Route::delete('/article-categories/{id}', [AdminCmsController::class, 'deleteArticleCategory']);

                Route::post('/articles', [AdminCmsController::class, 'upsertArticle']);
                Route::put('/articles/{id}', [AdminCmsController::class, 'upsertArticle']);
                Route::delete('/articles/{id}', [AdminCmsController::class, 'deleteArticle']);

                Route::post('/uploads', [AdminCmsController::class, 'uploadImage']);
                Route::delete('/uploads', [AdminCmsController::class, 'deleteUpload']);

                Route::post('/media', [AdminCmsController::class, 'addMedia']);
                Route::put('/media/{id}', [AdminCmsController::class, 'updateMedia']);
                Route::delete('/media/{id}', [AdminCmsController::class, 'deleteMedia']);

                Route::put('/contact', [AdminCmsController::class, 'updateContact']);
            });

            // System settings & User access management (Super Admin only)
            Route::middleware('role:Super Admin')->group(function (): void {
                Route::put('/settings', [AdminCmsController::class, 'updateSettings']);
                Route::post('/users', [AdminCmsController::class, 'upsertUser']);
                Route::put('/users/{id}', [AdminCmsController::class, 'upsertUser']);
                Route::delete('/users/{id}', [AdminCmsController::class, 'deleteUser']);
            });
        });
    });
});
