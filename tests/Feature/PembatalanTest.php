<?php

use App\Enums\StatusPeminjaman;
use App\Enums\StatusSesi;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\Sesi;
use App\Models\User;
use App\Services\AlurStatus;
use App\Services\KetersediaanSesi;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00'));
    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi = Sesi::orderBy('urutan')->get();
    $this->pengaju = User::factory()->create();
    $this->teman = User::factory()->create();
    $this->admin = User::factory()->admin()->create();
    $this->alur = app(AlurStatus::class);
});

/** Peminjaman Disetujui milik pengaju + teman, sesi 1 tanggal 10 Des. */
function disetujui(StatusPeminjaman $status = StatusPeminjaman::Disetujui, string $tanggal = '2026-12-10'): Peminjaman
{
    $t = test();
    $p = Peminjaman::create([
        'pengaju_id' => $t->pengaju->id, 'lab_id' => $t->lab->id, 'tanggal' => $tanggal,
        'keperluan' => 'Latihan', 'status' => $status, 'disetujui_pada' => now(),
    ]);
    $p->anggota()->attach([$t->pengaju->id, $t->teman->id]);
    $p->sesi()->attach($t->sesi[0]);
    KunciSesi::create(['lab_id' => $t->lab->id, 'tanggal' => $tanggal, 'sesi_id' => $t->sesi[0]->id, 'peminjaman_id' => $p->id]);

    return $p;
}

function batalkan(Peminjaman $p, array $ubah = [], ?User $oleh = null)
{
    $t = test();

    return $t->actingAs($oleh ?? $t->pengaju)->post(route('pengajuan.ajukan-pembatalan', $p), [
        'alasan' => 'Lomba diundur oleh panitia.',
        'penanggung_jawab' => $p->anggota()->pluck('nim')->all(),
        'setuju' => '1',
        ...$ubah,
    ]);
}

test('mengajukan pembatalan dari Disetujui menghasilkan Pembatalan diajukan dan sesi tetap Dipinjam', function () {
    $p = disetujui();

    batalkan($p)->assertSessionHasNoErrors();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::PembatalanDiajukan)
        ->and($p->fresh()->alasan_batal)->toBe('Lomba diundur oleh panitia.')
        ->and($p->fresh()->pembatalan_diajukan_pada)->not->toBeNull()
        ->and(app(KetersediaanSesi::class)->statusSesi($this->lab, CarbonImmutable::parse('2026-12-10'), $this->sesi[0]))->toBe(StatusSesi::Dipinjam);
});

test('alasan dan persetujuan sanksi wajib', function () {
    $p = disetujui();

    batalkan($p, ['alasan' => ''])->assertSessionHasErrors('alasan');
    batalkan($p, ['setuju' => null])->assertSessionHasErrors('setuju');

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);
});

test('pengajuan pembatalan setelah sesi pertama dimulai ditolak', function () {
    $p = disetujui();
    $this->travelTo(CarbonImmutable::parse('2026-12-10 07:00'));

    batalkan($p)->assertSessionHasErrors('status');
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);
});

test('hanya pengaju yang bisa mengajukan pembatalan', function () {
    $p = disetujui();

    batalkan($p, [], $this->teman)->assertForbidden();
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);
});

test('pembatalan hanya dari Disetujui', function () {
    $p = disetujui(StatusPeminjaman::Ditinjau);

    batalkan($p)->assertSessionHasErrors('status');
});

test('daftar penanggung jawab tidak bisa diubah', function () {
    $p = disetujui();

    batalkan($p, ['penanggung_jawab' => [$this->pengaju->nim]])->assertSessionHasErrors('penanggung_jawab');
    batalkan($p, ['penanggung_jawab' => [$this->pengaju->nim, $this->teman->nim, User::factory()->create()->nim]])->assertSessionHasErrors('penanggung_jawab');

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui);
});

test('konfirmasi dengan sanksi memblokir pengaju dan semua anggota lalu melepas kunci', function () {
    $p = disetujui(StatusPeminjaman::PembatalanDiajukan);
    $bukanAnggota = User::factory()->create();

    $this->actingAs($this->admin)->post(route('admin.pembatalan.konfirmasi', $p), ['sanksi' => '1'])->assertSessionHasNoErrors();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan)
        ->and($p->fresh()->dibatalkan_dengan_sanksi)->toBeTrue()
        ->and(KunciSesi::count())->toBe(0)
        ->and($this->pengaju->fresh()->diblokir_sampai->toDateString())->toBe('2026-12-15')
        ->and($this->teman->fresh()->diblokir_sampai->toDateString())->toBe('2026-12-15')
        ->and($bukanAnggota->fresh()->diblokir_sampai)->toBeNull();
});

test('konfirmasi tanpa sanksi tidak memblokir siapa pun', function () {
    $p = disetujui(StatusPeminjaman::PembatalanDiajukan);

    $this->actingAs($this->admin)->post(route('admin.pembatalan.konfirmasi', $p), ['sanksi' => '0'])->assertSessionHasNoErrors();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan)
        ->and($p->fresh()->dibatalkan_dengan_sanksi)->toBeFalse()
        ->and(KunciSesi::count())->toBe(0)
        ->and($this->pengaju->fresh()->diblokir_sampai)->toBeNull()
        ->and($this->teman->fresh()->diblokir_sampai)->toBeNull();
});

test('konfirmasi hanya untuk Pembatalan diajukan', function () {
    $p = disetujui();

    expect(fn () => $this->alur->konfirmasiPembatalan($p, true))->toThrow(ValidationException::class);
    expect($this->pengaju->fresh()->diblokir_sampai)->toBeNull();
});

test('mahasiswa yang diblokir tetap punya pengajuan lain yang berjalan', function () {
    $lain = disetujui(StatusPeminjaman::Disetujui, '2026-12-11');
    $p = disetujui(StatusPeminjaman::PembatalanDiajukan);

    $this->alur->konfirmasiPembatalan($p, true);

    expect($lain->fresh()->status)->toBe(StatusPeminjaman::Disetujui)
        ->and(KunciSesi::where('peminjaman_id', $lain->id)->count())->toBe(1);
});

test('halaman pembatalan admin menampilkan yang menunggu konfirmasi', function () {
    disetujui(StatusPeminjaman::PembatalanDiajukan);
    disetujui(StatusPeminjaman::Disetujui, '2026-12-11');

    $this->actingAs($this->admin)->get(route('admin.pembatalan.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/pembatalan')->has('pembatalan', 1)->has('pembatalan.0.anggota', 2));

    $this->actingAs($this->pengaju)->get(route('admin.pembatalan.index'))->assertForbidden();
});

test('konfirmasi tanpa memilih sanksi ditolak', function () {
    $p = disetujui(StatusPeminjaman::PembatalanDiajukan);

    $this->actingAs($this->admin)->post(route('admin.pembatalan.konfirmasi', $p), [])->assertSessionHasErrors('sanksi');
    expect($p->fresh()->status)->toBe(StatusPeminjaman::PembatalanDiajukan);
});

test('daftar pembatalan menaruh yang paling lama menunggu di atas', function () {
    $baru = disetujui(StatusPeminjaman::PembatalanDiajukan, '2026-12-10');
    $lama = disetujui(StatusPeminjaman::PembatalanDiajukan, '2026-12-11');
    $baru->update(['pembatalan_diajukan_pada' => now()]);
    $lama->update(['pembatalan_diajukan_pada' => now()->subHour()]);

    $this->actingAs($this->admin)->get(route('admin.pembatalan.index'))
        ->assertInertia(fn (Assert $page) => $page->where('pembatalan.0.id', $lama->id));
});

test('mahasiswa tidak bisa mengonfirmasi pembatalan', function () {
    $p = disetujui(StatusPeminjaman::PembatalanDiajukan);

    $this->actingAs($this->pengaju)->post(route('admin.pembatalan.konfirmasi', $p), ['sanksi' => false])->assertForbidden();
    expect($p->fresh()->status)->toBe(StatusPeminjaman::PembatalanDiajukan);
});
