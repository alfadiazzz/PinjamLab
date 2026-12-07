<?php

use App\Http\Controllers\Admin\HariIniController;
use App\Http\Controllers\Admin\JadwalRutinController;
use App\Http\Controllers\Admin\KalenderController;
use App\Http\Controllers\Admin\LabController;
use App\Http\Controllers\Admin\MahasiswaController;
use App\Http\Controllers\Admin\PembatalanController;
use App\Http\Controllers\Admin\PengajuanController as AdminPengajuanController;
use App\Http\Controllers\Admin\PengaturanController;
use App\Http\Controllers\Admin\SesiController;
use App\Http\Controllers\BerandaController;
use App\Http\Controllers\GantiPasswordController;
use App\Http\Controllers\Mahasiswa\JadwalController;
use App\Http\Controllers\Mahasiswa\PengajuanController;
use App\Http\Controllers\NotifikasiController;
use App\Models\HariLibur;
use App\Models\Lab;
use App\Models\Sesi;
use App\Services\Pengaturan;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function (Pengaturan $pengaturan) {
    $sesi = Sesi::orderBy('urutan')->get(['jam_mulai', 'jam_selesai']);

    return Inertia::render('welcome', [
        'aturan' => $pengaturan->semua(),
        'labs' => Lab::where('aktif', true)
            ->orderBy('nama')
            ->get(['id', 'nama', 'kapasitas', 'hari_operasional']),
        'sesiInfo' => [
            'jumlah' => $sesi->count(),
            'jamMulai' => $sesi->first()?->jam_mulai,
            'jamSelesai' => $sesi->last()?->jam_selesai,
        ],
        'hariLibur' => HariLibur::whereDate('tanggal', '>=', today()->subDays(7))
            ->orderBy('tanggal')
            ->toBase()
            ->pluck('tanggal')
            ->all(),
    ]);
})->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', BerandaController::class)->name('dashboard');
    Route::get('notifikasi', [NotifikasiController::class, 'index'])->name('notifikasi.index');
    Route::post('notifikasi/baca-semua', [NotifikasiController::class, 'bacaSemua'])->name('notifikasi.baca-semua');
    Route::post('notifikasi/{id}/baca', [NotifikasiController::class, 'baca'])->name('notifikasi.baca');
});

Route::middleware('auth')->group(function () {
    Route::get('ganti-password', [GantiPasswordController::class, 'edit'])->name('password.wajib');
    Route::put('ganti-password', [GantiPasswordController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('password.wajib.update');
});

Route::middleware(['auth', 'mahasiswa'])->group(function () {
    Route::get('jadwal', JadwalController::class)->name('jadwal');
    Route::get('pengajuan/buat', [PengajuanController::class, 'create'])->name('pengajuan.create');
    Route::post('pengajuan', [PengajuanController::class, 'store'])->middleware('throttle:10,1')->name('pengajuan.store');
    Route::get('pengajuan', [PengajuanController::class, 'index'])->name('pengajuan.index');
    Route::get('pengajuan/{peminjaman}', [PengajuanController::class, 'show'])->whereNumber('peminjaman')->name('pengajuan.show');
    Route::post('pengajuan/{peminjaman}/batal', [PengajuanController::class, 'batal'])->name('pengajuan.batal');
    Route::post('pengajuan/{peminjaman}/ajukan-pembatalan', [PengajuanController::class, 'ajukanPembatalan'])->name('pengajuan.ajukan-pembatalan');
});

Route::get('pengajuan/{peminjaman}/surat', [PengajuanController::class, 'surat'])->middleware('auth')->name('pengajuan.surat');

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('pengajuan', [AdminPengajuanController::class, 'index'])->name('pengajuan.index');
    Route::get('pengajuan/{peminjaman}', [AdminPengajuanController::class, 'show'])->name('pengajuan.show');
    Route::post('pengajuan/{peminjaman}/tinjau', [AdminPengajuanController::class, 'tinjau'])->name('pengajuan.tinjau');
    Route::post('pengajuan/{peminjaman}/setujui', [AdminPengajuanController::class, 'setujui'])->name('pengajuan.setujui');
    Route::post('pengajuan/{peminjaman}/tolak', [AdminPengajuanController::class, 'tolak'])->name('pengajuan.tolak');
    Route::post('pengajuan/{peminjaman}/batalkan', [AdminPengajuanController::class, 'batalkan'])->name('pengajuan.batalkan');

    Route::get('hari-ini', [HariIniController::class, 'index'])->name('hari-ini');
    Route::post('hari-ini/{peminjaman}/selesai', [HariIniController::class, 'selesai'])->name('hari-ini.selesai');
    Route::post('hari-ini/{peminjaman}/tidak-hadir', [HariIniController::class, 'tidakHadir'])->name('hari-ini.tidak-hadir');

    Route::get('pembatalan', [PembatalanController::class, 'index'])->name('pembatalan.index');
    Route::post('pembatalan/{peminjaman}/konfirmasi', [PembatalanController::class, 'konfirmasi'])->name('pembatalan.konfirmasi');

    Route::get('pengaturan', [PengaturanController::class, 'edit'])->name('pengaturan.edit');
    Route::put('pengaturan', [PengaturanController::class, 'update'])->name('pengaturan.update');

    Route::get('mahasiswa', [MahasiswaController::class, 'index'])->name('mahasiswa.index');
    Route::post('mahasiswa/impor', [MahasiswaController::class, 'impor'])->name('mahasiswa.impor');
    Route::get('mahasiswa/password-awal/{token}', [MahasiswaController::class, 'passwordAwal'])->name('mahasiswa.password-awal');
    Route::patch('mahasiswa/{user}/status', [MahasiswaController::class, 'status'])->name('mahasiswa.status');
    Route::post('mahasiswa/{user}/cabut-blokir', [MahasiswaController::class, 'cabutBlokir'])->name('mahasiswa.cabut-blokir');
    Route::post('mahasiswa/{user}/reset-password', [MahasiswaController::class, 'resetPassword'])->name('mahasiswa.reset-password');

    Route::resource('lab', LabController::class)->only(['index', 'store', 'update']);
    Route::resource('sesi', SesiController::class)->only(['index', 'update'])->parameters(['sesi' => 'sesi']);

    Route::resource('jadwal-rutin', JadwalRutinController::class)->only(['index', 'store', 'destroy'])->parameters(['jadwal-rutin' => 'jadwalRutin']);
    Route::get('kalender', [KalenderController::class, 'index'])->name('kalender.index');
    Route::post('kalender/penutupan', [KalenderController::class, 'storePenutupan'])->name('penutupan.store');
    Route::delete('kalender/penutupan/{penutupan}', [KalenderController::class, 'destroyPenutupan'])->name('penutupan.destroy');
    Route::post('kalender/libur', [KalenderController::class, 'storeLibur'])->name('libur.store');
    Route::delete('kalender/libur/{libur}', [KalenderController::class, 'destroyLibur'])->name('libur.destroy');
});

require __DIR__.'/settings.php';
