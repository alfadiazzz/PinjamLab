<?php

use App\Models\HariLibur;
use App\Services\HariKerja;
use App\Services\Pengaturan;
use Carbon\CarbonImmutable;

function hariKerja(): HariKerja
{
    return app(HariKerja::class);
}

function tgl(string $tanggal): CarbonImmutable
{
    return CarbonImmutable::parse($tanggal);
}

test('Sabtu, Minggu, dan hari libur bukan hari kerja', function () {
    HariLibur::create(['tanggal' => '2026-12-03', 'keterangan' => 'Libur uji']);

    expect(hariKerja()->adalahHariKerja(tgl('2026-12-05')))->toBeFalse() // Sabtu
        ->and(hariKerja()->adalahHariKerja(tgl('2026-12-06')))->toBeFalse() // Minggu
        ->and(hariKerja()->adalahHariKerja(tgl('2026-12-03')))->toBeFalse() // libur
        ->and(hariKerja()->adalahHariKerja(tgl('2026-12-04')))->toBeTrue(); // Jumat biasa
});

test('mengajukan Senin 30 November 2026 paling cepat Rabu 9 Desember 2026', function () {
    expect(hariKerja()->tanggalPalingCepat(tgl('2026-11-30'))->toDateString())->toBe('2026-12-09');
});

test('libur Kamis 3 Desember 2026 menggeser batas ke Kamis 10 Desember 2026', function () {
    HariLibur::create(['tanggal' => '2026-12-03', 'keterangan' => 'Libur uji']);

    expect(hariKerja()->tanggalPalingCepat(tgl('2026-11-30'))->toDateString())->toBe('2026-12-10');
});

test('mengajukan Sabtu 28 November 2026 paling cepat Selasa 8 Desember 2026', function () {
    expect(hariKerja()->tanggalPalingCepat(tgl('2026-11-28'))->toDateString())->toBe('2026-12-08');
});

test('jam pengajuan tidak memengaruhi hasil', function () {
    expect(hariKerja()->tanggalPalingCepat(tgl('2026-11-30 23:59'))->toDateString())->toBe('2026-12-09');
});

test('paling jauh 30 hari kalender dari 30 November 2026 adalah 30 Desember 2026', function () {
    expect(hariKerja()->tanggalPalingJauh(tgl('2026-11-30'))->toDateString())->toBe('2026-12-30');
});

test('batas hari kerja dan hari kalender dibaca dari Pengaturan', function () {
    $pengaturan = app(Pengaturan::class);
    $pengaturan->ubah([...$pengaturan->semua(), 'batas_hari_kerja' => 1, 'batas_hari_kalender' => 10]);

    expect(hariKerja()->tanggalPalingCepat(tgl('2026-12-04'))->toDateString())->toBe('2026-12-07') // Jumat → Senin
        ->and(hariKerja()->tanggalPalingJauh(tgl('2026-12-04'))->toDateString())->toBe('2026-12-14');
});

test('mengajukan Jumat 4 Desember 2026 paling cepat Selasa 15 Desember 2026', function () {
    expect(hariKerja()->tanggalPalingCepat(tgl('2026-12-04'))->toDateString())->toBe('2026-12-15');
});

test('hari libur yang jatuh di akhir pekan tidak menggeser batas', function () {
    HariLibur::create(['tanggal' => '2026-12-05', 'keterangan' => 'Libur hari Sabtu']);

    expect(hariKerja()->tanggalPalingCepat(tgl('2026-11-30'))->toDateString())->toBe('2026-12-09');
});
