<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('labs', function (Blueprint $table) {
            $table->id();
            $table->string('nama')->unique();
            $table->unsignedSmallInteger('kapasitas');
            $table->json('hari_operasional');
            $table->string('jenis_waktu', 20)->default('sesi_tetap');
            $table->boolean('aktif')->default(true);
            $table->timestamps();
        });

        Schema::create('sesi', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->time('jam_mulai');
            $table->time('jam_selesai');
            $table->unsignedTinyInteger('urutan')->unique();
            $table->timestamps();
        });

        // Sesi tetap dari Rancangan. Admin hanya bisa mengubah jamnya, tidak menambah atau menghapus.
        DB::table('sesi')->insert(array_map(fn (array $s) => [
            'nama' => "Sesi {$s[0]}",
            'urutan' => $s[0],
            'jam_mulai' => $s[1],
            'jam_selesai' => $s[2],
            'created_at' => now(),
            'updated_at' => now(),
        ], [
            [1, '07:00:00', '09:30:00'],
            [2, '09:30:00', '12:00:00'],
            [3, '12:30:00', '15:00:00'],
            [4, '15:00:00', '17:30:00'],
        ]));
    }

    public function down(): void
    {
        Schema::dropIfExists('sesi');
        Schema::dropIfExists('labs');
    }
};
