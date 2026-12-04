<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Notifications\Notification;

class BlokirDicabut extends Notification
{
    public function __construct(private string $catatan) {}

    /** @return list<string> */
    public function via(User $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(User $notifiable): array
    {
        return [
            'judul' => 'Blokir dicabut',
            'pesan' => "Kamu bisa mengajukan peminjaman lagi. Catatan admin: {$this->catatan}",
            'url' => route('jadwal', absolute: false),
        ];
    }
}
