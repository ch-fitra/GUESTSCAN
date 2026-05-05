<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GuestController;
use App\Http\Controllers\Api\ExportController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/guests/register', [GuestController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard', [GuestController::class, 'dashboard']);
    Route::apiResource('guests', GuestController::class);
    Route::get('/master-qr', [GuestController::class, 'getMasterQR']);

    Route::post('/scan', [GuestController::class, 'scan']); // Admin scanning guest
    Route::post('/self-scan', [GuestController::class, 'selfScan']); // Guest scanning admin
    Route::get('/guests/history/{id}', [GuestController::class, 'guestHistory']);
    Route::get('/scans', [GuestController::class, 'scans']);

    Route::get('/export-scans', [ExportController::class, 'export']);
});
