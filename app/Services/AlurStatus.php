<?php

namespace App\Services;

use App\Enums\StatusPeminjaman;
use App\Models\KunciSesi;
use App\Models\Peminjaman;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Perpindahan status pengajuan. Setiap fungsi mengunci baris peminjaman, memeriksa status asal
 * pada data terbaru, baru memindahkan status, sehingga klik ganda atau aksi bersamaan aman.
 */
class AlurStatus
{
    public function tinjau(Peminjaman $peminjaman): Peminjaman
    {
        return $this->pindah($peminjaman, [StatusPeminjaman::Menunggu], StatusPeminjaman::Ditinjau, ['ditinjau_pada' => now()]);
    }

    public function setujui(Peminjaman $peminjaman): Peminjaman
    {
        return $this->pindah($peminjaman, [StatusPeminjaman::Ditinjau], StatusPeminjaman::Disetujui, ['disetujui_pada' => now()], function (Peminjaman $p) {
            if ($p->mulaiPada()->lte(now())) {
                throw ValidationException::withMessages(['status' => 'Sesi pengajuan ini sudah dimulai, jadi tidak bisa disetujui lagi.']);
            }
        });
    }

    public function tolak(Peminjaman $peminjaman, string $alasan): Peminjaman
    {
        if (trim($alasan) === '') {
            throw ValidationException::withMessages(['alasan' => 'Alasan penolakan wajib diisi.']);
        }

        return $this->pindah($peminjaman, [StatusPeminjaman::Ditinjau], StatusPeminjaman::Ditolak, ['ditolak_pada' => now(), 'alasan_tolak' => trim($alasan)]);
    }

    public function batalkanOlehMahasiswa(Peminjaman $peminjaman, User $oleh): Peminjaman
    {
        abort_unless($peminjaman->pengaju_id === $oleh->id, 403);

        return $this->pindah($peminjaman, [StatusPeminjaman::Menunggu], StatusPeminjaman::Dibatalkan, ['dibatalkan_pada' => now()]);
    }

    public function kedaluwarsakan(Peminjaman $peminjaman): Peminjaman
    {
        return $this->pindah($peminjaman, [StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau], StatusPeminjaman::Kedaluwarsa, ['kedaluwarsa_pada' => now()], function (Peminjaman $p) {
            if ($p->mulaiPada()->gt(now())) {
                throw ValidationException::withMessages(['status' => 'Sesinya belum dimulai.']);
            }
        });
    }

    /**
     * @param  list<StatusPeminjaman>  $asal
     * @param  array<string, mixed>  $isian
     * @param  (callable(Peminjaman): void)|null  $syarat
     */
    private function pindah(Peminjaman $peminjaman, array $asal, StatusPeminjaman $tujuan, array $isian, ?callable $syarat = null): Peminjaman
    {
        return DB::transaction(function () use ($peminjaman, $asal, $tujuan, $isian, $syarat) {
            $p = Peminjaman::lockForUpdate()->findOrFail($peminjaman->id);

            if (! in_array($p->status, $asal, true)) {
                throw ValidationException::withMessages([
                    'status' => "Pengajuan ini sudah berstatus {$p->status->label()}, jadi tidak bisa menjadi {$tujuan->label()}.",
                ]);
            }

            if ($syarat) {
                $syarat($p);
            }

            $p->update(['status' => $tujuan, ...$isian]);

            if (! $tujuan->mengunciSesi()) {
                KunciSesi::where('peminjaman_id', $p->id)->delete();
            }

            return $p;
        });
    }
}
