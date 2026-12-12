<?php

use App\Enums\StatusPeminjaman;
use App\Enums\StatusSesi;
use App\Models\HariLibur;
use App\Models\JadwalRutin;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\Sesi;
use App\Models\User;
use App\Services\KetersediaanSesi;
use App\Services\Sanksi;
use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
    $this->travelTo(CarbonImmutable::parse('2026-11-30 10:00')); // Senin → paling cepat Rabu 9 Des, paling jauh Rabu 30 Des

    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 3, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi = Sesi::orderBy('urutan')->get();
    $this->pengaju = User::factory()->create();
});

/** Kirim pengajuan; $ubah menimpa isi form bawaan yang sah. */
function ajukan(array $ubah = [], ?User $oleh = null)
{
    $test = test();
    $form = [
        'lab_id' => $test->lab->id,
        'tanggal' => '2026-12-09',
        'sesi' => [$test->sesi[0]->id, $test->sesi[1]->id],
        'keperluan' => 'Latihan lomba pemrograman',
        'anggota' => [],
        'surat' => UploadedFile::fake()->create('surat-bem.pdf', 200, 'application/pdf'),
        ...$ubah,
    ];

    return $test->actingAs($oleh ?? $test->pengaju)->post(route('pengajuan.store'), $form);
}

function pengajuanLain(User $pengaju, string $tanggal, StatusPeminjaman $status, ?Sesi $sesi = null, ?Lab $lab = null): Peminjaman
{
    $test = test();
    $p = Peminjaman::create([
        'pengaju_id' => $pengaju->id,
        'lab_id' => ($lab ?? $test->lab)->id,
        'tanggal' => $tanggal,
        'keperluan' => 'Lain',
        'status' => $status,
    ]);
    $p->anggota()->attach($pengaju);
    $p->sesi()->attach($sesi ?? $test->sesi[3]);

    return $p;
}

test('pengajuan sah berstatus Menunggu, sesinya Diajukan, dan pengaju ikut sebagai anggota', function () {
    $teman = User::factory()->create();

    ajukan(['anggota' => [$teman->nim]])->assertRedirect()->assertSessionHasNoErrors();

    $p = Peminjaman::sole();
    expect($p->status)->toBe(StatusPeminjaman::Menunggu)
        ->and($p->pengaju_id)->toBe($this->pengaju->id)
        ->and($p->anggota->pluck('id')->sort()->values()->all())->toBe(collect([$this->pengaju->id, $teman->id])->sort()->values()->all())
        ->and($p->sesi)->toHaveCount(2)
        ->and(KunciSesi::count())->toBe(2)
        ->and(app(KetersediaanSesi::class)->statusSesi($this->lab, CarbonImmutable::parse('2026-12-09'), $this->sesi[0]))->toBe(StatusSesi::Diajukan);
    Storage::disk('local')->assertExists($p->surat_path);
});

test('halaman buat pengajuan terbuka dengan sesi yang dipilih', function () {
    $this->actingAs($this->pengaju)
        ->get(route('pengajuan.create', ['lab' => $this->lab->id, 'tanggal' => '2026-12-09', 'sesi' => [$this->sesi[0]->id]]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('mahasiswa/pengajuan/buat')->where('lab.id', $this->lab->id));
});

test('tanggal sebelum batas H-7 ditolak, tepat di batas diterima, lewat 30 hari ditolak', function () {
    ajukan(['tanggal' => '2026-12-08'])->assertSessionHasErrors('tanggal');
    ajukan(['tanggal' => '2026-12-31'])->assertSessionHasErrors('tanggal');
    expect(Peminjaman::count())->toBe(0);

    ajukan(['tanggal' => '2026-12-09'])->assertSessionHasNoErrors();
    expect(Peminjaman::count())->toBe(1);
});

test('sesi tidak berurutan atau lebih dari batas ditolak', function () {
    ajukan(['sesi' => [$this->sesi[0]->id, $this->sesi[2]->id]])->assertSessionHasErrors('sesi');
    ajukan(['sesi' => $this->sesi->pluck('id')->all()])->assertSessionHasErrors('sesi');
    ajukan(['sesi' => []])->assertSessionHasErrors('sesi');

    expect(Peminjaman::count())->toBe(0);
});

test('sesi yang tidak Kosong ditolak', function () {
    HariLibur::create(['tanggal' => '2026-12-10', 'keterangan' => 'Libur']);
    ajukan(['tanggal' => '2026-12-10'])->assertSessionHasErrors('sesi');

    JadwalRutin::create([
        'lab_id' => $this->lab->id, 'hari' => 3, 'sesi_id' => $this->sesi[0]->id,
        'keterangan' => 'Praktikum', 'berlaku_mulai' => '2026-09-01', 'berlaku_sampai' => '2026-12-31',
    ]);
    ajukan()->assertSessionHasErrors('sesi');

    expect(Peminjaman::count())->toBe(0);
});

test('sesi yang sudah dikunci pengajuan lain ditolak', function () {
    ajukan(['sesi' => [$this->sesi[2]->id]])->assertSessionHasNoErrors();

    ajukan(['sesi' => [$this->sesi[2]->id]], User::factory()->create())->assertSessionHasErrors('sesi');
    expect(Peminjaman::count())->toBe(1);
});

test('pengaju dengan 2 pengajuan aktif ditolak; yang sudah lewat dan status anggota tidak dihitung', function () {
    pengajuanLain($this->pengaju, '2026-12-14', StatusPeminjaman::Menunggu);
    pengajuanLain($this->pengaju, '2026-11-20', StatusPeminjaman::Disetujui); // sudah lewat
    $orang = User::factory()->create();
    pengajuanLain($orang, '2026-12-15', StatusPeminjaman::Disetujui)->anggota()->attach($this->pengaju); // hanya anggota

    ajukan()->assertSessionHasNoErrors();

    pengajuanLain($this->pengaju, '2026-12-16', StatusPeminjaman::Ditolak); // tidak aktif
    ajukan(['tanggal' => '2026-12-17'])->assertSessionHasErrors('pengaju');

    expect(Peminjaman::where('pengaju_id', $this->pengaju->id)->count())->toBe(4);
});

test('pengajuan aktif yang masuk bersamaan tetap dibatasi', function () {
    pengajuanLain($this->pengaju, '2026-12-14', StatusPeminjaman::Menunggu);

    // Seolah kiriman lain milik pengaju yang sama selesai tepat sebelum kiriman ini mengunci akunnya.
    User::retrieved(function (User $u) {
        if ($u->is($this->pengaju) && DB::transactionLevel() > 0 && Peminjaman::count() === 1) {
            pengajuanLain($this->pengaju, '2026-12-15', StatusPeminjaman::Menunggu);
        }
    });

    ajukan()->assertSessionHasErrors('pengaju');
    // Simulasinya berjalan di dalam transaksi yang sama, jadi ikut dibatalkan; yang penting tidak ada pengajuan ketiga.
    expect(Peminjaman::where('pengaju_id', $this->pengaju->id)->count())->toBe(1)
        ->and(KunciSesi::count())->toBe(0);
});

test('anggota yang diblokir, nonaktif, atau tidak terdaftar ditolak dengan NIM-nya', function () {
    $diblokir = User::factory()->create(['nim' => '235150200000001']);
    $diblokir->forceFill(['diblokir_sampai' => now()->addDays(3)])->save();
    $nonaktif = User::factory()->nonaktif()->create(['nim' => '235150200000002']);

    foreach ([$diblokir->nim, $nonaktif->nim, '999999999999999'] as $nim) {
        ajukan(['anggota' => [$nim]])->assertSessionHasErrors('anggota');
        expect(session('errors')->first('anggota'))->toContain($nim);
    }

    expect(Peminjaman::count())->toBe(0);
});

test('pengaju yang diblokir ditolak', function () {
    $this->pengaju->forceFill(['diblokir_sampai' => now()->addDay()])->save();

    ajukan()->assertSessionHasErrors('anggota');
    expect(Peminjaman::count())->toBe(0);
});

test('admin tidak bisa menjadi anggota', function () {
    $admin = User::factory()->admin()->create();

    ajukan(['anggota' => [$admin->nim]])->assertSessionHasErrors('anggota');
});

test('jumlah anggota melebihi kapasitas lab ditolak', function () {
    $nim = User::factory()->count(3)->create()->pluck('nim')->all(); // + pengaju = 4 > kapasitas 3

    ajukan(['anggota' => $nim])->assertSessionHasErrors('anggota');
    expect(Peminjaman::count())->toBe(0);
});

test('anggota yang punya pengajuan aktif lain dengan waktu bertumpuk ditolak', function () {
    $teman = User::factory()->create();
    $labLain = Lab::create(['nama' => 'Lab Lain', 'kapasitas' => 10, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    pengajuanLain($teman, '2026-12-09', StatusPeminjaman::Disetujui, $this->sesi[1], $labLain);

    ajukan(['anggota' => [$teman->nim]])->assertSessionHasErrors('anggota');
    expect(session('errors')->first('anggota'))->toContain($teman->nim);

    // sesi lain di hari yang sama tidak bertumpuk
    ajukan(['anggota' => [$teman->nim], 'sesi' => [$this->sesi[2]->id]])->assertSessionHasNoErrors();
});

test('surat wajib, hanya PDF/JPG/PNG, dan maksimal 5 MB', function () {
    ajukan(['surat' => null])->assertSessionHasErrors('surat');
    ajukan(['surat' => UploadedFile::fake()->create('surat.docx', 100)])->assertSessionHasErrors('surat');
    ajukan(['surat' => UploadedFile::fake()->create('surat.pdf', 5 * 1024 + 1, 'application/pdf')])->assertSessionHasErrors('surat');
    expect(Peminjaman::count())->toBe(0);

    ajukan(['surat' => UploadedFile::fake()->image('surat.jpg')])->assertSessionHasNoErrors();
    expect(Peminjaman::count())->toBe(1);
});

test('kunci yang diambil orang lain tepat sebelum penyimpanan membatalkan pengajuan tanpa sisa data', function () {
    $lain = pengajuanLain(User::factory()->create(), '2026-12-09', StatusPeminjaman::Menunggu, $this->sesi[0]);

    // Seolah kiriman lain menyimpan kuncinya di sela pemeriksaan dan penyimpanan kita.
    Peminjaman::created(function (Peminjaman $baru) use ($lain) {
        if ($baru->id !== $lain->id && KunciSesi::count() === 0) {
            KunciSesi::create(['lab_id' => $lain->lab_id, 'tanggal' => '2026-12-09', 'sesi_id' => $this->sesi[0]->id, 'peminjaman_id' => $lain->id]);
        }
    });

    ajukan()->assertSessionHasErrors('sesi');
    expect(session('errors')->first('sesi'))->toContain('sudah diambil');

    expect(Peminjaman::pluck('id')->all())->toBe([$lain->id]);
    expect(Storage::disk('local')->allFiles())->toBe([]);
});

test('surat hanya bisa diunduh pengaju dan admin', function () {
    ajukan()->assertSessionHasNoErrors();
    $p = Peminjaman::sole();

    $this->actingAs($this->pengaju)->get(route('pengajuan.surat', $p))->assertOk();
    $this->actingAs(User::factory()->admin()->create())->get(route('pengajuan.surat', $p))->assertOk();
    $this->actingAs(User::factory()->create())->get(route('pengajuan.surat', $p))->assertForbidden();
});

test('mahasiswa yang diblokir dialihkan ke Jadwal Lab saat membuka form buat pengajuan', function () {
    app(Sanksi::class)->blokir($this->pengaju, 14, 'Pembatalan setelah disetujui.');

    $this->actingAs($this->pengaju)
        ->get(route('pengajuan.create', [
            'lab' => $this->lab->id,
            'tanggal' => '2026-12-09',
            'sesi' => [$this->sesi[0]->id],
        ]))
        ->assertRedirect(route('jadwal'))
        ->assertSessionHas('inertia.flash_data.toast.type', 'error');

    // Tetap dialihkan walau diakses langsung tanpa query string
    $this->actingAs($this->pengaju)
        ->get(route('pengajuan.create'))
        ->assertRedirect(route('jadwal'));
});

test('hari libur yang ditambahkan setelah pengajuan dibuat tidak mengubah pengajuan itu', function () {
    ajukan()->assertSessionHasNoErrors();
    HariLibur::create(['tanggal' => '2026-12-03', 'keterangan' => 'Libur mendadak']);

    expect(Peminjaman::sole()->status)->toBe(StatusPeminjaman::Menunggu)
        ->and(KunciSesi::count())->toBe(2);
});

test('admin tidak bisa mengajukan', function () {
    ajukan([], User::factory()->admin()->create())->assertForbidden();
});

test('tiga sesi berurutan, tepat di batas, diterima', function () {
    ajukan(['sesi' => [$this->sesi[1]->id, $this->sesi[2]->id, $this->sesi[3]->id]])->assertSessionHasNoErrors();

    expect(Peminjaman::sole()->sesi)->toHaveCount(3)
        ->and(KunciSesi::count())->toBe(3);
});

test('urutan sesi yang dikirim tidak harus urut', function () {
    ajukan(['sesi' => [$this->sesi[1]->id, $this->sesi[0]->id]])->assertSessionHasNoErrors();

    expect(Peminjaman::sole()->sesi->pluck('urutan')->sort()->values()->all())->toBe([1, 2]);
});

test('NIM pengaju dan NIM ganda di daftar anggota tidak membuat anggota dobel', function () {
    $teman = User::factory()->create();

    ajukan(['anggota' => [$this->pengaju->nim, $teman->nim, " {$teman->nim} ", '']])->assertSessionHasNoErrors();

    expect(Peminjaman::sole()->anggota)->toHaveCount(2);
});

test('anggota yang bukan pengaju tidak bisa mengunduh surat', function () {
    $teman = User::factory()->create();
    ajukan(['anggota' => [$teman->nim]])->assertSessionHasNoErrors();

    $this->actingAs($teman)->get(route('pengajuan.surat', Peminjaman::sole()))->assertForbidden();
});

test('tamu yang membuka tautan surat diarahkan ke login', function () {
    ajukan()->assertSessionHasNoErrors();
    $p = Peminjaman::sole();
    auth()->logout();

    $this->get(route('pengajuan.surat', $p))->assertRedirect(route('login'));
});

test('keperluan kosong ditolak', function () {
    ajukan(['keperluan' => ''])->assertSessionHasErrors('keperluan');

    expect(Peminjaman::count())->toBe(0)
        ->and(KunciSesi::count())->toBe(0);
});

test('keperluan lebih dari 1000 karakter ditolak', function () {
    ajukan(['keperluan' => str_repeat('a', 1001)])->assertSessionHasErrors('keperluan');

    expect(Peminjaman::count())->toBe(0);
});

test('NIM anggota lebih dari 30 karakter ditolak', function () {
    ajukan(['anggota' => [str_repeat('1', 31)]])->assertSessionHasErrors('anggota.0');

    expect(Peminjaman::count())->toBe(0);
});

test('pengajuan ke lab nonaktif tidak ditemukan', function () {
    $this->lab->update(['aktif' => false]);

    ajukan()->assertNotFound();
    expect(Peminjaman::count())->toBe(0);
});

test('membuka form pengajuan untuk lab nonaktif dialihkan ke Jadwal Lab', function () {
    $this->lab->update(['aktif' => false]);

    $this->actingAs($this->pengaju)
        ->get(route('pengajuan.create', ['lab' => $this->lab->id, 'tanggal' => '2026-12-09', 'sesi' => [$this->sesi[0]->id]]))
        ->assertRedirect(route('jadwal'));
});

test('tanggal dengan format selain TTTT-BB-HH ditolak', function () {
    ajukan(['tanggal' => '09-12-2026'])->assertSessionHasErrors('tanggal');

    expect(Peminjaman::count())->toBe(0);
});

test('surat yang hilang dari penyimpanan menghasilkan 404', function () {
    ajukan()->assertSessionHasNoErrors();
    $p = Peminjaman::sole();
    Storage::disk('local')->delete($p->surat_path);

    $this->actingAs($this->pengaju)->get(route('pengajuan.surat', $p))->assertNotFound();
});

test('kiriman pengajuan dibatasi 10 kali per menit', function () {
    foreach (range(1, 10) as $i) {
        ajukan(['keperluan' => ''])->assertSessionHasErrors('keperluan');
    }

    ajukan(['keperluan' => ''])->assertStatus(429);
});
