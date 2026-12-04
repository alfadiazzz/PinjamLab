<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $lab_id
 * @property int $hari Hari ISO (1 = Senin … 7 = Minggu).
 * @property int $sesi_id
 * @property string $keterangan
 * @property Carbon $berlaku_mulai
 * @property Carbon $berlaku_sampai
 */
#[Fillable(['lab_id', 'hari', 'sesi_id', 'keterangan', 'berlaku_mulai', 'berlaku_sampai'])]
class JadwalRutin extends Model
{
    protected $table = 'jadwal_rutin';

    protected function casts(): array
    {
        return ['hari' => 'integer', 'berlaku_mulai' => 'date:Y-m-d', 'berlaku_sampai' => 'date:Y-m-d'];
    }

    /** @return BelongsTo<Lab, $this> */
    public function lab(): BelongsTo
    {
        return $this->belongsTo(Lab::class);
    }

    /** @return BelongsTo<Sesi, $this> */
    public function sesi(): BelongsTo
    {
        return $this->belongsTo(Sesi::class);
    }
}
