<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $nama
 * @property string $jam_mulai
 * @property string $jam_selesai
 * @property int $urutan Dasar arti "sesi berurutan".
 */
#[Fillable(['jam_mulai', 'jam_selesai'])]
class Sesi extends Model
{
    protected $table = 'sesi';
}
