<?php

use App\Http\Controllers\Admin\LabController;
use App\Http\Controllers\Admin\MahasiswaController;
use App\Http\Controllers\Admin\PengaturanController;
use App\Http\Controllers\Admin\SesiController;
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

    Route::get('mahasiswa', [MahasiswaController::class, 'index'])->name('mahasiswa.index');
    Route::post('mahasiswa/impor', [MahasiswaController::class, 'impor'])->name('mahasiswa.impor');
    Route::get('mahasiswa/password-awal/{token}', [MahasiswaController::class, 'passwordAwal'])->name('mahasiswa.password-awal');
    Route::patch('mahasiswa/{user}/status', [MahasiswaController::class, 'status'])->name('mahasiswa.status');
    Route::post('mahasiswa/{user}/reset-password', [MahasiswaController::class, 'resetPassword'])->name('mahasiswa.reset-password');

    Route::resource('lab', LabController::class)->only(['index', 'store', 'update']);
    Route::resource('sesi', SesiController::class)->only(['index', 'update'])->parameters(['sesi' => 'sesi']);
});

require __DIR__.'/settings.php';
