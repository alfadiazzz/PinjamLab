<?php

namespace App\Services;

use App\Enums\Peran;
use App\Enums\StatusPeminjaman;
use App\Models\KunciSesi;
use App\Models\Peminjaman;
use App\Models\User;
use App\Notifications\PembatalanBaru;
use App\Notifications\StatusPengajuanBerubah;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Validation\ValidationException;

/**
 * Perpindahan status pengajuan. Setiap fungsi mengunci baris peminjaman, memeriksa status asal
 * pada data terbaru, baru memindahkan status, sehingga klik ganda atau aksi bersamaan aman.
 */
class AlurStatus
{
    public function __construct(private Sanksi $sanksi, private Pengaturan $pengaturan) {}

    public function tinjau(Peminjaman $peminjaman): Peminjaman
    {
        return $this->pindah($peminjaman, [StatusPeminjaman::Menunggu], StatusPeminjaman::Ditinjau, ['ditinjau_pada' => now()]);
    }

    public function setujui(Peminjaman $peminjaman): Peminjaman
    {
        return $this->kabariPengaju($this->pindah($peminjaman, [StatusPeminjaman::Ditinjau], StatusPeminjaman::Disetujui, ['disetujui_pada' => now()], function (Peminjaman $p) {
            if ($p->mulaiPada()->lte(now())) {
                throw ValidationException::withMessages(['status' => 'Sesi pengajuan ini sudah dimulai, jadi tidak bisa disetujui lagi.']);
            }
        }));
    }

    public function tolak(Peminjaman $peminjaman, string $alasan): Peminjaman
    {
        if (trim($alasan) === '') {
            throw ValidationException::withMessages(['alasan' => 'Alasan penolakan wajib diisi.']);
        }

        return $this->kabariPengaju($this->pindah($peminjaman, [StatusPeminjaman::Ditinjau], StatusPeminjaman::Ditolak, ['ditolak_pada' => now(), 'alasan_tolak' => trim($alasan)]));
    }

    public function batalkanOlehMahasiswa(Peminjaman $peminjaman, User $oleh): Peminjaman
    {
        abort_unless($peminjaman->pengaju_id === $oleh->id, 403);

        return $this->pindah($peminjaman, [StatusPeminjaman::Menunggu], StatusPeminjaman::Dibatalkan, ['dibatalkan_pada' => now()]);
    }

    /** Disetujui → Pembatalan diajukan. Kunci tetap dipegang sampai admin mengonfirmasi. */
    public function ajukanPembatalan(Peminjaman $peminjaman, User $oleh, string $alasan): Peminjaman
    {
        abort_unless($peminjaman->pengaju_id === $oleh->id, 403);

        if (trim($alasan) === '') {
            throw ValidationException::withMessages(['alasan' => 'Alasan pembatalan wajib diisi.']);
        }

        $p = $this->pindah($peminjaman, [StatusPeminjaman::Disetujui], StatusPeminjaman::PembatalanDiajukan, [
            'alasan_batal' => trim($alasan),
            'pembatalan_diajukan_pada' => now(),
        ], function (Peminjaman $p) {
            if ($p->mulaiPada()->lte(now())) {
                throw ValidationException::withMessages(['status' => 'Sesi pertama sudah dimulai, jadi pembatalan tidak bisa diajukan lagi.']);
            }
        });

        Notification::send(User::where('peran', Peran::Admin)->get(), new PembatalanBaru($p));

        return $p;
    }

    /** Pembatalan diajukan → Dibatalkan; dengan sanksi, pengaju dan semua anggota diblokir. */
    public function konfirmasiPembatalan(Peminjaman $peminjaman, bool $denganSanksi): Peminjaman
    {
        return $this->kabariPengaju($this->pindah($peminjaman, [StatusPeminjaman::PembatalanDiajukan], StatusPeminjaman::Dibatalkan, [
            'dibatalkan_pada' => now(),
            'dibatalkan_dengan_sanksi' => $denganSanksi,
        ], function (Peminjaman $p) use ($denganSanksi) {
            if (! $denganSanksi) {
                return;
            }

            $hari = $this->pengaturan->blokirPembatalanHari();

            foreach ($p->anggota as $anggota) {
                $this->sanksi->blokir($anggota, $hari, "Membatalkan peminjaman #{$p->id} yang sudah disetujui.", $p);
            }
        }));
    }

    /** Hari-H: kartu akses sudah dikembalikan. Boleh sejak sesi pertama dimulai. */
    public function tandaiSelesai(Peminjaman $peminjaman): Peminjaman
    {
        return $this->pindah($peminjaman, [StatusPeminjaman::Disetujui], StatusPeminjaman::Selesai, ['selesai_pada' => now()], function (Peminjaman $p) {
            if ($p->mulaiPada()->gt(now())) {
                throw ValidationException::withMessages(['status' => 'Sesinya belum dimulai, jadi belum bisa ditandai Selesai.']);
            }
        });
    }

    /** Hari-H: tidak datang. Boleh setelah sesi terakhir berakhir; semua anggota diblokir. */
    public function tandaiTidakHadir(Peminjaman $peminjaman): Peminjaman
    {
        return $this->pindah($peminjaman, [StatusPeminjaman::Disetujui], StatusPeminjaman::TidakHadir, ['tidak_hadir_pada' => now()], function (Peminjaman $p) {
            if ($p->berakhirPada()->gt(now())) {
                throw ValidationException::withMessages(['status' => 'Sesi terakhirnya belum berakhir, jadi belum bisa ditandai Tidak Hadir.']);
            }

            $hari = $this->pengaturan->blokirTidakHadirHari();

            foreach ($p->anggota as $anggota) {
                $this->sanksi->blokir($anggota, $hari, "Tidak hadir pada peminjaman #{$p->id}.", $p);
            }
        });
    }

    /** Lab rusak atau bentrok kegiatan: dibatalkan admin tanpa sanksi. */
    public function batalkanOlehAdmin(Peminjaman $peminjaman, string $alasan): Peminjaman
    {
        if (trim($alasan) === '') {
            throw ValidationException::withMessages(['alasan' => 'Alasan pembatalan wajib diisi.']);
        }

        return $this->kabariPengaju($this->pindah($peminjaman, [StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau, StatusPeminjaman::Disetujui, StatusPeminjaman::PembatalanDiajukan], StatusPeminjaman::Dibatalkan, [
            'alasan_batal' => trim($alasan),
            'dibatalkan_oleh_admin' => true,
            'dibatalkan_dengan_sanksi' => false,
            'dibatalkan_pada' => now(),
        ]));
    }

    public function kedaluwarsakan(Peminjaman $peminjaman): Peminjaman
    {
        return $this->kabariPengaju($this->pindah($peminjaman, [StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau], StatusPeminjaman::Kedaluwarsa, ['kedaluwarsa_pada' => now()], function (Peminjaman $p) {
            if ($p->mulaiPada()->gt(now())) {
                throw ValidationException::withMessages(['status' => 'Sesinya belum dimulai.']);
            }
        }));
    }

    private function kabariPengaju(Peminjaman $p): Peminjaman
    {
        $p->pengaju->notify(new StatusPengajuanBerubah($p));

        return $p;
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
