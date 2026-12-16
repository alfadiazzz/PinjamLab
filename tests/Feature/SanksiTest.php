<?php

use App\Models\RiwayatBlokir;
use App\Models\User;
use App\Services\Pengaturan;
use App\Services\Sanksi;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

beforeEach(function () {
    $this->travelTo(CarbonImmutable::parse('2026-12-01 10:00'));
    $this->sanksi = app(Sanksi::class);
    $this->mhs = User::factory()->create();
});

test('blokir mengisi diblokir_sampai sesuai jumlah hari dan mencatat riwayat', function () {
    $this->sanksi->blokir($this->mhs, 14, 'Membatalkan peminjaman yang sudah disetujui');

    expect($this->mhs->fresh()->diblokir_sampai->toDateTimeString())->toBe('2026-12-15 10:00:00')
        ->and($this->sanksi->sedangDiblokir($this->mhs->fresh()))->toBeTrue()
        ->and(RiwayatBlokir::sole()->alasan)->toBe('Membatalkan peminjaman yang sudah disetujui');
});

test('blokir bertumpuk memakai tanggal berakhir paling lambat', function () {
    $this->sanksi->blokir($this->mhs, 20, 'Tidak hadir');
    $this->sanksi->blokir($this->mhs, 14, 'Pembatalan');

    expect($this->mhs->fresh()->diblokir_sampai->toDateString())->toBe('2026-12-21')
        ->and(RiwayatBlokir::count())->toBe(2);

    $this->sanksi->blokir($this->mhs, 30, 'Tidak hadir lagi');
    expect($this->mhs->fresh()->diblokir_sampai->toDateString())->toBe('2026-12-31');
});

test('blokir berakhir dengan sendirinya', function () {
    $this->sanksi->blokir($this->mhs, 14, 'Pembatalan');

    $this->travelTo(CarbonImmutable::parse('2026-12-15 10:00:01'));
    expect($this->sanksi->sedangDiblokir($this->mhs->fresh()))->toBeFalse();
});

test('cabut blokir wajib bercatatan dan mengakhiri blokir', function () {
    $admin = User::factory()->admin()->create();
    $this->sanksi->blokir($this->mhs, 14, 'Pembatalan');

    expect(fn () => $this->sanksi->cabutBlokir($this->mhs, $admin, '  '))->toThrow(ValidationException::class);
    expect($this->sanksi->sedangDiblokir($this->mhs->fresh()))->toBeTrue();

    $this->sanksi->cabutBlokir($this->mhs, $admin, 'Sakit, ada surat dokter.');

    $riwayat = RiwayatBlokir::sole();
    expect($this->sanksi->sedangDiblokir($this->mhs->fresh()))->toBeFalse()
        ->and($riwayat->dicabut_oleh)->toBe($admin->id)
        ->and($riwayat->catatan_cabut)->toBe('Sakit, ada surat dokter.');
});

test('mengubah Pengaturan tidak mengubah blokir yang sudah berjalan', function () {
    $this->sanksi->blokir($this->mhs, app(Pengaturan::class)->blokirPembatalanHari(), 'Pembatalan');
    app(Pengaturan::class)->ubah([...app(Pengaturan::class)->semua(), 'blokir_pembatalan_hari' => 3]);

    expect($this->mhs->fresh()->diblokir_sampai->toDateString())->toBe('2026-12-15');
});

test('admin mencabut blokir dari halaman mahasiswa', function () {
    $admin = User::factory()->admin()->create();
    $this->sanksi->blokir($this->mhs, 14, 'Pembatalan');

    $this->actingAs($admin)->post(route('admin.mahasiswa.cabut-blokir', $this->mhs), ['catatan' => ''])->assertSessionHasErrors('catatan');
    $this->actingAs($admin)->post(route('admin.mahasiswa.cabut-blokir', $this->mhs), ['catatan' => 'Alasan darurat'])->assertSessionHasNoErrors();

    expect($this->mhs->fresh()->diblokir_sampai)->toBeNull();
});

test('cabut blokir tetap berhasil walau objek mahasiswa dimuat sebelum diblokir', function () {
    $lama = User::find($this->mhs->id); // diblokir_sampai masih null di objek ini
    $this->sanksi->blokir($this->mhs, 14, 'Tidak hadir.');

    $this->sanksi->cabutBlokir($lama, User::factory()->admin()->create(), 'Alasan darurat');

    expect($this->mhs->fresh()->diblokir_sampai)->toBeNull()
        ->and($lama->diblokir_sampai)->toBeNull();
});

test('mahasiswa tidak bisa mencabut blokir', function () {
    $this->sanksi->blokir($this->mhs, 14, 'Pembatalan');

    $this->actingAs(User::factory()->create())
        ->post(route('admin.mahasiswa.cabut-blokir', $this->mhs), ['catatan' => 'Tolong'])
        ->assertForbidden();

    expect($this->mhs->fresh()->diblokir_sampai)->not->toBeNull();
});

test('riwayat mencatat admin, waktu, dan catatan pencabutan', function () {
    $admin = User::factory()->admin()->create();
    $this->sanksi->blokir($this->mhs, 14, 'Pembatalan');

    $this->sanksi->cabutBlokir($this->mhs, $admin, '  Alasan darurat  ');

    $riwayat = RiwayatBlokir::sole();
    expect($riwayat->dicabut_oleh)->toBe($admin->id)
        ->and($riwayat->dicabut_pada)->not->toBeNull()
        ->and($riwayat->catatan_cabut)->toBe('Alasan darurat');
});

test('info blokir memakai alasan dari blokir yang berakhir paling lambat', function () {
    $this->sanksi->blokir($this->mhs, 30, 'Tidak hadir.');
    $this->sanksi->blokir($this->mhs, 14, 'Pembatalan.');

    expect($this->sanksi->infoBlokir($this->mhs->fresh()))->toBe([
        'sampai' => '2026-12-31 10:00:00',
        'alasan' => 'Tidak hadir.',
    ]);
});

test('info blokir kosong untuk mahasiswa yang tidak diblokir', function () {
    expect($this->sanksi->infoBlokir($this->mhs))->toBeNull();
});
