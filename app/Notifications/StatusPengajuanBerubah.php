<?php

namespace App\Notifications;

use App\Enums\StatusPeminjaman;
use App\Models\Peminjaman;
use App\Models\User;
use Illuminate\Notifications\Notification;

/** Untuk pengaju: pengajuannya Disetujui, Ditolak, Kedaluwarsa, atau Dibatalkan. */
class StatusPengajuanBerubah extends Notification
{
    public function __construct(private Peminjaman $peminjaman) {}

    /** @return list<string> */
    public function via(User $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(User $notifiable): array
    {
        $p = $this->peminjaman;
        $kapan = "{$p->lab->nama}, ".$p->tanggal->translatedFormat('l, j F Y');

        [$judul, $pesan] = match ($p->status) {
            StatusPeminjaman::Disetujui => ['Pengajuan disetujui', "{$kapan}. Bawa KTM ke lab untuk ditukar kartu akses."],
            StatusPeminjaman::Ditolak => ['Pengajuan ditolak', "{$kapan}. Alasan: {$p->alasan_tolak}"],
            StatusPeminjaman::Kedaluwarsa => ['Pengajuan kedaluwarsa', "{$kapan}. Belum diproses admin saat sesinya dimulai."],
            StatusPeminjaman::Dibatalkan => ['Peminjaman dibatalkan', $kapan.'. '.match (true) {
                $p->dibatalkan_oleh_admin => "Dibatalkan admin tanpa sanksi. Alasan: {$p->alasan_batal}",
                (bool) $p->dibatalkan_dengan_sanksi => 'Pembatalanmu dikonfirmasi dengan sanksi blokir.',
                default => 'Pembatalanmu dikonfirmasi tanpa sanksi.',
            }],
            default => ["Status pengajuan: {$p->status->label()}", $kapan],
        };

        return [
            'judul' => $judul,
            'pesan' => $pesan,
            'status' => $p->status->value,
            'peminjaman_id' => $p->id,
            'url' => route('pengajuan.show', $p, absolute: false),
        ];
    }
}
