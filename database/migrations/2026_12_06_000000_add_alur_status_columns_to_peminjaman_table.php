<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const WAKTU = ['ditinjau_pada', 'disetujui_pada', 'ditolak_pada', 'dibatalkan_pada', 'kedaluwarsa_pada'];

    public function up(): void
    {
        Schema::table('peminjaman', function (Blueprint $table) {
            $table->text('alasan_tolak')->nullable()->after('status');

            foreach (self::WAKTU as $kolom) {
                $table->timestamp($kolom)->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('peminjaman', fn (Blueprint $table) => $table->dropColumn(['alasan_tolak', ...self::WAKTU]));
    }
};
