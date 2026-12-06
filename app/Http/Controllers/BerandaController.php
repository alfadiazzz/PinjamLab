<?php

namespace App\Http\Controllers;

use App\Enums\Peran;
use App\Enums\StatusPeminjaman;
use App\Models\Peminjaman;
use App\Models\RiwayatBlokir;
use App\Models\User;
use App\Services\HariKerja;
use App\Services\KetersediaanSesi;
use App\Services\PengajuanPeminjaman;
use App\Services\Pengaturan;
use App\Services\Sanksi;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Beranda: satu alamat (/dashboard), isinya sesuai peran. */
class BerandaController extends Controller
{
    private const RINGKAS = ['lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai'];

    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return $user->peran === Peran::Admin ? $this->admin() : $this->mahasiswa($user);
    }

    private function mahasiswa(User $user): Response
    {
        $mengunci = array_filter(StatusPeminjaman::cases(), fn (StatusPeminjaman $s) => $s->mengunciSesi());
        $sanksi = app(Sanksi::class);

        $blokir = $sanksi->sedangDiblokir($user) ? [
            'sampai' => $user->diblokir_sampai?->toDateTimeString(),
            'alasan' => RiwayatBlokir::where('user_id', $user->id)
                ->whereNull('dicabut_pada')
                ->where('berlaku_sampai', '>', now())
                ->orderByDesc('berlaku_sampai')
                ->value('alasan'),
        ] : null;

        $hariKerja = app(HariKerja::class);
        $palingCepat = $hariKerja->tanggalPalingCepat(now());
        $palingJauh = $hariKerja->tanggalPalingJauh(now());

        return Inertia::render('mahasiswa/beranda', [
            'aktif' => Peminjaman::with(self::RINGKAS)
                ->withCount('anggota')
                ->whereHas('anggota', fn ($q) => $q->whereKey($user->id))
                ->whereIn('status', $mengunci)
                ->whereDate('tanggal', '>=', today())
                ->orderBy('tanggal')
                ->get(['id', 'pengaju_id', 'lab_id', 'tanggal', 'keperluan', 'status']),
            'kuota' => [
                'terpakai' => app(PengajuanPeminjaman::class)->jumlahAktif($user),
                'maks' => app(Pengaturan::class)->maksPengajuanAktif(),
            ],
            'blokir' => $blokir,
            'palingCepat' => $palingCepat->toDateString(),
            'jadwalTerdekat' => app(KetersediaanSesi::class)->jadwalTerdekat($palingCepat, $palingJauh),
        ]);
    }

    private function admin(): Response
    {
        $hitung = fn (StatusPeminjaman $s) => Peminjaman::where('status', $s)->count();
        $hariIni = Peminjaman::with([...self::RINGKAS, 'pengaju:id,nim,name'])
            ->withCount('anggota')
            ->where('status', StatusPeminjaman::Disetujui)
            ->whereDate('tanggal', today())
            ->get()
            ->sortBy(fn (Peminjaman $p) => $p->mulaiPada())
            ->values();

        return Inertia::render('admin/beranda', [
            'jumlah' => [
                'menunggu' => $hitung(StatusPeminjaman::Menunggu),
                'ditinjau' => $hitung(StatusPeminjaman::Ditinjau),
                'pembatalan' => $hitung(StatusPeminjaman::PembatalanDiajukan),
                'hariIni' => $hariIni->count(),
            ],
            'perluTindakan' => Peminjaman::with([...self::RINGKAS, 'pengaju:id,nim,name'])
                ->withCount('anggota')
                ->whereIn('status', [StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau])
                ->oldest()
                ->limit(5)
                ->get(),
            'hariIni' => $hariIni,
        ]);
    }
}
