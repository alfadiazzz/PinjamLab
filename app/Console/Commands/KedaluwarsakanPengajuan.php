<?php

namespace App\Console\Commands;

use App\Enums\StatusPeminjaman;
use App\Models\Peminjaman;
use App\Services\AlurStatus;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Validation\ValidationException;

#[Signature('pinjamlab:kedaluwarsakan')]
#[Description('Ubah pengajuan Menunggu/Ditinjau yang sesi pertamanya sudah dimulai menjadi Kedaluwarsa')]
class KedaluwarsakanPengajuan extends Command
{
    public function handle(AlurStatus $alur): int
    {
        $jumlah = 0;

        Peminjaman::with('sesi')
            ->whereIn('status', [StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau])
            ->whereDate('tanggal', '<=', today())
            ->each(function (Peminjaman $p) use ($alur, &$jumlah) {
                if ($p->mulaiPada()->gt(now())) {
                    return;
                }

                try {
                    $alur->kedaluwarsakan($p);
                    $jumlah++;
                } catch (ValidationException) {
                    // Statusnya berubah (mis. baru disetujui) sejak dibaca; lewati.
                }
            });

        $this->info("{$jumlah} pengajuan kedaluwarsa.");

        return self::SUCCESS;
    }
}
