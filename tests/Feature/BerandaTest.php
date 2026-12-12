<?php

use App\Enums\StatusPeminjaman;
use App\Models\JadwalRutin;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\PenutupanLab;
use App\Models\Sesi;
use App\Models\User;
use App\Services\Sanksi;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-10 10:00'));
    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi = Sesi::orderBy('urutan')->first();
    $this->mhs = User::factory()->create();
    $this->admin = User::factory()->admin()->create();
});

function pinjamanBeranda(StatusPeminjaman $status, string $tanggal, ?User $pengaju = null, array $anggota = []): Peminjaman
{
    $t = test();
    $pengaju ??= $t->mhs;
    $p = Peminjaman::create([
        'pengaju_id' => $pengaju->id, 'lab_id' => $t->lab->id, 'tanggal' => $tanggal,
        'keperluan' => 'Latihan', 'status' => $status,
    ]);
    $p->anggota()->attach(array_unique([$pengaju->id, ...array_map(fn (User $u) => $u->id, $anggota)]));
    $p->sesi()->attach($t->sesi);

    return $p;
}

test('beranda mahasiswa menampilkan pengajuan aktif miliknya, termasuk sebagai anggota', function () {
    $menunggu = pinjamanBeranda(StatusPeminjaman::Menunggu, '2026-12-21');
    $sebagaiAnggota = pinjamanBeranda(StatusPeminjaman::Disetujui, '2026-12-22', User::factory()->create(), [$this->mhs]);
    pinjamanBeranda(StatusPeminjaman::Disetujui, '2026-12-09'); // sudah lewat
    pinjamanBeranda(StatusPeminjaman::Ditolak, '2026-12-23');
    pinjamanBeranda(StatusPeminjaman::Menunggu, '2026-12-24', User::factory()->create()); // milik orang lain

    $this->actingAs($this->mhs)->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/beranda')
            ->has('aktif', 2)
            ->where('aktif.0.id', $menunggu->id)
            ->where('aktif.1.id', $sebagaiAnggota->id)
            ->where('kuota', ['terpakai' => 1, 'maks' => 2])
            ->where('blokir', null));
});

test('beranda mahasiswa yang diblokir menampilkan tanggal berakhir dan alasannya', function () {
    app(Sanksi::class)->blokir($this->mhs, 30, 'Tidak hadir pada peminjaman #9.');

    $this->actingAs($this->mhs)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/beranda')
            ->where('blokir.sampai', '2027-01-09 10:00:00')
            ->where('blokir.alasan', 'Tidak hadir pada peminjaman #9.'));

    $this->travelTo(CarbonImmutable::parse('2027-01-09 10:00:01'));

    $this->actingAs($this->mhs)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('blokir', null));
});

test('beranda admin menampilkan jumlah pengajuan Menunggu, pembatalan, dan peminjaman hari ini', function () {
    pinjamanBeranda(StatusPeminjaman::Menunggu, '2026-12-21');
    pinjamanBeranda(StatusPeminjaman::Menunggu, '2026-12-22');
    pinjamanBeranda(StatusPeminjaman::Ditinjau, '2026-12-22');
    pinjamanBeranda(StatusPeminjaman::PembatalanDiajukan, '2026-12-23');
    pinjamanBeranda(StatusPeminjaman::Disetujui, '2026-12-10');
    pinjamanBeranda(StatusPeminjaman::Disetujui, '2026-12-11');
    pinjamanBeranda(StatusPeminjaman::Selesai, '2026-12-10');

    $this->actingAs($this->admin)->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/beranda')
            ->where('jumlah', ['menunggu' => 2, 'ditinjau' => 1, 'pembatalan' => 1, 'hariIni' => 1])
            ->has('perluTindakan', 3)
            ->has('hariIni', 1));
});

test('beranda mahasiswa menampilkan jadwal terdekat per lab aktif tanpa lab nonaktif', function () {
    Lab::create([
        'nama' => 'Lab Nonaktif',
        'kapasitas' => 30,
        'hari_operasional' => [1, 2, 3, 4, 5],
        'aktif' => false,
    ]);

    // 2026-12-10 (Kamis) + 7 hari kerja = 2026-12-21 (Senin)
    $this->actingAs($this->mhs)->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/beranda')
            ->has('jadwalTerdekat', 1)
            ->where('jadwalTerdekat.0.lab.id', $this->lab->id)
            ->where('jadwalTerdekat.0.lab.nama', 'Lab Komputer 1')
            ->where('jadwalTerdekat.0.lab.kapasitas', 40)
            ->where('jadwalTerdekat.0.tanggal', '2026-12-21')
            ->where('jadwalTerdekat.0.minggu', '2026-12-21')
            ->has('jadwalTerdekat.0.sesiKosong', 4));
});

test('jadwal terdekat melewati hari tutup, menyaring sesi tidak kosong, dan urut tanggal terdekat', function () {
    $labDua = Lab::create([
        'nama' => 'Lab Komputer 2',
        'kapasitas' => 35,
        'hari_operasional' => [1, 2, 3, 4, 5],
    ]);

    // Lab Komputer 1 ditutup pada 2026-12-21, sehingga slot kosong terdekatnya maju ke 2026-12-22
    PenutupanLab::create([
        'lab_id' => $this->lab->id,
        'tanggal' => '2026-12-21',
        'alasan' => 'Perawatan jaringan',
    ]);

    $semuaSesi = Sesi::orderBy('urutan')->get();

    // Pada 2026-12-22, Sesi 1 dikunci peminjaman orang lain, Sesi 2 dipakai jadwal rutin
    $pinjamLain = pinjamanBeranda(StatusPeminjaman::Disetujui, '2026-12-22', User::factory()->create());
    KunciSesi::create([
        'lab_id' => $this->lab->id,
        'tanggal' => '2026-12-22',
        'sesi_id' => $semuaSesi[0]->id,
        'peminjaman_id' => $pinjamLain->id,
    ]);
    JadwalRutin::create([
        'lab_id' => $this->lab->id,
        'sesi_id' => $semuaSesi[1]->id,
        'hari' => 2, // Selasa
        'berlaku_mulai' => '2026-12-01',
        'berlaku_sampai' => '2026-12-31',
        'keterangan' => 'Praktikum Basis Data',
    ]);

    $this->actingAs($this->mhs)->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/beranda')
            ->has('jadwalTerdekat', 2)
            ->where('jadwalTerdekat.0.lab.id', $labDua->id)
            ->where('jadwalTerdekat.0.tanggal', '2026-12-21')
            ->has('jadwalTerdekat.0.sesiKosong', 4)
            ->where('jadwalTerdekat.1.lab.id', $this->lab->id)
            ->where('jadwalTerdekat.1.tanggal', '2026-12-22')
            ->where('jadwalTerdekat.1.minggu', '2026-12-21')
            ->has('jadwalTerdekat.1.sesiKosong', 2)
            ->where('jadwalTerdekat.1.sesiKosong.0.id', $semuaSesi[2]->id)
            ->where('jadwalTerdekat.1.sesiKosong.1.id', $semuaSesi[3]->id));
});

test('lab tanpa sesi kosong di rentang peminjaman tidak muncul di jadwal terdekat', function () {
    // Lab Komputer 1 hanya buka hari Sabtu & Minggu, tapi semua sesi ditutup lewat hari operasional kosong
    $this->lab->update(['hari_operasional' => []]);

    $this->actingAs($this->mhs)->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/beranda')
            ->has('jadwalTerdekat', 0));
});

test('beranda admin hanya menampilkan lima pengajuan terlama yang perlu ditindak', function () {
    $terlama = pinjamanBeranda(StatusPeminjaman::Menunggu, '2026-12-21');
    foreach (range(1, 5) as $i) {
        $this->travel(1)->minutes();
        pinjamanBeranda(StatusPeminjaman::Menunggu, '2026-12-22');
    }

    $this->actingAs($this->admin)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->has('perluTindakan', 5)->where('perluTindakan.0.id', $terlama->id));
});

test('beranda mahasiswa menampilkan tanggal paling cepat bisa meminjam', function () {
    $this->actingAs($this->mhs)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/beranda')->where('palingCepat', '2026-12-21'));
});
