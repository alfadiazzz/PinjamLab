<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatusPeminjaman;
use App\Http\Controllers\Controller;
use App\Models\Peminjaman;
use App\Services\AlurStatus;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/** Hari-H: admin menandai peminjaman Disetujui sebagai Selesai atau Tidak Hadir. */
class HariIniController extends Controller
{
    public function index(): Response
    {
        $hariIni = today()->toDateString();
        $dasar = fn () => Peminjaman::with(['pengaju:id,nim,name', 'lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai'])
            ->withCount('anggota')
            ->where('status', StatusPeminjaman::Disetujui);

        return Inertia::render('admin/hari-ini', [
            'tanggal' => $hariIni,
            'hariIni' => $dasar()->whereDate('tanggal', $hariIni)->get()->sortBy(fn (Peminjaman $p) => $p->mulaiPada())->values(),
            'belumDitandai' => $dasar()->whereDate('tanggal', '<', $hariIni)->orderBy('tanggal')->get(),
        ]);
    }

    public function selesai(Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $alur->tandaiSelesai($peminjaman);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Ditandai Selesai. Kartu akses sudah kembali.']);

        return back();
    }

    public function tidakHadir(Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $alur->tandaiTidakHadir($peminjaman);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Ditandai Tidak Hadir. Pengaju dan semua anggota diblokir.']);

        return back();
    }
}
