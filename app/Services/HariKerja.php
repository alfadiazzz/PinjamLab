<?php

namespace App\Services;

use App\Models\HariLibur;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/** Hari kerja = Senin–Jumat di luar hari libur. Hari pengajuan sendiri tidak dihitung. */
class HariKerja
{
    public function __construct(private Pengaturan $pengaturan) {}

    public function adalahHariKerja(CarbonInterface $tanggal): bool
    {
        return $tanggal->isWeekday() && ! HariLibur::whereDate('tanggal', $tanggal->toDateString())->exists();
    }

    /** Tanggal pemakaian paling awal untuk pengajuan yang dikirim pada $diajukan. */
    public function tanggalPalingCepat(CarbonInterface $diajukan): CarbonImmutable
    {
        $tanggal = CarbonImmutable::instance($diajukan)->startOfDay();
        $sisa = $this->pengaturan->batasHariKerja();

        while ($sisa > 0) {
            $tanggal = $tanggal->addDay();

            if ($this->adalahHariKerja($tanggal)) {
                $sisa--;
            }
        }

        return $tanggal;
    }

    /** Tanggal pemakaian paling akhir untuk pengajuan yang dikirim pada $diajukan. */
    public function tanggalPalingJauh(CarbonInterface $diajukan): CarbonImmutable
    {
        return CarbonImmutable::instance($diajukan)->startOfDay()->addDays($this->pengaturan->batasHariKalender());
    }
}
