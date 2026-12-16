<?php

use App\Enums\StatusPeminjaman;
use App\Enums\StatusSesi;
use App\Models\HariLibur;
use App\Models\JadwalRutin;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\PenutupanLab;
use App\Models\Sesi;
use App\Models\User;
use App\Services\KetersediaanSesi;
use App\Services\Sanksi;
use Carbon\CarbonImmutable;
use Illuminate\Database\UniqueConstraintViolationException;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi1 = Sesi::firstWhere('urutan', 1);
    $this->sesi2 = Sesi::firstWhere('urutan', 2);
    $this->rabu = CarbonImmutable::parse('2026-12-09'); // Rabu
});

function statusDi(Lab $lab, CarbonImmutable $tanggal, Sesi $sesi): StatusSesi
{
    return app(KetersediaanSesi::class)->statusSesi($lab, $tanggal, $sesi);
}

/** Peminjaman berstatus tertentu yang mengunci sesi itu. */
function kunciOleh(StatusPeminjaman $status, Lab $lab, CarbonImmutable $tanggal, Sesi $sesi, ?User $pengaju = null): Peminjaman
{
    $peminjaman = Peminjaman::create([
        'pengaju_id' => ($pengaju ?? User::factory()->create())->id,
        'lab_id' => $lab->id,
        'tanggal' => $tanggal->toDateString(),
        'keperluan' => 'Latihan lomba',
        'status' => $status,
    ]);
    $peminjaman->sesi()->attach($sesi);
    KunciSesi::create(['lab_id' => $lab->id, 'tanggal' => $tanggal->toDateString(), 'sesi_id' => $sesi->id, 'peminjaman_id' => $peminjaman->id]);

    return $peminjaman;
}

test('sesi tanpa apa pun berstatus Kosong', function () {
    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Kosong);
});

test('hari libur, penutupan lab, di luar hari operasional, dan lab nonaktif berstatus Ditutup', function () {
    HariLibur::create(['tanggal' => '2026-12-09', 'keterangan' => 'Libur']);
    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Ditutup);

    PenutupanLab::create(['lab_id' => $this->lab->id, 'tanggal' => '2026-12-10', 'alasan' => 'Perbaikan']);
    expect(statusDi($this->lab, $this->rabu->addDay(), $this->sesi1))->toBe(StatusSesi::Ditutup);

    expect(statusDi($this->lab, CarbonImmutable::parse('2026-12-12'), $this->sesi1))->toBe(StatusSesi::Ditutup); // Sabtu

    $this->lab->update(['aktif' => false]);
    expect(statusDi($this->lab, CarbonImmutable::parse('2026-12-08'), $this->sesi1))->toBe(StatusSesi::Ditutup);
});

test('penutupan lab lain tidak memengaruhi lab ini', function () {
    $labLain = Lab::create(['nama' => 'Lab Lain', 'kapasitas' => 10, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    PenutupanLab::create(['lab_id' => $labLain->id, 'tanggal' => '2026-12-09', 'alasan' => 'Perbaikan']);

    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Kosong);
});

test('jadwal rutin yang berlaku membuat sesi Terpakai, di luar rentangnya tidak berpengaruh', function () {
    JadwalRutin::create([
        'lab_id' => $this->lab->id, 'hari' => 3, 'sesi_id' => $this->sesi1->id,
        'keterangan' => 'Praktikum', 'berlaku_mulai' => '2026-09-01', 'berlaku_sampai' => '2026-12-31',
    ]);

    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Terpakai)
        ->and(statusDi($this->lab, $this->rabu, $this->sesi2))->toBe(StatusSesi::Kosong)
        ->and(statusDi($this->lab, $this->rabu->addDay(), $this->sesi1))->toBe(StatusSesi::Kosong) // Kamis
        ->and(statusDi($this->lab, CarbonImmutable::parse('2027-01-06'), $this->sesi1))->toBe(StatusSesi::Kosong); // Rabu setelah berakhir
});

test('kunci milik peminjaman Disetujui atau Pembatalan diajukan membuat sesi Dipinjam', function (StatusPeminjaman $status) {
    kunciOleh($status, $this->lab, $this->rabu, $this->sesi1);

    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Dipinjam)
        ->and(statusDi($this->lab, $this->rabu, $this->sesi2))->toBe(StatusSesi::Kosong);
})->with([StatusPeminjaman::Disetujui, StatusPeminjaman::PembatalanDiajukan]);

test('kunci milik peminjaman Menunggu atau Ditinjau membuat sesi Diajukan', function (StatusPeminjaman $status) {
    kunciOleh($status, $this->lab, $this->rabu, $this->sesi1);

    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Diajukan);
})->with([StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau]);

test('urutan prioritas: Ditutup, lalu Terpakai, lalu Dipinjam', function () {
    JadwalRutin::create([
        'lab_id' => $this->lab->id, 'hari' => 3, 'sesi_id' => $this->sesi1->id,
        'keterangan' => 'Praktikum', 'berlaku_mulai' => '2026-09-01', 'berlaku_sampai' => '2026-12-31',
    ]);
    kunciOleh(StatusPeminjaman::Disetujui, $this->lab, $this->rabu, $this->sesi1);
    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Terpakai);

    HariLibur::create(['tanggal' => '2026-12-09', 'keterangan' => 'Libur']);
    expect(statusDi($this->lab, $this->rabu, $this->sesi1))->toBe(StatusSesi::Ditutup);
});

test('status peminjaman tahu mana yang mengunci sesi dan mana yang dihitung aktif', function () {
    $mengunci = collect(StatusPeminjaman::cases())->filter->mengunciSesi()->values()->all();
    $aktif = collect(StatusPeminjaman::cases())->filter->dihitungAktif()->values()->all();

    expect(StatusPeminjaman::cases())->toHaveCount(9)
        ->and($mengunci)->toBe([StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau, StatusPeminjaman::Disetujui, StatusPeminjaman::PembatalanDiajukan])
        ->and($aktif)->toBe([StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau, StatusPeminjaman::Disetujui])
        ->and(StatusPeminjaman::PembatalanDiajukan->label())->toBe('Pembatalan diajukan')
        ->and(StatusPeminjaman::TidakHadir->label())->toBe('Tidak Hadir');
});

test('satu sesi hanya bisa punya satu kunci', function () {
    kunciOleh(StatusPeminjaman::Menunggu, $this->lab, $this->rabu, $this->sesi1);
    kunciOleh(StatusPeminjaman::Menunggu, $this->lab, $this->rabu, $this->sesi1);
})->throws(UniqueConstraintViolationException::class);

test('jadwal mingguan berisi status setiap hari operasional dan sesi', function () {
    kunciOleh(StatusPeminjaman::Menunggu, $this->lab, $this->rabu, $this->sesi2);

    $jadwal = app(KetersediaanSesi::class)->jadwalMingguan($this->lab, CarbonImmutable::parse('2026-12-07'));

    expect(array_keys($jadwal))->toBe(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'])
        ->and($jadwal['2026-12-09'][$this->sesi2->id])->toBe(StatusSesi::Diajukan)
        ->and($jadwal['2026-12-09'][$this->sesi1->id])->toBe(StatusSesi::Kosong)
        ->and($jadwal['2026-12-12'][$this->sesi1->id])->toBe(StatusSesi::Ditutup);
});

test('mahasiswa melihat jadwal lab tanpa nama maupun NIM peminjam lain', function () {
    $lain = User::factory()->create(['name' => 'Rahasia Peminjam', 'nim' => '235150299999999']);
    kunciOleh(StatusPeminjaman::Disetujui, $this->lab, $this->rabu, $this->sesi1, $lain);

    $respons = $this->actingAs(User::factory()->create())
        ->get(route('jadwal', ['lab' => $this->lab->id, 'minggu' => '2026-12-09']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('mahasiswa/jadwal')
            ->where('labDipilih.id', $this->lab->id)
            ->where('senin', '2026-12-07')
            ->where('jadwal.2026-12-09.'.$this->sesi1->id, 'dipinjam')
            ->has('sesi', 4));

    expect($respons->getContent())->not->toContain('Rahasia Peminjam')->not->toContain('235150299999999');
});

test('lab nonaktif tidak muncul di pilihan jadwal mahasiswa', function () {
    Lab::create(['nama' => 'Lab Tutup', 'kapasitas' => 10, 'hari_operasional' => [1], 'aktif' => false]);

    $this->actingAs(User::factory()->create())
        ->get(route('jadwal'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('lab', 1)
            ->where('lab.0.nama', 'Lab Komputer 1'));
});

test('admin tidak membuka jadwal mahasiswa', function () {
    $this->actingAs(User::factory()->admin()->create())->get(route('jadwal'))->assertForbidden();
});

test('jadwal lab mengirim status blokir null untuk mahasiswa yang tidak diblokir', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('jadwal'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('mahasiswa/jadwal')
            ->where('blokir', null));
});

test('jadwal lab mengirim informasi blokir untuk mahasiswa yang sedang diblokir hingga masa blokir habis', function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-10 10:00'));
    $mhs = User::factory()->create();
    app(Sanksi::class)->blokir($mhs, 14, 'Pembatalan setelah disetujui pada peminjaman #5.');

    $this->actingAs($mhs)
        ->get(route('jadwal'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('mahasiswa/jadwal')
            ->where('blokir.sampai', '2026-12-24 10:00:00')
            ->where('blokir.alasan', 'Pembatalan setelah disetujui pada peminjaman #5.'));

    $this->travelTo(CarbonImmutable::parse('2026-12-24 10:00:01'));

    $this->actingAs($mhs)
        ->get(route('jadwal'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('mahasiswa/jadwal')
            ->where('blokir', null));
});

test('tanpa pilihan lab, jadwal memakai lab aktif pertama menurut nama', function () {
    $labA = Lab::create(['nama' => 'Lab A', 'kapasitas' => 20, 'hari_operasional' => [1, 2, 3, 4, 5]]);

    $this->actingAs(User::factory()->create())->get(route('jadwal'))
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/jadwal')->where('labDipilih.id', $labA->id));
});

test('tanggal minggu di tengah pekan dibulatkan ke hari Senin', function () {
    $this->actingAs(User::factory()->create())->get(route('jadwal', ['minggu' => '2026-12-10']))
        ->assertInertia(fn (Assert $page) => $page->where('senin', '2026-12-07'));
});

test('jadwal lab mengirim batas tanggal dan maksimal sesi dari Pengaturan', function () {
    $this->travelTo(CarbonImmutable::parse('2026-11-30 10:00'));

    $this->actingAs(User::factory()->create())->get(route('jadwal'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('palingCepat', '2026-12-09')
            ->where('palingJauh', '2026-12-30')
            ->where('maksSesi', 3));
});

test('format tanggal minggu yang salah ditolak', function () {
    $this->actingAs(User::factory()->create())->get(route('jadwal', ['minggu' => '10/12/2026']))
        ->assertSessionHasErrors('minggu');
});

test('memilih lab nonaktif lewat alamat jatuh ke lab aktif pertama', function () {
    $nonaktif = Lab::create(['nama' => 'Lab 0 Rusak', 'kapasitas' => 20, 'hari_operasional' => [1, 2, 3, 4, 5], 'aktif' => false]);

    $this->actingAs(User::factory()->create())->get(route('jadwal', ['lab' => $nonaktif->id]))
        ->assertInertia(fn (Assert $page) => $page->where('labDipilih.id', $this->lab->id));
});

test('tanpa lab aktif, halaman jadwal tetap terbuka dengan jadwal kosong', function () {
    $this->lab->update(['aktif' => false]);

    $this->actingAs(User::factory()->create())->get(route('jadwal'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('labDipilih', null)->where('jadwal', []));
});

test('lab yang buka hari Sabtu menampilkan sesi Sabtu sebagai Kosong', function () {
    $this->lab->update(['hari_operasional' => [1, 2, 3, 4, 5, 6]]);

    $jadwal = app(KetersediaanSesi::class)->jadwalMingguan($this->lab->fresh(), CarbonImmutable::parse('2026-12-07'));

    expect($jadwal['2026-12-12'][$this->sesi1->id])->toBe(StatusSesi::Kosong)
        ->and($jadwal['2026-12-13'][$this->sesi1->id])->toBe(StatusSesi::Ditutup);
});
