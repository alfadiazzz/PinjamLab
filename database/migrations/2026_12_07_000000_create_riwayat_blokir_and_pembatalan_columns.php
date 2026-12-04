<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('peminjaman', function (Blueprint $table) {
            $table->text('alasan_batal')->nullable()->after('alasan_tolak');
            $table->boolean('dibatalkan_dengan_sanksi')->nullable()->after('alasan_batal');
            $table->timestamp('pembatalan_diajukan_pada')->nullable();
        });

        Schema::create('riwayat_blokir', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('peminjaman_id')->nullable()->constrained('peminjaman')->nullOnDelete();
            $table->string('alasan');
            $table->timestamp('berlaku_sampai');
            $table->foreignId('dicabut_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('dicabut_pada')->nullable();
            $table->text('catatan_cabut')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_blokir');
        Schema::table('peminjaman', fn (Blueprint $table) => $table->dropColumn(['alasan_batal', 'dibatalkan_dengan_sanksi', 'pembatalan_diajukan_pada']));
    }
};
