<?php

use App\Models\HariLibur;
use App\Models\Lab;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;

test('landing page mengirim daftar lab aktif, ringkasan sesi, dan hari libur dari database', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-07 10:00'));

    Lab::create([
        'nama' => 'Lab Basis Data',
        'kapasitas' => 45,
        'hari_operasional' => [1, 2, 3, 4, 5],
        'aktif' => true,
    ]);
    Lab::create([
        'nama' => 'Lab AI',
        'kapasitas' => 30,
        'hari_operasional' => [1, 2, 3, 4, 5, 6],
        'aktif' => true,
    ]);
    Lab::create([
        'nama' => 'Lab Nonaktif',
        'kapasitas' => 20,
        'hari_operasional' => [1, 2, 3, 4, 5],
        'aktif' => false,
    ]);

    HariLibur::create(['tanggal' => '2026-12-25', 'keterangan' => 'Natal']);
    HariLibur::create(['tanggal' => '2026-01-01', 'keterangan' => 'Libur lama']);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('welcome')
            ->has('aturan')
            ->has('labs', 2)
            ->where('labs.0.nama', 'Lab AI')
            ->where('labs.0.kapasitas', 30)
            ->where('labs.0.hari_operasional', [1, 2, 3, 4, 5, 6])
            ->where('labs.1.nama', 'Lab Basis Data')
            ->where('labs.1.kapasitas', 45)
            ->where('sesiInfo.jumlah', 4)
            ->where('sesiInfo.jamMulai', '07:00:00')
            ->where('sesiInfo.jamSelesai', '17:30:00')
            ->where('hariLibur', ['2026-12-25']));
});
