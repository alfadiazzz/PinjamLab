<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Satu sesi yang sedang terkunci; kunci dilepas dengan menghapus barisnya.
 *
 * @property int $id
 * @property int $lab_id
 * @property Carbon $tanggal
 * @property int $sesi_id
 * @property int $peminjaman_id
 */
#[Fillable(['lab_id', 'tanggal', 'sesi_id', 'peminjaman_id'])]
class KunciSesi extends Model
{
    protected $table = 'kunci_sesi';

    protected function casts(): array
    {
        return ['tanggal' => 'date:Y-m-d'];
    }

    /** @return BelongsTo<Peminjaman, $this> */
    public function peminjaman(): BelongsTo
    {
        return $this->belongsTo(Peminjaman::class);
    }
}
