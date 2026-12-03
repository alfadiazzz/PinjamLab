<?php

namespace App\Services;

use App\Models\Pengaturan as PengaturanModel;

/** Satu-satunya sumber angka aturan peminjaman. Jangan menulis angka aturan di tempat lain. */
class Pengaturan
{
    public const KUNCI_ANGKA = [
        'batas_hari_kerja',
        'batas_hari_kalender',
        'maks_pengajuan_aktif',
        'maks_sesi_berurutan',
        'blokir_pembatalan_hari',
        'blokir_tidak_hadir_hari',
        'maks_ukuran_surat_mb',
    ];

    public function batasHariKerja(): int
    {
        return $this->semua()['batas_hari_kerja'];
    }

    public function batasHariKalender(): int
    {
        return $this->semua()['batas_hari_kalender'];
    }

    public function maksPengajuanAktif(): int
    {
        return $this->semua()['maks_pengajuan_aktif'];
    }

    public function maksSesiBerurutan(): int
    {
        return $this->semua()['maks_sesi_berurutan'];
    }

    public function blokirPembatalanHari(): int
    {
        return $this->semua()['blokir_pembatalan_hari'];
    }

    public function blokirTidakHadirHari(): int
    {
        return $this->semua()['blokir_tidak_hadir_hari'];
    }

    public function maksUkuranSuratMb(): int
    {
        return $this->semua()['maks_ukuran_surat_mb'];
    }

    /** @return list<int> Hari ISO (1 = Senin … 7 = Minggu) untuk lab baru. */
    public function hariOperasionalDefault(): array
    {
        return $this->semua()['hari_operasional_default'];
    }

    /**
     * Urutan kunci selalu sama, apa pun urutan di database.
     *
     * @return array{batas_hari_kerja: int, batas_hari_kalender: int, maks_pengajuan_aktif: int, maks_sesi_berurutan: int, blokir_pembatalan_hari: int, blokir_tidak_hadir_hari: int, maks_ukuran_surat_mb: int, hari_operasional_default: list<int>}
     */
    public function semua(): array
    {
        $nilai = PengaturanModel::query()->pluck('nilai', 'kunci');

        return [
            'batas_hari_kerja' => (int) $nilai['batas_hari_kerja'],
            'batas_hari_kalender' => (int) $nilai['batas_hari_kalender'],
            'maks_pengajuan_aktif' => (int) $nilai['maks_pengajuan_aktif'],
            'maks_sesi_berurutan' => (int) $nilai['maks_sesi_berurutan'],
            'blokir_pembatalan_hari' => (int) $nilai['blokir_pembatalan_hari'],
            'blokir_tidak_hadir_hari' => (int) $nilai['blokir_tidak_hadir_hari'],
            'maks_ukuran_surat_mb' => (int) $nilai['maks_ukuran_surat_mb'],
            'hari_operasional_default' => array_values(array_map('intval', (array) $nilai['hari_operasional_default'])),
        ];
    }

    /** @param  array<string, mixed>  $data  Data yang sudah divalidasi. */
    public function ubah(array $data): void
    {
        foreach (self::KUNCI_ANGKA as $kunci) {
            PengaturanModel::whereKey($kunci)->update(['nilai' => json_encode((int) $data[$kunci])]);
        }

        $hari = array_map('intval', $data['hari_operasional_default']);
        sort($hari);
        PengaturanModel::whereKey('hari_operasional_default')->update(['nilai' => json_encode(array_values(array_unique($hari)))]);
    }
}
