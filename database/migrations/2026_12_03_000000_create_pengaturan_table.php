<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengaturan', function (Blueprint $table) {
            $table->string('kunci')->primary();
            $table->json('nilai');
            $table->timestamps();
        });

        // Nilai awal dari Rancangan; admin bisa mengubahnya di halaman Pengaturan.
        $nilaiAwal = [
            'batas_hari_kerja' => 7,
            'batas_hari_kalender' => 30,
            'maks_pengajuan_aktif' => 2,
            'maks_sesi_berurutan' => 3,
            'blokir_pembatalan_hari' => 14,
            'blokir_tidak_hadir_hari' => 30,
            'maks_ukuran_surat_mb' => 5,
            'hari_operasional_default' => [1, 2, 3, 4, 5],
        ];

        DB::table('pengaturan')->insert(array_map(
            fn (string $kunci, mixed $nilai) => [
                'kunci' => $kunci,
                'nilai' => json_encode($nilai),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            array_keys($nilaiAwal),
            $nilaiAwal,
        ));
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan');
    }
};
