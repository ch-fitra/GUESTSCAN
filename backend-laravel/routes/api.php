<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AdminUserController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// PUBLIC ROUTES
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/events/qr/{qrCode}', [\App\Http\Controllers\Api\EventController::class, 'getByQr']);

// AUTH PROTECTED ROUTES
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // USER ROUTES
    Route::prefix('user')->group(function () {
        Route::get('/dashboard', [AttendanceController::class, 'userDashboard']);
        Route::get('/my-attendance', [AttendanceController::class, 'myAttendance']);
        Route::get('/profile', [AuthController::class, 'me']);
        Route::post('/events/{eventId}/checkin', [AttendanceController::class, 'checkin']);
    });

    // ADMIN ROUTES
    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/dashboard', [AttendanceController::class, 'summary']);
        Route::get('/attendance-logs', [AttendanceController::class, 'index']);
        
        // Events
        Route::get('/events', [\App\Http\Controllers\Api\EventController::class, 'index']);
        Route::post('/events', [\App\Http\Controllers\Api\EventController::class, 'store']);
        Route::get('/events/{id}', [\App\Http\Controllers\Api\EventController::class, 'show']);
        Route::delete('/events/{id}', [\App\Http\Controllers\Api\EventController::class, 'destroy']);
        Route::get('/events/{id}/export', [\App\Http\Controllers\Api\EventController::class, 'export']);
        
        // User Management
        Route::apiResource('users', AdminUserController::class);
    });
});
