<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Satu kali sanksi blokir. Tanggal berakhir yang berlaku tetap disimpan di users.diblokir_sampai.
 *
 * @property int $id
 * @property int $user_id
 * @property int|null $peminjaman_id
 * @property string $alasan
 * @property Carbon $berlaku_sampai
 * @property int|null $dicabut_oleh
 * @property Carbon|null $dicabut_pada
 * @property string|null $catatan_cabut
 */
#[Fillable(['user_id', 'peminjaman_id', 'alasan', 'berlaku_sampai', 'dicabut_oleh', 'dicabut_pada', 'catatan_cabut'])]
class RiwayatBlokir extends Model
{
    protected $table = 'riwayat_blokir';

    protected function casts(): array
    {
        return ['berlaku_sampai' => 'datetime', 'dicabut_pada' => 'datetime'];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
