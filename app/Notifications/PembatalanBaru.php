<?php

namespace App\Notifications;

use App\Models\Peminjaman;
use App\Models\User;
use Illuminate\Notifications\Notification;

/** Untuk admin: ada pembatalan peminjaman disetujui yang perlu dikonfirmasi. */
class PembatalanBaru extends Notification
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

        return [
            'judul' => 'Pembatalan perlu dikonfirmasi',
            'pesan' => "{$p->pengaju->name} membatalkan {$p->lab->nama}, ".$p->tanggal->translatedFormat('l, j F Y').". Alasan: {$p->alasan_batal}",
            'peminjaman_id' => $p->id,
            'url' => route('admin.pembatalan.index', absolute: false),
        ];
    }
}
