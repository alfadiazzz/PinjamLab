<?php

namespace App\Models;

use App\Enums\StatusPeminjaman;
use Carbon\CarbonImmutable;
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
 * @property string|null $alasan_tolak
 * @property Carbon|null $ditinjau_pada
 * @property Carbon|null $disetujui_pada
 * @property Carbon|null $ditolak_pada
 * @property Carbon|null $dibatalkan_pada
 * @property Carbon|null $kedaluwarsa_pada
 * @property string|null $alasan_batal
 * @property bool|null $dibatalkan_dengan_sanksi
 * @property Carbon|null $pembatalan_diajukan_pada
 * @property bool $dibatalkan_oleh_admin
 * @property Carbon|null $selesai_pada
 * @property Carbon|null $tidak_hadir_pada
 */
#[Fillable(['pengaju_id', 'lab_id', 'tanggal', 'keperluan', 'surat_path', 'status', 'alasan_tolak', 'ditinjau_pada', 'disetujui_pada', 'ditolak_pada', 'dibatalkan_pada', 'kedaluwarsa_pada', 'alasan_batal', 'dibatalkan_dengan_sanksi', 'pembatalan_diajukan_pada', 'dibatalkan_oleh_admin', 'selesai_pada', 'tidak_hadir_pada'])]
class Peminjaman extends Model
{
    protected $table = 'peminjaman';

    protected function casts(): array
    {
        return [
            'tanggal' => 'date:Y-m-d',
            'status' => StatusPeminjaman::class,
            'ditinjau_pada' => 'datetime',
            'disetujui_pada' => 'datetime',
            'ditolak_pada' => 'datetime',
            'dibatalkan_pada' => 'datetime',
            'kedaluwarsa_pada' => 'datetime',
            'pembatalan_diajukan_pada' => 'datetime',
            'dibatalkan_dengan_sanksi' => 'boolean',
            'dibatalkan_oleh_admin' => 'boolean',
            'selesai_pada' => 'datetime',
            'tidak_hadir_pada' => 'datetime',
        ];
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

    /** Waktu sesi pertama dimulai, menurut zona waktu aplikasi (WIB). */
    public function mulaiPada(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->tanggal->toDateString().' '.$this->sesi->min('jam_mulai'));
    }

    /** Waktu sesi terakhirnya berakhir (WIB). */
    public function berakhirPada(): CarbonImmutable
    {
        return CarbonImmutable::parse($this->tanggal->toDateString().' '.$this->sesi->max('jam_selesai'));
    }
}
