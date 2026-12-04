<?php

use App\Enums\StatusPeminjaman;
use App\Models\Lab;
use App\Models\Peminjaman;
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
