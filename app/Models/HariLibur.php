<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property Carbon $tanggal
 * @property string $keterangan
 */
#[Fillable(['tanggal', 'keterangan'])]
class HariLibur extends Model
{
    protected $table = 'hari_libur';

    protected function casts(): array
    {
        return ['tanggal' => 'date:Y-m-d'];
    }
}
