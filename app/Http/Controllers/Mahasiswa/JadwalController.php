<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Http\Controllers\Controller;
use App\Models\Lab;
use App\Models\Sesi;
use App\Services\HariKerja;
use App\Services\KetersediaanSesi;
use App\Services\Pengaturan;
use App\Services\Sanksi;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Jadwal mingguan satu lab untuk mahasiswa: hanya status sesi, tanpa data peminjam. */
class JadwalController extends Controller
{
    public function __invoke(Request $request, KetersediaanSesi $ketersediaan, HariKerja $hariKerja, Pengaturan $pengaturan, Sanksi $sanksi): Response
    {
        $request->validate([
            'lab' => ['nullable', 'integer'],
            'minggu' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $lab = Lab::where('aktif', true)->orderBy('nama')->get(['id', 'nama', 'kapasitas', 'hari_operasional', 'aktif']);
        $labDipilih = $lab->firstWhere('id', $request->integer('lab')) ?? $lab->first();
        $senin = CarbonImmutable::parse($request->query('minggu', today()->toDateString()))->startOfWeek();

        return Inertia::render('mahasiswa/jadwal', [
            'lab' => $lab->map->only(['id', 'nama', 'kapasitas'])->values(),
            'labDipilih' => $labDipilih?->only(['id', 'nama', 'kapasitas', 'hari_operasional']),
            'senin' => $senin->toDateString(),
            'jadwal' => $labDipilih ? $ketersediaan->jadwalMingguan($labDipilih, $senin) : [],
            'palingCepat' => $hariKerja->tanggalPalingCepat(now())->toDateString(),
            'palingJauh' => $hariKerja->tanggalPalingJauh(now())->toDateString(),
            'maksSesi' => $pengaturan->maksSesiBerurutan(),
            'sesi' => Sesi::orderBy('urutan')->get(['id', 'nama', 'jam_mulai', 'jam_selesai']),
            'blokir' => $sanksi->infoBlokir($request->user()),
        ]);
    }
}
