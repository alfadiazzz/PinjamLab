<?php

namespace App\Enums;

/** Sembilan status pengajuan peminjaman (lihat alur status di Rancangan). */
enum StatusPeminjaman: string
{
    case Menunggu = 'menunggu';
    case Ditinjau = 'ditinjau';
    case Disetujui = 'disetujui';
    case Ditolak = 'ditolak';
    case Kedaluwarsa = 'kedaluwarsa';
    case PembatalanDiajukan = 'pembatalan_diajukan';
    case Dibatalkan = 'dibatalkan';
    case Selesai = 'selesai';
    case TidakHadir = 'tidak_hadir';

    public function label(): string
    {
        return match ($this) {
            self::PembatalanDiajukan => 'Pembatalan diajukan',
            self::TidakHadir => 'Tidak Hadir',
            default => ucfirst($this->value),
        };
    }

    /** Sesi tetap terkunci selama pengajuan berada di status ini. */
    public function mengunciSesi(): bool
    {
        return in_array($this, [self::Menunggu, self::Ditinjau, self::Disetujui, self::PembatalanDiajukan], true);
    }

    /** Dihitung ke batas pengajuan aktif per pengaju (tanggalnya belum lewat dicek di query). */
    public function dihitungAktif(): bool
    {
        return in_array($this, [self::Menunggu, self::Ditinjau, self::Disetujui], true);
    }
}
