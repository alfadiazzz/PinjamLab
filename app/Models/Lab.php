<?php

namespace App\Models;

use App\Enums\JenisWaktu;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $nama
 * @property int $kapasitas
 * @property list<int> $hari_operasional Hari ISO (1 = Senin … 7 = Minggu).
 * @property JenisWaktu $jenis_waktu
 * @property bool $aktif
 */
#[Fillable(['nama', 'kapasitas', 'hari_operasional', 'aktif'])]
class Lab extends Model
{
    protected $attributes = ['jenis_waktu' => 'sesi_tetap', 'aktif' => true];

    protected function casts(): array
    {
        return [
            'kapasitas' => 'integer',
            'hari_operasional' => 'array',
            'jenis_waktu' => JenisWaktu::class,
            'aktif' => 'boolean',
        ];
    }
}
