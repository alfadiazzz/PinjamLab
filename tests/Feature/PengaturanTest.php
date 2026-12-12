<?php

use App\Models\User;
use App\Services\Pengaturan;
use Inertia\Testing\AssertableInertia as Assert;

function pengaturanSah(array $ubah = []): array
{
    return [
        'batas_hari_kerja' => 7,
        'batas_hari_kalender' => 30,
        'maks_pengajuan_aktif' => 2,
        'maks_sesi_berurutan' => 3,
        'blokir_pembatalan_hari' => 14,
        'blokir_tidak_hadir_hari' => 30,
        'maks_ukuran_surat_mb' => 5,
        'hari_operasional_default' => [1, 2, 3, 4, 5],
        ...$ubah,
    ];
}

test('setiap fungsi mengembalikan nilai awal', function () {
    $pengaturan = app(Pengaturan::class);

    expect($pengaturan->batasHariKerja())->toBe(7)
        ->and($pengaturan->batasHariKalender())->toBe(30)
        ->and($pengaturan->maksPengajuanAktif())->toBe(2)
        ->and($pengaturan->maksSesiBerurutan())->toBe(3)
        ->and($pengaturan->blokirPembatalanHari())->toBe(14)
        ->and($pengaturan->blokirTidakHadirHari())->toBe(30)
        ->and($pengaturan->maksUkuranSuratMb())->toBe(5)
        ->and($pengaturan->hariOperasionalDefault())->toBe([1, 2, 3, 4, 5]);
});

test('admin bisa membuka halaman pengaturan', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('admin.pengaturan.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/pengaturan')
            ->where('pengaturan.batas_hari_kerja', 7)
            ->where('pengaturan.hari_operasional_default', [1, 2, 3, 4, 5]));
});

test('admin bisa mengubah nilai dan perubahannya langsung terbaca', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah([
            'batas_hari_kerja' => '5',
            'maks_ukuran_surat_mb' => 10,
            'hari_operasional_default' => [1, 2, 3, 4, 5, 6],
        ]))
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.pengaturan.edit'));

    $pengaturan = app(Pengaturan::class);
    expect($pengaturan->batasHariKerja())->toBe(5)
        ->and($pengaturan->maksUkuranSuratMb())->toBe(10)
        ->and($pengaturan->hariOperasionalDefault())->toBe([1, 2, 3, 4, 5, 6])
        ->and($pengaturan->maksPengajuanAktif())->toBe(2);
});

test('nilai nol, negatif, atau bukan angka ditolak', function (string $kunci, mixed $nilai, ?string $kunciGalat = null) {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah([$kunci => $nilai]))
        ->assertSessionHasErrors($kunciGalat ?? $kunci);

    expect(app(Pengaturan::class)->semua())->toBe(pengaturanSah());
})->with([
    'nol' => ['batas_hari_kerja', 0],
    'negatif' => ['batas_hari_kalender', -3],
    'teks' => ['maks_pengajuan_aktif', 'dua'],
    'pecahan' => ['maks_sesi_berurutan', 1.5],
    'kosong' => ['blokir_pembatalan_hari', ''],
    'nol blokir' => ['blokir_tidak_hadir_hari', 0],
    'teks ukuran' => ['maks_ukuran_surat_mb', 'abc'],
    'tanpa hari' => ['hari_operasional_default', []],
    'hari di luar 1-7' => ['hari_operasional_default', [0, 8], 'hari_operasional_default.0'],
]);

test('mahasiswa tidak bisa membuka atau mengubah pengaturan', function () {
    $mahasiswa = User::factory()->create();

    $this->actingAs($mahasiswa)->get(route('admin.pengaturan.edit'))->assertForbidden();
    $this->actingAs($mahasiswa)
        ->put(route('admin.pengaturan.update'), pengaturanSah(['batas_hari_kerja' => 1]))
        ->assertForbidden();

    expect(app(Pengaturan::class)->batasHariKerja())->toBe(7);
});

test('landing page memakai angka dari pengaturan', function () {
    app(Pengaturan::class)->ubah(pengaturanSah(['batas_hari_kerja' => 5]));

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('aturan.batas_hari_kerja', 5)
            ->where('aturan.blokir_tidak_hadir_hari', 30));
});

test('batas hari kerja lebih besar dari batas hari kalender ditolak', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah([
            'batas_hari_kerja' => 15,
            'batas_hari_kalender' => 10,
        ]))
        ->assertSessionHasErrors('batas_hari_kerja');

    expect(app(Pengaturan::class)->semua())->toBe(pengaturanSah());
});

test('ukuran maksimal surat di atas 20 MB ditolak', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah([
            'maks_ukuran_surat_mb' => 21,
        ]))
        ->assertSessionHasErrors('maks_ukuran_surat_mb');

    expect(app(Pengaturan::class)->semua())->toBe(pengaturanSah());
});

test('hari operasional default disimpan berurutan', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah(['hari_operasional_default' => [5, 1, 3]]))
        ->assertSessionHasNoErrors();

    expect(app(Pengaturan::class)->hariOperasionalDefault())->toBe([1, 3, 5]);
});

test('hari operasional ganda ditolak', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah(['hari_operasional_default' => [1, 1, 2]]))
        ->assertSessionHasErrors();

    expect(app(Pengaturan::class)->semua())->toBe(pengaturanSah());
});

test('nilai aturan di atas 365 ditolak', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah(['batas_hari_kalender' => 366]))
        ->assertSessionHasErrors('batas_hari_kalender');

    expect(app(Pengaturan::class)->batasHariKalender())->toBe(30);
});

test('batas hari kerja sama dengan batas hari kalender diterima', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.pengaturan.update'), pengaturanSah(['batas_hari_kerja' => 30, 'batas_hari_kalender' => 30]))
        ->assertSessionHasNoErrors();

    expect(app(Pengaturan::class)->batasHariKerja())->toBe(30);
});
