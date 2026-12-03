<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jadwal_rutin', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lab_id')->constrained('labs')->cascadeOnDelete();
            $table->unsignedTinyInteger('hari'); // ISO: 1 = Senin … 7 = Minggu
            $table->foreignId('sesi_id')->constrained('sesi');
            $table->string('keterangan', 100);
            $table->date('berlaku_mulai');
            $table->date('berlaku_sampai');
            $table->timestamps();
            $table->index(['lab_id', 'hari', 'sesi_id']);
        });

        Schema::create('penutupan_lab', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lab_id')->constrained('labs')->cascadeOnDelete();
            $table->date('tanggal');
            $table->string('alasan', 255);
            $table->timestamps();
            $table->unique(['lab_id', 'tanggal']);
        });

        Schema::create('hari_libur', function (Blueprint $table) {
            $table->id();
            $table->date('tanggal')->unique();
            $table->string('keterangan', 255);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hari_libur');
        Schema::dropIfExists('penutupan_lab');
        Schema::dropIfExists('jadwal_rutin');
    }
};
