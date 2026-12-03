<?php

use App\Http\Controllers\Admin\PengaturanController;
use App\Http\Controllers\GantiPasswordController;
use App\Services\Pengaturan;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn (Pengaturan $pengaturan) => Inertia::render('welcome', [
    'aturan' => $pengaturan->semua(),
]))->name('home');

Route::middleware('auth')->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware('auth')->group(function () {
    Route::get('ganti-password', [GantiPasswordController::class, 'edit'])->name('password.wajib');
    Route::put('ganti-password', [GantiPasswordController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('password.wajib.update');
});

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('pengaturan', [PengaturanController::class, 'edit'])->name('pengaturan.edit');
    Route::put('pengaturan', [PengaturanController::class, 'update'])->name('pengaturan.update');
});

require __DIR__.'/settings.php';
