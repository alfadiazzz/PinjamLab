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
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->travelTo(CarbonImmutable::parse('2026-11-30 10:00'));
    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi = Sesi::orderBy('urutan')->get();
    $this->pengaju = User::factory()->create();
    $this->admin = User::factory()->admin()->create();
    $this->alur = app(AlurStatus::class);
});

/** Pengajuan yang sudah mengunci sesinya, seperti hasil Tugas 7. */
function pengajuan(StatusPeminjaman $status = StatusPeminjaman::Menunggu, string $tanggal = '2026-12-10', ?array $sesi = null): Peminjaman
{
    $t = test();
    $p = Peminjaman::create([
        'pengaju_id' => $t->pengaju->id,
        'lab_id' => $t->lab->id,
        'tanggal' => $tanggal,
        'keperluan' => 'Latihan lomba',
        'surat_path' => 'surat/contoh.pdf',
        'status' => $status,
    ]);
    $p->anggota()->attach($t->pengaju);

    foreach ($sesi ?? [$t->sesi[0], $t->sesi[1]] as $s) {
        $p->sesi()->attach($s);
        KunciSesi::create(['lab_id' => $t->lab->id, 'tanggal' => $tanggal, 'sesi_id' => $s->id, 'peminjaman_id' => $p->id]);
    }

    return $p;
}

function statusSesiPertama(Peminjaman $p): StatusSesi
{
    return app(KetersediaanSesi::class)->statusSesi($p->lab, CarbonImmutable::parse($p->tanggal), test()->sesi[0]);
}

test('Menunggu lalu Ditinjau lalu Disetujui, sesinya menjadi Dipinjam', function () {
    $p = pengajuan();

    $this->alur->tinjau($p);
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Ditinjau)
        ->and($p->fresh()->ditinjau_pada)->not->toBeNull();

    $this->alur->setujui($p);
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Disetujui)
        ->and($p->fresh()->disetujui_pada)->not->toBeNull()
        ->and(statusSesiPertama($p))->toBe(StatusSesi::Dipinjam);
});

test('Ditinjau bisa Ditolak dengan alasan, kuncinya dilepas', function () {
    $p = pengajuan(StatusPeminjaman::Ditinjau);

    $this->alur->tolak($p, 'Surat BEM tidak mencakup semua anggota.');

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Ditolak)
        ->and($p->fresh()->alasan_tolak)->toBe('Surat BEM tidak mencakup semua anggota.')
        ->and(KunciSesi::count())->toBe(0)
        ->and(statusSesiPertama($p))->toBe(StatusSesi::Kosong);
});

test('pengaju bisa membatalkan saat Menunggu, kuncinya dilepas', function () {
    $p = pengajuan();

    $this->alur->batalkanOlehMahasiswa($p, $this->pengaju);

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan)
        ->and(KunciSesi::count())->toBe(0);
});

test('perpindahan terlarang ditolak tanpa mengubah data', function (Closure $aksi, StatusPeminjaman $asal) {
    $p = pengajuan($asal);

    expect(fn () => $aksi($this->alur, $p))->toThrow(ValidationException::class);
    expect($p->fresh()->status)->toBe($asal)
        ->and(KunciSesi::count())->toBe(2);
})->with([
    'setujui dari Menunggu' => [fn ($alur, $p) => $alur->setujui($p), StatusPeminjaman::Menunggu],
    'tolak dari Menunggu' => [fn ($alur, $p) => $alur->tolak($p, 'Alasan'), StatusPeminjaman::Menunggu],
    'tolak tanpa alasan' => [fn ($alur, $p) => $alur->tolak($p, '  '), StatusPeminjaman::Ditinjau],
    'batal saat Ditinjau' => [fn ($alur, $p) => $alur->batalkanOlehMahasiswa($p, test()->pengaju), StatusPeminjaman::Ditinjau],
    'tinjau dari Disetujui' => [fn ($alur, $p) => $alur->tinjau($p), StatusPeminjaman::Disetujui],
]);

test('mahasiswa lain tidak bisa membatalkan', function () {
    $p = pengajuan();

    $this->actingAs(User::factory()->create())->post(route('pengajuan.batal', $p))->assertForbidden();
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Menunggu);
});

test('menekan Batal dua kali hanya berhasil sekali', function () {
    $p = pengajuan();

    $this->actingAs($this->pengaju)->post(route('pengajuan.batal', $p))->assertSessionHasNoErrors();
    $this->actingAs($this->pengaju)->post(route('pengajuan.batal', $p))->assertSessionHasErrors('status');

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan);
});

test('admin menekan Tinjau setelah mahasiswa membatalkan ditolak tanpa mengubah data', function () {
    $p = pengajuan();
    $basi = Peminjaman::find($p->id); // halaman admin dibuka sebelum mahasiswa membatalkan

    $this->alur->batalkanOlehMahasiswa($p, $this->pengaju);

    expect(fn () => $this->alur->tinjau($basi))->toThrow(ValidationException::class);
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan)
        ->and($p->fresh()->ditinjau_pada)->toBeNull();
});

test('tidak bisa menyetujui pengajuan yang sesinya sudah dimulai', function () {
    $p = pengajuan(StatusPeminjaman::Ditinjau, '2026-11-30', [$this->sesi[0]]); // sesi 1 mulai 07.00, sekarang 10.00

    expect(fn () => $this->alur->setujui($p))->toThrow(ValidationException::class);
});

test('dengan jam server UTC, pengajuan kedaluwarsa tepat saat sesi pertama dimulai menurut WIB', function () {
    $menunggu = pengajuan(StatusPeminjaman::Menunggu, '2026-12-10', [$this->sesi[0]]);
    $ditinjau = pengajuan(StatusPeminjaman::Ditinjau, '2026-12-10', [$this->sesi[1]]);
    $disetujui = pengajuan(StatusPeminjaman::Disetujui, '2026-12-10', [$this->sesi[2]]);

    $this->travelTo(CarbonImmutable::parse('2026-12-09 23:59:00', 'UTC')); // 06.59 WIB
    $this->artisan('pinjamlab:kedaluwarsakan')->assertSuccessful();
    expect($menunggu->fresh()->status)->toBe(StatusPeminjaman::Menunggu);

    $this->travelTo(CarbonImmutable::parse('2026-12-10 00:00:00', 'UTC')); // 07.00 WIB
    $this->artisan('pinjamlab:kedaluwarsakan')->assertSuccessful();
    expect($menunggu->fresh()->status)->toBe(StatusPeminjaman::Kedaluwarsa)
        ->and($ditinjau->fresh()->status)->toBe(StatusPeminjaman::Ditinjau); // sesi 2 baru 09.30

    $this->travelTo(CarbonImmutable::parse('2026-12-10 02:30:00', 'UTC')); // 09.30 WIB
    $this->artisan('pinjamlab:kedaluwarsakan')->assertSuccessful();
    expect($ditinjau->fresh()->status)->toBe(StatusPeminjaman::Kedaluwarsa)
        ->and($disetujui->fresh()->status)->toBe(StatusPeminjaman::Disetujui)
        ->and(KunciSesi::pluck('peminjaman_id')->all())->toBe([$disetujui->id]);
});

test('perintah kedaluwarsa terjadwal setiap menit', function () {
    $event = collect(app(Schedule::class)->events())->first(fn ($e) => str_contains((string) $e->command, 'pinjamlab:kedaluwarsakan'));

    expect($event)->not->toBeNull()
        ->and($event->expression)->toBe('* * * * *');
});

test('admin meninjau, menyetujui, dan menolak lewat halaman', function () {
    $a = pengajuan();
    $b = pengajuan(StatusPeminjaman::Menunggu, '2026-12-11');

    $this->actingAs($this->admin)->post(route('admin.pengajuan.tinjau', $a))->assertSessionHasNoErrors();
    $this->actingAs($this->admin)->post(route('admin.pengajuan.setujui', $a))->assertSessionHasNoErrors();
    $this->actingAs($this->admin)->post(route('admin.pengajuan.tinjau', $b));
    $this->actingAs($this->admin)->post(route('admin.pengajuan.tolak', $b), ['alasan' => ''])->assertSessionHasErrors('alasan');
    $this->actingAs($this->admin)->post(route('admin.pengajuan.tolak', $b), ['alasan' => 'Bentrok kegiatan'])->assertSessionHasNoErrors();

    expect($a->fresh()->status)->toBe(StatusPeminjaman::Disetujui)
        ->and($b->fresh()->status)->toBe(StatusPeminjaman::Ditolak);
});

test('daftar pengajuan admin bisa difilter status', function () {
    pengajuan();
    pengajuan(StatusPeminjaman::Ditinjau, '2026-12-11');

    $this->actingAs($this->admin)->get(route('admin.pengajuan.index', ['status' => 'ditinjau']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/pengajuan/index')->has('pengajuan.data', 1)->where('pengajuan.data.0.status', 'ditinjau'));

    $this->actingAs($this->pengaju)->get(route('admin.pengajuan.index'))->assertForbidden();
});

test('mahasiswa melihat riwayat pengajuannya sendiri, bukan milik orang lain', function () {
    $milikku = pengajuan();
    $lain = Peminjaman::create(['pengaju_id' => User::factory()->create()->id, 'lab_id' => $this->lab->id, 'tanggal' => '2026-12-11', 'keperluan' => 'Lain', 'status' => StatusPeminjaman::Menunggu]);

    $this->actingAs($this->pengaju)->get(route('pengajuan.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/pengajuan/index')->has('pengajuan', 1)
            ->where('pengajuan.0.id', $milikku->id)
            ->where('pengajuan.0.tanggal', '2026-12-10')); // bukan ISO UTC yang mundur sehari

    $this->actingAs($this->pengaju)->get(route('pengajuan.show', $milikku))->assertOk();
    $this->actingAs($this->pengaju)->get(route('pengajuan.show', $lain))->assertForbidden();
});

test('anggota yang bukan pengaju tidak bisa membatalkan', function () {
    $p = pengajuan();
    $teman = User::factory()->create();
    $p->anggota()->attach($teman);

    $this->actingAs($teman)->post(route('pengajuan.batal', $p))->assertForbidden();
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Menunggu);
});

test('anggota bisa membuka detail pengajuan tetapi tidak dianggap pengaju', function () {
    $p = pengajuan();
    $teman = User::factory()->create();
    $p->anggota()->attach($teman);

    $this->actingAs($teman)->get(route('pengajuan.show', $p))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/pengajuan/show')->where('sayaPengaju', false));
});

test('pengajuan tidak bisa dikedaluwarsakan sebelum sesi pertamanya dimulai', function () {
    $p = pengajuan();

    expect(fn () => $this->alur->kedaluwarsakan($p))->toThrow(ValidationException::class);
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Menunggu)
        ->and(KunciSesi::count())->toBe(2);
});

test('perintah kedaluwarsa tidak menyentuh pengajuan yang sudah berstatus akhir', function () {
    $ditolak = pengajuan(StatusPeminjaman::Ditolak);
    $dibatalkan = pengajuan(StatusPeminjaman::Dibatalkan, '2026-12-11');

    $this->travelTo(CarbonImmutable::parse('2026-12-12 08:00'));
    $this->artisan('pinjamlab:kedaluwarsakan')->assertSuccessful();

    expect($ditolak->fresh()->status)->toBe(StatusPeminjaman::Ditolak)
        ->and($dibatalkan->fresh()->status)->toBe(StatusPeminjaman::Dibatalkan)
        ->and($ditolak->fresh()->kedaluwarsa_pada)->toBeNull();
});

test('perintah kedaluwarsa melaporkan jumlah pengajuan yang diubah dan mencatat waktunya', function () {
    $a = pengajuan(StatusPeminjaman::Menunggu, '2026-12-10', [$this->sesi[0]]);
    pengajuan(StatusPeminjaman::Ditinjau, '2026-12-10', [$this->sesi[1]]);

    $this->travelTo(CarbonImmutable::parse('2026-12-10 10:00'));
    $this->artisan('pinjamlab:kedaluwarsakan')->expectsOutput('2 pengajuan kedaluwarsa.')->assertSuccessful();

    expect($a->fresh()->kedaluwarsa_pada->toDateTimeString())->toBe('2026-12-10 10:00:00');
});

test('alasan penolakan disimpan tanpa spasi di tepinya', function () {
    $p = pengajuan(StatusPeminjaman::Ditinjau);

    $this->alur->tolak($p, "  Surat belum ditandatangani.\n");

    expect($p->fresh()->alasan_tolak)->toBe('Surat belum ditandatangani.');
});

test('meninjau tidak mengirim notifikasi ke pengaju, hanya keputusan yang dikabarkan', function () {
    $p = pengajuan();

    $this->alur->tinjau($p);
    expect($this->pengaju->notifications()->count())->toBe(0);

    $this->alur->setujui($p);
    expect($this->pengaju->notifications()->count())->toBe(1);
});

test('mahasiswa tidak bisa memakai tombol Tinjau, Setujui, atau Tolak milik admin', function () {
    $p = pengajuan(StatusPeminjaman::Ditinjau);

    $this->actingAs($this->pengaju)->post(route('admin.pengajuan.tinjau', $p))->assertForbidden();
    $this->actingAs($this->pengaju)->post(route('admin.pengajuan.setujui', $p))->assertForbidden();
    $this->actingAs($this->pengaju)->post(route('admin.pengajuan.tolak', $p), ['alasan' => 'Iseng'])->assertForbidden();

    expect($p->fresh()->status)->toBe(StatusPeminjaman::Ditinjau);
});

test('daftar pengajuan admin menaruh yang perlu diproses di atas', function () {
    pengajuan(StatusPeminjaman::Disetujui, '2026-12-10');
    $menunggu = pengajuan(StatusPeminjaman::Menunggu, '2026-12-15');

    $this->actingAs($this->admin)->get(route('admin.pengajuan.index'))
        ->assertInertia(fn (Assert $page) => $page->where('pengajuan.data.0.id', $menunggu->id));
});

test('filter status yang tidak dikenal ditolak', function () {
    $this->actingAs($this->admin)->get(route('admin.pengajuan.index', ['status' => 'ngawur']))
        ->assertSessionHasErrors('status');
});

test('daftar pengajuan admin mengirim jumlah per status', function () {
    pengajuan();
    pengajuan(StatusPeminjaman::Menunggu, '2026-12-11');
    pengajuan(StatusPeminjaman::Disetujui, '2026-12-14');

    $this->actingAs($this->admin)->get(route('admin.pengajuan.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('jumlah.menunggu', fn ($n) => (int) $n === 2)
            ->where('jumlah.disetujui', fn ($n) => (int) $n === 1));
});

test('detail pengajuan untuk admin memuat email pengaju dan daftar anggota', function () {
    $p = pengajuan();

    $this->actingAs($this->admin)->get(route('admin.pengajuan.show', $p))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/pengajuan/show')
            ->where('pengajuan.pengaju.email', $this->pengaju->email)
            ->has('pengajuan.anggota', 1));
});

test('alasan penolakan lebih dari 1000 karakter ditolak', function () {
    $p = pengajuan(StatusPeminjaman::Ditinjau);

    $this->actingAs($this->admin)->post(route('admin.pengajuan.tolak', $p), ['alasan' => str_repeat('a', 1001)])
        ->assertSessionHasErrors('alasan');
    expect($p->fresh()->status)->toBe(StatusPeminjaman::Ditinjau);
});

test('label status mudah dibaca', function () {
    expect(StatusPeminjaman::Menunggu->label())->toBe('Menunggu')
        ->and(StatusPeminjaman::PembatalanDiajukan->label())->toBe('Pembatalan diajukan')
        ->and(StatusPeminjaman::TidakHadir->label())->toBe('Tidak Hadir');
});

test('waktu mulai dan berakhir diambil dari sesi paling awal dan paling akhir', function () {
    $p = pengajuan(StatusPeminjaman::Menunggu, '2026-12-10', [$this->sesi[2], $this->sesi[1]]);

    expect($p->fresh()->mulaiPada()->toDateTimeString())->toBe('2026-12-10 09:30:00')
        ->and($p->fresh()->berakhirPada()->toDateTimeString())->toBe('2026-12-10 15:00:00');
});

test('Pengajuan Saya juga memuat pengajuan tempat mahasiswa menjadi anggota, terbaru di atas', function () {
    $milikku = pengajuan();
    $lain = Peminjaman::create(['pengaju_id' => User::factory()->create()->id, 'lab_id' => $this->lab->id, 'tanggal' => '2026-12-11', 'keperluan' => 'Lain', 'status' => StatusPeminjaman::Menunggu]);
    $lain->anggota()->attach($this->pengaju);

    $this->actingAs($this->pengaju)->get(route('pengajuan.index'))
        ->assertInertia(fn (Assert $page) => $page->has('pengajuan', 2)
            ->where('pengajuan.0.id', $lain->id)
            ->where('pengajuan.1.id', $milikku->id));
});

test('detail pengajuan Disetujui yang belum dimulai menawarkan pembatalan', function () {
    $p = pengajuan(StatusPeminjaman::Disetujui);

    $this->actingAs($this->pengaju)->get(route('pengajuan.show', $p))
        ->assertInertia(fn (Assert $page) => $page->where('bisaAjukanPembatalan', true)->where('blokirPembatalanHari', 14));
});

test('detail pengajuan yang belum disetujui atau sudah dimulai tidak menawarkan pembatalan', function () {
    $menunggu = pengajuan();
    $sudahMulai = pengajuan(StatusPeminjaman::Disetujui, '2026-11-30', [$this->sesi[0]]);

    foreach ([$menunggu, $sudahMulai] as $p) {
        $this->actingAs($this->pengaju)->get(route('pengajuan.show', $p))
            ->assertInertia(fn (Assert $page) => $page->where('bisaAjukanPembatalan', false));
    }
});

test('perintah kedaluwarsa tanpa pengajuan yang lewat melaporkan nol', function () {
    pengajuan();

    $this->artisan('pinjamlab:kedaluwarsakan')->expectsOutput('0 pengajuan kedaluwarsa.')->assertSuccessful();
});
