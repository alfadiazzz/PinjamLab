<?php

namespace App\Notifications;

use App\Models\Peminjaman;
use App\Models\User;
use Illuminate\Notifications\Notification;

/** Untuk admin: ada pengajuan yang perlu ditinjau. */
class PengajuanBaru extends Notification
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
            'judul' => 'Pengajuan baru',
            'pesan' => "{$p->pengaju->name} mengajukan {$p->lab->nama}, ".$p->tanggal->translatedFormat('l, j F Y').'.',
            'peminjaman_id' => $p->id,
            'url' => route('admin.pengajuan.show', $p, absolute: false),
        ];
    }
}
