<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('peminjaman', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pengaju_id')->constrained('users');
            $table->foreignId('lab_id')->constrained('labs');
            $table->date('tanggal');
            $table->text('keperluan');
            $table->string('status', 30)->index();
            $table->timestamps();
        });

        Schema::create('peminjaman_anggota', function (Blueprint $table) {
            $table->foreignId('peminjaman_id')->constrained('peminjaman')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users');
            $table->primary(['peminjaman_id', 'user_id']);
        });

        Schema::create('peminjaman_sesi', function (Blueprint $table) {
            $table->foreignId('peminjaman_id')->constrained('peminjaman')->cascadeOnDelete();
            $table->foreignId('sesi_id')->constrained('sesi');
            $table->primary(['peminjaman_id', 'sesi_id']);
        });

        // Satu baris = satu sesi terkunci. Aturan unik inilah yang menjamin "siapa cepat dia dapat".
        Schema::create('kunci_sesi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lab_id')->constrained('labs');
            $table->date('tanggal');
            $table->foreignId('sesi_id')->constrained('sesi');
            $table->foreignId('peminjaman_id')->constrained('peminjaman')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['lab_id', 'tanggal', 'sesi_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kunci_sesi');
        Schema::dropIfExists('peminjaman_sesi');
        Schema::dropIfExists('peminjaman_anggota');
        Schema::dropIfExists('peminjaman');
    }
};
