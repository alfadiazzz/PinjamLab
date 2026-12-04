<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatusPeminjaman;
use App\Http\Controllers\Controller;
use App\Models\Peminjaman;
use App\Services\AlurStatus;
use App\Services\Pengaturan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Pembatalan peminjaman yang sudah disetujui, menunggu konfirmasi admin. */
class PembatalanController extends Controller
{
    public function index(Pengaturan $pengaturan): Response
    {
        return Inertia::render('admin/pembatalan', [
            'blokirHari' => $pengaturan->blokirPembatalanHari(),
            'pembatalan' => Peminjaman::with(['pengaju:id,nim,name', 'lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai', 'anggota:id,nim,name'])
                ->where('status', StatusPeminjaman::PembatalanDiajukan)
                ->orderBy('pembatalan_diajukan_pada')
                ->get(),
        ]);
    }

    public function konfirmasi(Request $request, Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $sanksi = $request->validate(['sanksi' => ['required', 'boolean']])['sanksi'];
        $alur->konfirmasiPembatalan($peminjaman, (bool) $sanksi);

        Inertia::flash('toast', ['type' => 'success', 'message' => $sanksi
            ? 'Pembatalan dikonfirmasi. Pengaju dan semua anggota diblokir.'
            : 'Pembatalan dikonfirmasi tanpa sanksi.']);

        return back();
    }
}
