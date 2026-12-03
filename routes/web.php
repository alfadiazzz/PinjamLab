<?php

use App\Http\Controllers\GantiPasswordController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware('auth')->group(function () {
    Route::get('ganti-password', [GantiPasswordController::class, 'edit'])->name('password.wajib');
    Route::put('ganti-password', [GantiPasswordController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('password.wajib.update');
});

require __DIR__.'/settings.php';
