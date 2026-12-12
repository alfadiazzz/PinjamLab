<?php

use App\Enums\JenisWaktu;
use App\Models\Lab;
use App\Models\Sesi;
use App\Models\User;
use App\Services\Pengaturan;
use Inertia\Testing\AssertableInertia as Assert;

function admin(): User
{
    return User::factory()->admin()->create();
}

test('empat sesi resmi tersedia sejak awal', function () {
    $sesi = Sesi::orderBy('urutan')->get();

    expect($sesi->pluck('nama')->all())->toBe(['Sesi 1', 'Sesi 2', 'Sesi 3', 'Sesi 4'])
        ->and($sesi->map(fn (Sesi $s) => substr($s->jam_mulai, 0, 5).'-'.substr($s->jam_selesai, 0, 5))->all())
        ->toBe(['07:00-09:30', '09:30-12:00', '12:30-15:00', '15:00-17:30']);
});

test('lab baru memakai hari operasional dari Pengaturan dan jenis waktu sesi tetap', function () {
    $pengaturan = app(Pengaturan::class);
    $pengaturan->ubah([...$pengaturan->semua(), 'hari_operasional_default' => [1, 2, 3, 4, 5, 6]]);

    $this->actingAs(admin())
        ->post(route('admin.lab.store'), ['nama' => 'Lab Komputer 1', 'kapasitas' => 40])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.lab.index'));

    $lab = Lab::sole();
    expect($lab->hari_operasional)->toBe([1, 2, 3, 4, 5, 6])
        ->and($lab->jenis_waktu)->toBe(JenisWaktu::SesiTetap)
        ->and($lab->aktif)->toBeTrue()
        ->and($lab->kapasitas)->toBe(40);
});

test('admin bisa memilih hari operasional sendiri untuk lab', function () {
    $this->actingAs(admin())
        ->post(route('admin.lab.store'), ['nama' => 'Lab Sabtu', 'kapasitas' => 30, 'hari_operasional' => [6, 1]])
        ->assertSessionHasNoErrors();

    expect(Lab::sole()->hari_operasional)->toBe([1, 6]);
});

test('data lab yang tidak sah ditolak', function (array $data, string $kunci) {
    Lab::create(['nama' => 'Lab Ada', 'kapasitas' => 10, 'hari_operasional' => [1]]);

    $this->actingAs(admin())
        ->post(route('admin.lab.store'), [...['nama' => 'Lab Baru', 'kapasitas' => 20], ...$data])
        ->assertSessionHasErrors($kunci);

    expect(Lab::count())->toBe(1);
})->with([
    'kapasitas nol' => [['kapasitas' => 0], 'kapasitas'],
    'kapasitas bukan angka' => [['kapasitas' => 'banyak'], 'kapasitas'],
    'nama kosong' => [['nama' => ''], 'nama'],
    'nama sudah dipakai' => [['nama' => 'Lab Ada'], 'nama'],
    'hari di luar 1-7' => [['hari_operasional' => [9]], 'hari_operasional.0'],
]);

test('admin bisa mengubah dan menonaktifkan lab', function () {
    $lab = Lab::create(['nama' => 'Lab Lama', 'kapasitas' => 10, 'hari_operasional' => [1, 2]]);

    $this->actingAs(admin())
        ->patch(route('admin.lab.update', $lab), ['nama' => 'Lab Baru', 'kapasitas' => 25, 'hari_operasional' => [1, 2, 3]])
        ->assertSessionHasNoErrors();
    $this->actingAs(admin())
        ->patch(route('admin.lab.update', $lab), ['aktif' => false])
        ->assertSessionHasNoErrors();

    $lab->refresh();
    expect($lab->nama)->toBe('Lab Baru')
        ->and($lab->kapasitas)->toBe(25)
        ->and($lab->hari_operasional)->toBe([1, 2, 3])
        ->and($lab->aktif)->toBeFalse();
});

test('admin bisa mengubah jam sesi', function () {
    $sesi = Sesi::firstWhere('urutan', 4);

    $this->actingAs(admin())
        ->put(route('admin.sesi.update', $sesi), ['jam_mulai' => '15:00', 'jam_selesai' => '17:00'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.sesi.index'));

    expect(substr($sesi->fresh()->jam_selesai, 0, 5))->toBe('17:00');
});

test('jam selesai sesi harus setelah jam mulai', function () {
    $sesi = Sesi::firstWhere('urutan', 1);

    $this->actingAs(admin())
        ->put(route('admin.sesi.update', $sesi), ['jam_mulai' => '09:00', 'jam_selesai' => '08:00'])
        ->assertSessionHasErrors('jam_selesai');
});

test('sesi tidak boleh tumpang tindih dengan sesi sebelum atau sesudahnya', function (int $urutan, string $mulai, string $selesai) {
    $sesi = Sesi::firstWhere('urutan', $urutan);

    $this->actingAs(admin())
        ->put(route('admin.sesi.update', $sesi), ['jam_mulai' => $mulai, 'jam_selesai' => $selesai])
        ->assertSessionHasErrors();

    expect(substr($sesi->fresh()->jam_mulai, 0, 5))->not->toBe($mulai);
})->with([
    'mulai sebelum sesi 1 selesai' => [2, '09:00', '12:00'],
    'selesai setelah sesi 3 mulai' => [2, '09:45', '13:00'],
]);

test('sesi tidak bisa ditambah atau dihapus', function () {
    $this->actingAs(admin())->post('/admin/sesi', ['nama' => 'Sesi 5'])->assertMethodNotAllowed();
    $this->actingAs(admin())->delete(route('admin.sesi.update', Sesi::first()))->assertMethodNotAllowed();

    expect(Sesi::count())->toBe(4);
});

test('admin bisa membuka halaman lab dan sesi', function () {
    Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);

    $this->actingAs(admin())->get(route('admin.lab.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/lab')
            ->has('lab', 1)
            ->where('hariOperasionalDefault', [1, 2, 3, 4, 5]));

    $this->actingAs(admin())->get(route('admin.sesi.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/sesi')->has('sesi', 4));
});

test('mahasiswa tidak bisa mengelola lab dan sesi', function () {
    $mahasiswa = User::factory()->create();
    $lab = Lab::create(['nama' => 'Lab', 'kapasitas' => 10, 'hari_operasional' => [1]]);

    $this->actingAs($mahasiswa)->get(route('admin.lab.index'))->assertForbidden();
    $this->actingAs($mahasiswa)->post(route('admin.lab.store'), ['nama' => 'X', 'kapasitas' => 5])->assertForbidden();
    $this->actingAs($mahasiswa)->patch(route('admin.lab.update', $lab), ['aktif' => false])->assertForbidden();
    $this->actingAs($mahasiswa)->get(route('admin.sesi.index'))->assertForbidden();
    $this->actingAs($mahasiswa)->put(route('admin.sesi.update', Sesi::first()), ['jam_mulai' => '06:00', 'jam_selesai' => '07:00'])->assertForbidden();
});

test('mengubah lab boleh tetap memakai namanya sendiri', function () {
    $lab = Lab::create(['nama' => 'Lab Jaringan', 'kapasitas' => 10, 'hari_operasional' => [1, 2]]);

    $this->actingAs(admin())
        ->patch(route('admin.lab.update', $lab), ['nama' => 'Lab Jaringan', 'kapasitas' => 30, 'hari_operasional' => [1, 2]])
        ->assertSessionHasNoErrors();

    expect($lab->fresh()->kapasitas)->toBe(30);
});

test('jam sesi dengan format selain JJ:MM ditolak', function () {
    $sesi = Sesi::firstWhere('urutan', 1);

    $this->actingAs(admin())
        ->put(route('admin.sesi.update', $sesi), ['jam_mulai' => '7.00', 'jam_selesai' => '09:30'])
        ->assertSessionHasErrors('jam_mulai');
});

test('sesi pertama boleh dimulai lebih pagi', function () {
    $sesi = Sesi::firstWhere('urutan', 1);

    $this->actingAs(admin())
        ->put(route('admin.sesi.update', $sesi), ['jam_mulai' => '06:30', 'jam_selesai' => '09:30'])
        ->assertSessionHasNoErrors();

    expect($sesi->fresh()->jam_mulai)->toBe('06:30:00');
});

test('sesi terakhir boleh selesai lebih sore', function () {
    $sesi = Sesi::firstWhere('urutan', 4);

    $this->actingAs(admin())
        ->put(route('admin.sesi.update', $sesi), ['jam_mulai' => '15:00', 'jam_selesai' => '18:00'])
        ->assertSessionHasNoErrors();

    expect($sesi->fresh()->jam_selesai)->toBe('18:00:00');
});

test('sesi boleh dimulai tepat saat sesi sebelumnya selesai', function () {
    $sesi = Sesi::firstWhere('urutan', 3);

    $this->actingAs(admin())
        ->put(route('admin.sesi.update', $sesi), ['jam_mulai' => '12:00', 'jam_selesai' => '15:00'])
        ->assertSessionHasNoErrors();

    expect($sesi->fresh()->jam_mulai)->toBe('12:00:00');
});
