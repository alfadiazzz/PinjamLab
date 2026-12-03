<?php

namespace App\Services;

use App\Enums\StatusPeminjaman;
use App\Enums\StatusSesi;
use App\Models\HariLibur;
use App\Models\JadwalRutin;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\PenutupanLab;
use App\Models\Sesi;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * Status setiap sesi lab. Urutan prioritas: Ditutup > Terpakai (jadwal rutin) > Dipinjam > Diajukan > Kosong.
 * Hanya status yang keluar dari sini; siapa peminjamnya tidak pernah ikut.
 */
class KetersediaanSesi
{
    public function statusSesi(Lab $lab, CarbonInterface $tanggal, Sesi $sesi): StatusSesi
    {
        $hari = CarbonImmutable::instance($tanggal)->startOfDay();

        return $this->jadwal($lab, $hari, $hari)[$hari->toDateString()][$sesi->id];
    }

    /**
     * Tujuh hari (Senin–Minggu) dari minggu yang memuat $tanggal.
     *
     * @return array<string, array<int, StatusSesi>> tanggal Y-m-d => [sesi_id => status]
     */
    public function jadwalMingguan(Lab $lab, CarbonInterface $tanggal): array
    {
        $senin = CarbonImmutable::instance($tanggal)->startOfWeek(CarbonInterface::MONDAY)->startOfDay();

        return $this->jadwal($lab, $senin, $senin->addDays(6));
    }

    /** @return array<string, array<int, StatusSesi>> */
    private function jadwal(Lab $lab, CarbonImmutable $dari, CarbonImmutable $sampai): array
    {
        $rentang = [$dari->toDateString(), $sampai->toDateString()];

        // toBase(): tanggal tetap string Y-m-d, tidak diubah ke Carbon oleh cast model.
        $libur = HariLibur::whereBetween('tanggal', $rentang)->toBase()->pluck('tanggal')->flip();
        $ditutup = PenutupanLab::where('lab_id', $lab->id)->whereBetween('tanggal', $rentang)->toBase()->pluck('tanggal')->flip();
        $rutin = JadwalRutin::where('lab_id', $lab->id)
            ->whereDate('berlaku_mulai', '<=', $rentang[1])
            ->whereDate('berlaku_sampai', '>=', $rentang[0])
            ->get();
        $kunci = KunciSesi::join('peminjaman', 'peminjaman.id', '=', 'kunci_sesi.peminjaman_id')
            ->where('kunci_sesi.lab_id', $lab->id)
            ->whereBetween('kunci_sesi.tanggal', $rentang)
            ->toBase()
            ->get(['kunci_sesi.tanggal', 'kunci_sesi.sesi_id', 'peminjaman.status'])
            ->mapWithKeys(fn (object $k) => ["{$k->tanggal}|{$k->sesi_id}" => StatusPeminjaman::from($k->status)]);
        $sesiIds = Sesi::orderBy('urutan')->pluck('id');

        $hasil = [];

        for ($hari = $dari; $hari->lte($sampai); $hari = $hari->addDay()) {
            $tanggal = $hari->toDateString();
            $tutup = ! $lab->aktif
                || ! in_array($hari->dayOfWeekIso, $lab->hari_operasional, true)
                || $libur->has($tanggal)
                || $ditutup->has($tanggal);

            foreach ($sesiIds as $sesiId) {
                $hasil[$tanggal][$sesiId] = match (true) {
                    $tutup => StatusSesi::Ditutup,
                    $rutin->contains(fn (JadwalRutin $j) => $j->sesi_id === $sesiId
                        && $j->hari === $hari->dayOfWeekIso
                        && $hari->betweenIncluded($j->berlaku_mulai, $j->berlaku_sampai)) => StatusSesi::Terpakai,
                    default => match ($kunci->get("{$tanggal}|{$sesiId}")) {
                        StatusPeminjaman::Disetujui, StatusPeminjaman::PembatalanDiajukan => StatusSesi::Dipinjam,
                        StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau => StatusSesi::Diajukan,
                        default => StatusSesi::Kosong,
                    },
                };
            }
        }

        return $hasil;
    }
}
