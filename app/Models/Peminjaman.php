<?php

namespace App\Models;

use App\Enums\StatusPeminjaman;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $pengaju_id
 * @property int $lab_id
 * @property Carbon $tanggal
 * @property string $keperluan
 * @property string|null $surat_path
 * @property StatusPeminjaman $status
 */
#[Fillable(['pengaju_id', 'lab_id', 'tanggal', 'keperluan', 'surat_path', 'status'])]
class Peminjaman extends Model
{
    protected $table = 'peminjaman';

    protected function casts(): array
    {
        return ['tanggal' => 'date', 'status' => StatusPeminjaman::class];
    }

    /** @return BelongsTo<User, $this> */
    public function pengaju(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pengaju_id');
    }

    /** @return BelongsTo<Lab, $this> */
    public function lab(): BelongsTo
    {
        return $this->belongsTo(Lab::class);
    }

    /** @return BelongsToMany<User, $this> */
    public function anggota(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'peminjaman_anggota');
    }

    /** @return BelongsToMany<Sesi, $this> */
    public function sesi(): BelongsToMany
    {
        return $this->belongsToMany(Sesi::class, 'peminjaman_sesi');
    }
}
