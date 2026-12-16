<?php

use App\Enums\StatusPeminjaman;
use App\Models\HariLibur;
use App\Models\JadwalRutin;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\PenutupanLab;
use App\Models\Sesi;
use App\Models\User;
use App\Services\AlurStatus;
use App\Services\KetersediaanSesi;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-10 10:00')); // Kamis
    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi = Sesi::orderBy('urutan')->get();
    $this->pengaju = User::factory()->create();
    $this->teman = User::factory()->create();
    $this->admin = User::factory()->admin()->create();
    $this->alur = app(AlurStatus::class);
});

/** Peminjaman dengan kunci sesinya; default Disetujui untuk hari ini sesi 1–2. */
function pinjamanHariH(StatusPeminjaman $status = StatusPeminjaman::Disetujui, string $tanggal = '2026-12-10', ?array $sesi = null): Peminjaman
{
    $t = test();
    $p = Peminjaman::create([
        'pengaju_id' => $t->pengaju->id,
        'lab_id' => $t->lab->id,
        'tanggal' => $tanggal,
        'keperluan' => 'Latihan lomba',
        'status' => $status,
    ]);
    $p->anggota()->attach([$t->pengaju->id, $t->teman->id]);

    foreach ($sesi ?? [$t->sesi[0], $t->sesi[1]] as $s) {
        $p->sesi()->attach($s);
        KunciSesi::create(['lab_id' => $t->lab->id, 'tanggal' => $tanggal, 'sesi_id' => $s->id, 'peminjaman_id' => $p->id]);
    }

    return $p;
}

test('halaman hari ini hanya menampilkan peminjaman Disetujui hari ini, dan yang lewat belum ditandai', function () {
    $hariIni = pinjamanHariH();
    pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-11');
    pinjamanHariH(StatusPeminjaman::Menunggu, '2026-12-10', [$this->sesi[2]]);
    $kemarin = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-09');
    pinjamanHariH(StatusPeminjaman::Selesai, '2026-12-08');

    $this->actingAs($this->admin)->get(route('admin.hari-ini'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/hari-ini')
            ->has('hariIni', 1)->where('hariIni.0.id', $hariIni->id)
            ->has('belumDitandai', 1)->where('belumDitandai.0.id', $kemarin->id));

    $this->actingAs($this->pengaju)->get(route('admin.hari-ini'))->assertForbidden();
});

test('dengan jam server UTC, "hari ini" mengikuti tanggal WIB', function () {
    $hariIni = pinjamanHariH();
    $this->travelTo(CarbonImmutable::parse('2026-12-09 17:30:00', 'UTC')); // 10 Des 00.30 WIB

    $this->actingAs($this->admin)->get(route('admin.hari-ini'))
        ->assertInertia(fn (Assert $page) => $page->where('tanggal', '2026-12-10')->where('hariIni.0.id', $hariIni->id));
});

test('admin menandai Selesai setelah sesi dimulai', function () {
    $p = pinjamanHariH();

    $this->actingAs($this->admin)->post(route('admin.hari-ini.selesai', $p))->assertSessionHasNoErrors();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Selesai)
        ->and($p->fresh()->selesai_pada)->not->toBeNull()
        ->and($this->pengaju->fresh()->diblokir_sampai)->toBeNull();
});

test('Selesai sebelum sesi pertama dimulai ditolak', function () {
    $p = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-10', [$this->sesi[2]]); // 12.30

    expect(fn () => $this->alur->tandaiSelesai($p))->toThrow(ValidationException::class);
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);
});

test('Tidak Hadir sebelum sesi terakhir berakhir ditolak', function () {
    $p = pinjamanHariH(); // sesi 2 berakhir 12.00

    $this->actingAs($this->admin)->post(route('admin.hari-ini.tidak-hadir', $p))->assertSessionHasErrors('status');
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);
});

test('Tidak Hadir memblokir pengaju dan semua anggota selama 30 hari', function () {
    $p = pinjamanHariH();
    $orangLain = User::factory()->create();
    $this->travelTo(CarbonImmutable::parse('2026-12-10 12:00'));

    $this->alur->tandaiTidakHadir($p);

    expect($p->fresh()->status)->toBe(StatusPeminjaman::TidakHadir)
        ->and($p->fresh()->tidak_hadir_pada)->not->toBeNull()
        ->and($this->pengaju->fresh()->diblokir_sampai->toDateTimeString())->toBe('2027-01-09 12:00:00')
        ->and($this->teman->fresh()->diblokir_sampai->toDateTimeString())->toBe('2027-01-09 12:00:00')
        ->and($orangLain->fresh()->diblokir_sampai)->toBeNull();
});

test('hanya peminjaman Disetujui yang bisa ditandai', function (Closure $aksi) {
    $p = pinjamanHariH(StatusPeminjaman::Ditinjau);
    $this->travelTo(CarbonImmutable::parse('2026-12-10 13:00'));

    expect(fn () => $aksi($this->alur, $p))->toThrow(ValidationException::class);
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Ditinjau);
})->with([
    'Selesai' => [fn ($alur, $p) => $alur->tandaiSelesai($p)],
    'Tidak Hadir' => [fn ($alur, $p) => $alur->tandaiTidakHadir($p)],
]);

test('peminjamanBentrok menemukan peminjaman aktif yang tertimpa penutupan, libur, atau jadwal rutin', function () {
    $kena = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-17'); // Kamis
    pinjamanHariH(StatusPeminjaman::Dibatalkan, '2026-12-18');
    $labLain = Lab::create(['nama' => 'Lab Lain', 'kapasitas' => 10, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $layanan = app(KetersediaanSesi::class);
    $id = fn ($hasil) => $hasil->pluck('id')->all();

    expect($id($layanan->peminjamanBentrok(new PenutupanLab(['lab_id' => $this->lab->id, 'tanggal' => '2026-12-17']))))->toBe([$kena->id])
        ->and($id($layanan->peminjamanBentrok(new PenutupanLab(['lab_id' => $labLain->id, 'tanggal' => '2026-12-17']))))->toBe([])
        ->and($id($layanan->peminjamanBentrok(new HariLibur(['tanggal' => '2026-12-17']))))->toBe([$kena->id])
        ->and($id($layanan->peminjamanBentrok(new JadwalRutin([
            'lab_id' => $this->lab->id, 'hari' => 4, 'sesi_id' => $this->sesi[1]->id,
            'berlaku_mulai' => '2026-12-01', 'berlaku_sampai' => '2026-12-31',
        ]))))->toBe([$kena->id])
        ->and($id($layanan->peminjamanBentrok(new JadwalRutin([
            'lab_id' => $this->lab->id, 'hari' => 4, 'sesi_id' => $this->sesi[3]->id,
            'berlaku_mulai' => '2026-12-01', 'berlaku_sampai' => '2026-12-31',
        ]))))->toBe([]);
});

test('menyimpan penutupan lab pada tanggal yang punya peminjaman Disetujui menampilkan peminjaman itu', function () {
    $kena = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-17');

    $this->actingAs($this->admin)->post(route('admin.penutupan.store'), [
        'lab_id' => $this->lab->id, 'tanggal' => '2026-12-17', 'alasan' => 'AC rusak',
    ])->assertSessionHasNoErrors();

    expect(collect(session('inertia.flash_data')['bentrok'])->pluck('id')->all())->toBe([$kena->id]);
});

test('pembatalan oleh admin wajib beralasan, tanpa sanksi, dan melepas kunci', function () {
    $p = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-17');

    $this->actingAs($this->admin)->post(route('admin.pengajuan.batalkan', $p), ['alasan' => ''])->assertSessionHasErrors('alasan');
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);

    $this->actingAs($this->admin)->post(route('admin.pengajuan.batalkan', $p), ['alasan' => 'Lab dipakai ujian'])->assertSessionHasNoErrors();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan)
        ->and($p->fresh()->alasan_batal)->toBe('Lab dipakai ujian')
        ->and($p->fresh()->dibatalkan_oleh_admin)->toBeTrue()
        ->and(KunciSesi::count())->toBe(0)
        ->and($this->pengaju->fresh()->diblokir_sampai)->toBeNull()
        ->and($this->teman->fresh()->diblokir_sampai)->toBeNull();
});

test('admin tidak bisa membatalkan peminjaman yang sudah selesai', function () {
    $p = pinjamanHariH(StatusPeminjaman::Selesai);

    expect(fn () => $this->alur->batalkanOlehAdmin($p, 'Alasan'))->toThrow(ValidationException::class);
});

test('admin bisa membatalkan pengajuan yang masih Menunggu tanpa sanksi', function () {
    $p = pinjamanHariH(StatusPeminjaman::Menunggu, '2026-12-21');

    $this->alur->batalkanOlehAdmin($p, 'Lab dipakai ujian susulan.');

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan)
        ->and($p->fresh()->dibatalkan_oleh_admin)->toBeTrue()
        ->and($p->fresh()->dibatalkan_dengan_sanksi)->toBeFalse()
        ->and($this->pengaju->fresh()->diblokir_sampai)->toBeNull()
        ->and(KunciSesi::count())->toBe(0);
});

test('admin tidak bisa membatalkan pengajuan yang sudah Ditolak', function () {
    $p = pinjamanHariH(StatusPeminjaman::Ditolak, '2026-12-21');

    expect(fn () => $this->alur->batalkanOlehAdmin($p, 'Alasan'))->toThrow(ValidationException::class);
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Ditolak);
});

test('peminjaman hari ini diurutkan menurut jam mulai', function () {
    pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-10', [$this->sesi[2]]);
    $pagi = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-10', [$this->sesi[0]]);

    $this->actingAs($this->admin)->get(route('admin.hari-ini'))
        ->assertInertia(fn (Assert $page) => $page->component('admin/hari-ini')->where('hariIni.0.id', $pagi->id));
});

test('mahasiswa tidak bisa membuka halaman hari ini atau menandai peminjaman', function () {
    $p = pinjamanHariH();

    $this->actingAs($this->pengaju)->get(route('admin.hari-ini'))->assertForbidden();
    $this->actingAs($this->pengaju)->post(route('admin.hari-ini.selesai', $p))->assertForbidden();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);
});

test('admin menandai Selesai lewat halaman dan waktunya tercatat', function () {
    $p = pinjamanHariH();

    $this->actingAs($this->admin)->post(route('admin.hari-ini.selesai', $p))->assertSessionHasNoErrors();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Selesai)
        ->and($p->fresh()->selesai_pada->toDateTimeString())->toBe('2026-12-10 10:00:00');
});

test('admin menandai Tidak Hadir lewat halaman setelah sesi terakhir berakhir', function () {
    $p = pinjamanHariH();
    $this->travelTo(CarbonImmutable::parse('2026-12-10 12:01'));

    $this->actingAs($this->admin)->post(route('admin.hari-ini.tidak-hadir', $p))->assertSessionHasNoErrors();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::TidakHadir)
        ->and($p->fresh()->tidak_hadir_pada)->not->toBeNull()
        ->and($this->teman->fresh()->diblokir_sampai)->not->toBeNull();
});

test('menyimpan hari libur pada tanggal yang punya peminjaman aktif menampilkan peminjaman itu', function () {
    $kena = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-17');

    $this->actingAs($this->admin)->post(route('admin.libur.store'), ['tanggal' => '2026-12-17', 'keterangan' => 'Libur mendadak'])
        ->assertSessionHasNoErrors();

    expect(collect(session('inertia.flash_data')['bentrok'])->pluck('id')->all())->toBe([$kena->id]);
});

test('menyimpan jadwal rutin yang menimpa peminjaman aktif menampilkan peminjaman itu', function () {
    $kena = pinjamanHariH(StatusPeminjaman::Disetujui, '2026-12-17'); // Kamis, sesi 1–2

    $this->actingAs($this->admin)->post(route('admin.jadwal-rutin.store'), [
        'lab_id' => $this->lab->id, 'hari' => 4, 'sesi_id' => $this->sesi[0]->id,
        'keterangan' => 'Praktikum pengganti', 'berlaku_mulai' => '2026-12-14', 'berlaku_sampai' => '2026-12-31',
    ])->assertSessionHasNoErrors();

    expect(collect(session('inertia.flash_data')['bentrok'])->pluck('id')->all())->toBe([$kena->id]);
});
