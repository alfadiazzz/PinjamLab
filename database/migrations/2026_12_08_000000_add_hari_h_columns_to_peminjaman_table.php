<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('peminjaman', function (Blueprint $table) {
            $table->boolean('dibatalkan_oleh_admin')->default(false)->after('dibatalkan_dengan_sanksi');
            $table->timestamp('selesai_pada')->nullable();
            $table->timestamp('tidak_hadir_pada')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('peminjaman', fn (Blueprint $table) => $table->dropColumn(['dibatalkan_oleh_admin', 'selesai_pada', 'tidak_hadir_pada']));
    }
};
