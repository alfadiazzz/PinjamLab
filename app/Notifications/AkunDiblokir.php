<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Notifications\Notification;

class AkunDiblokir extends Notification
{
    public function __construct(private string $alasan) {}

    /** @return list<string> */
    public function via(User $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(User $notifiable): array
    {
        $sampai = $notifiable->diblokir_sampai;

        return [
            'judul' => 'Akunmu diblokir',
            'pesan' => "{$this->alasan} Kamu tidak bisa mengajukan peminjaman sampai ".$sampai?->translatedFormat('j F Y, H.i').'.',
            'diblokir_sampai' => $sampai?->toDateTimeString(),
            'url' => route('dashboard', absolute: false),
        ];
    }
}
