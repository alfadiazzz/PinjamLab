<?php

use App\Models\HariLibur;
use App\Models\JadwalRutin;
use App\Models\Lab;
use App\Models\PenutupanLab;
use App\Models\Sesi;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi = Sesi::firstWhere('urutan', 1);
});

function jadwalSah(array $ubah = []): array
{
    return [
        'lab_id' => test()->lab->id,
        'hari' => 3,
        'sesi_id' => test()->sesi->id,
        'keterangan' => 'Praktikum Basis Data',
        'berlaku_mulai' => '2026-09-01',
        'berlaku_sampai' => '2026-12-31',
        ...$ubah,
    ];
}

test('admin bisa menambah jadwal rutin', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.jadwal-rutin.store'), jadwalSah())
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.jadwal-rutin.index'));

    $jadwal = JadwalRutin::sole();
    expect($jadwal->hari)->toBe(3)
        ->and($jadwal->keterangan)->toBe('Praktikum Basis Data')
        ->and($jadwal->berlaku_sampai->toDateString())->toBe('2026-12-31');
});

test('berlaku sampai tidak boleh sebelum berlaku mulai', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.jadwal-rutin.store'), jadwalSah(['berlaku_mulai' => '2026-12-01', 'berlaku_sampai' => '2026-11-30']))
        ->assertSessionHasErrors('berlaku_sampai');

    expect(JadwalRutin::count())->toBe(0);
});

test('jadwal rutin ganda untuk lab, hari, dan sesi yang sama dalam rentang tumpang tindih ditolak', function () {
    JadwalRutin::create(jadwalSah());

    $this->actingAs($this->admin)
        ->post(route('admin.jadwal-rutin.store'), jadwalSah(['keterangan' => 'Lain', 'berlaku_mulai' => '2026-12-01', 'berlaku_sampai' => '2027-01-31']))
        ->assertSessionHasErrors('sesi_id');

    expect(JadwalRutin::count())->toBe(1);
});

test('jadwal rutin di rentang yang tidak tumpang tindih, hari lain, atau sesi lain diterima', function (array $ubah) {
    JadwalRutin::create(jadwalSah());

    $this->actingAs($this->admin)
        ->post(route('admin.jadwal-rutin.store'), jadwalSah($ubah))
        ->assertSessionHasNoErrors();

    expect(JadwalRutin::count())->toBe(2);
})->with([
    'semester berikutnya' => [['berlaku_mulai' => '2027-01-01', 'berlaku_sampai' => '2027-06-30']],
    'hari lain' => [['hari' => 4]],
    'sesi lain' => [fn () => ['sesi_id' => Sesi::firstWhere('urutan', 2)->id]],
]);

test('data jadwal rutin yang tidak sah ditolak', function (array $ubah, string $kunci) {
    $this->actingAs($this->admin)
        ->post(route('admin.jadwal-rutin.store'), jadwalSah($ubah))
        ->assertSessionHasErrors($kunci);
})->with([
    'lab tidak ada' => [['lab_id' => 999], 'lab_id'],
    'sesi tidak ada' => [['sesi_id' => 999], 'sesi_id'],
    'hari di luar 1-7' => [['hari' => 8], 'hari'],
    'keterangan kosong' => [['keterangan' => ''], 'keterangan'],
]);

test('admin bisa menghapus jadwal rutin', function () {
    $jadwal = JadwalRutin::create(jadwalSah());

    $this->actingAs($this->admin)->delete(route('admin.jadwal-rutin.destroy', $jadwal))->assertRedirect();

    expect(JadwalRutin::count())->toBe(0);
});

test('admin bisa menutup lab pada tanggal tertentu dan menghapusnya', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.penutupan.store'), ['lab_id' => $this->lab->id, 'tanggal' => '2026-12-15', 'alasan' => 'Perbaikan AC'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.kalender.index'));

    $penutupan = PenutupanLab::sole();
    expect($penutupan->tanggal->toDateString())->toBe('2026-12-15');

    $this->actingAs($this->admin)->delete(route('admin.penutupan.destroy', $penutupan))->assertRedirect();
    expect(PenutupanLab::count())->toBe(0);
});

test('penutupan ganda untuk lab dan tanggal yang sama ditolak', function () {
    PenutupanLab::create(['lab_id' => $this->lab->id, 'tanggal' => '2026-12-15', 'alasan' => 'Ujian']);

    $this->actingAs($this->admin)
        ->post(route('admin.penutupan.store'), ['lab_id' => $this->lab->id, 'tanggal' => '2026-12-15', 'alasan' => 'Lagi'])
        ->assertSessionHasErrors('tanggal');
});

test('admin bisa mencatat hari libur dan menghapusnya', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.libur.store'), ['tanggal' => '2026-12-25', 'keterangan' => 'Natal'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.kalender.index'));

    $libur = HariLibur::sole();

    $this->actingAs($this->admin)
        ->post(route('admin.libur.store'), ['tanggal' => '2026-12-25', 'keterangan' => 'Ganda'])
        ->assertSessionHasErrors('tanggal');

    $this->actingAs($this->admin)->delete(route('admin.libur.destroy', $libur))->assertRedirect();
    expect(HariLibur::count())->toBe(0);
});

test('alasan penutupan dan keterangan hari libur wajib diisi', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.penutupan.store'), ['lab_id' => $this->lab->id, 'tanggal' => '2026-12-15', 'alasan' => ''])
        ->assertSessionHasErrors('alasan');
    $this->actingAs($this->admin)
        ->post(route('admin.libur.store'), ['tanggal' => '2026-12-25', 'keterangan' => ''])
        ->assertSessionHasErrors('keterangan');
});

test('admin bisa membuka halaman jadwal rutin dan kalender', function () {
    JadwalRutin::create(jadwalSah());
    HariLibur::create(['tanggal' => '2026-12-25', 'keterangan' => 'Natal']);

    $this->actingAs($this->admin)->get(route('admin.jadwal-rutin.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/jadwal-rutin')
            ->has('jadwal', 1)
            ->has('lab', 1)
            ->has('sesi', 4));

    $this->actingAs($this->admin)->get(route('admin.kalender.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/kalender')
            ->has('libur', 1)
            ->has('penutupan', 0)
            ->has('lab', 1));
});

test('mahasiswa tidak bisa mengelola kalender', function () {
    $mahasiswa = User::factory()->create();
    $jadwal = JadwalRutin::create(jadwalSah());
    $libur = HariLibur::create(['tanggal' => '2026-12-25', 'keterangan' => 'Natal']);

    $this->actingAs($mahasiswa)->get(route('admin.jadwal-rutin.index'))->assertForbidden();
    $this->actingAs($mahasiswa)->post(route('admin.jadwal-rutin.store'), jadwalSah())->assertForbidden();
    $this->actingAs($mahasiswa)->delete(route('admin.jadwal-rutin.destroy', $jadwal))->assertForbidden();
    $this->actingAs($mahasiswa)->get(route('admin.kalender.index'))->assertForbidden();
    $this->actingAs($mahasiswa)->post(route('admin.libur.store'), ['tanggal' => '2026-12-26', 'keterangan' => 'X'])->assertForbidden();
    $this->actingAs($mahasiswa)->delete(route('admin.libur.destroy', $libur))->assertForbidden();
    $this->actingAs($mahasiswa)->post(route('admin.penutupan.store'), ['lab_id' => $this->lab->id, 'tanggal' => '2026-12-15', 'alasan' => 'X'])->assertForbidden();
});

test('lab lain boleh ditutup pada tanggal yang sama', function () {
    $lab2 = Lab::create(['nama' => 'Lab Komputer 2', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);

    foreach ([$this->lab, $lab2] as $lab) {
        $this->actingAs($this->admin)
            ->post(route('admin.penutupan.store'), ['lab_id' => $lab->id, 'tanggal' => '2026-12-14', 'alasan' => 'Perawatan'])
            ->assertSessionHasNoErrors();
    }

    expect(PenutupanLab::count())->toBe(2);
});

test('tanggal penutupan yang bukan tanggal ditolak', function () {
    $this->actingAs($this->admin)
        ->post(route('admin.penutupan.store'), ['lab_id' => $this->lab->id, 'tanggal' => 'besok', 'alasan' => 'Perawatan'])
        ->assertSessionHasErrors('tanggal');

    expect(PenutupanLab::count())->toBe(0);
});
