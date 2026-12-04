<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $lab_id
 * @property Carbon $tanggal
 * @property string $alasan
 */
#[Fillable(['lab_id', 'tanggal', 'alasan'])]
class PenutupanLab extends Model
{
    protected $table = 'penutupan_lab';

    protected function casts(): array
    {
        return ['tanggal' => 'date:Y-m-d'];
    }

    /** @return BelongsTo<Lab, $this> */
    public function lab(): BelongsTo
    {
        return $this->belongsTo(Lab::class);
    }
}
