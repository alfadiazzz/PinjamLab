<?php

use App\Enums\StatusPeminjaman;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\Sesi;
use App\Models\User;
use App\Notifications\AkunDiblokir;
use App\Notifications\BlokirDicabut;
use App\Notifications\PembatalanBaru;
use App\Notifications\PengajuanBaru;
use App\Notifications\StatusPengajuanBerubah;
use App\Services\AlurStatus;
use App\Services\PengajuanPeminjaman;
use App\Services\Sanksi;
use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('local');
    $this->travelTo(CarbonImmutable::parse('2026-11-30 10:00'));
    $this->lab = Lab::create(['nama' => 'Lab Komputer 1', 'kapasitas' => 40, 'hari_operasional' => [1, 2, 3, 4, 5]]);
    $this->sesi = Sesi::orderBy('urutan')->get();
    $this->pengaju = User::factory()->create();
    $this->teman = User::factory()->create();
    $this->admin = User::factory()->admin()->create();
    $this->alur = app(AlurStatus::class);
});

function pinjamanNotif(StatusPeminjaman $status, string $tanggal = '2026-12-10'): Peminjaman
{
    $t = test();
    $p = Peminjaman::create([
        'pengaju_id' => $t->pengaju->id, 'lab_id' => $t->lab->id, 'tanggal' => $tanggal,
        'keperluan' => 'Latihan lomba', 'status' => $status,
    ]);
    $p->anggota()->attach([$t->pengaju->id, $t->teman->id]);
    $p->sesi()->attach($t->sesi[0]);
    KunciSesi::create(['lab_id' => $t->lab->id, 'tanggal' => $tanggal, 'sesi_id' => $t->sesi[0]->id, 'peminjaman_id' => $p->id]);

    return $p;
}

test('pengaju menerima notifikasi saat status pengajuannya diputuskan', function (StatusPeminjaman $asal, Closure $aksi, string $tujuan) {
    $p = pinjamanNotif($asal);

    $aksi($this->alur, $p);

    $notif = $this->pengaju->notifications()->sole();
    expect($notif->type)->toBe(StatusPengajuanBerubah::class)
        ->and($notif->data['status'])->toBe($tujuan)
        ->and($notif->data['peminjaman_id'])->toBe($p->id)
        ->and($notif->data['judul'])->not->toBeEmpty()
        ->and($this->teman->notifications()->count())->toBe(0);
})->with([
    'Disetujui' => [StatusPeminjaman::Ditinjau, fn ($alur, $p) => $alur->setujui($p), 'disetujui'],
    'Ditolak' => [StatusPeminjaman::Ditinjau, fn ($alur, $p) => $alur->tolak($p, 'Surat tidak terbaca'), 'ditolak'],
    'Dibatalkan admin' => [StatusPeminjaman::Disetujui, fn ($alur, $p) => $alur->batalkanOlehAdmin($p, 'Lab rusak'), 'dibatalkan'],
    'Konfirmasi pembatalan tanpa sanksi' => [StatusPeminjaman::PembatalanDiajukan, fn ($alur, $p) => $alur->konfirmasiPembatalan($p, false), 'dibatalkan'],
]);

test('pengaju menerima notifikasi saat pengajuannya kedaluwarsa', function () {
    $p = pinjamanNotif(StatusPeminjaman::Menunggu);
    $this->travelTo(CarbonImmutable::parse('2026-12-10 07:00'));

    $this->artisan('pinjamlab:kedaluwarsakan')->assertSuccessful();

    expect($this->pengaju->notifications()->sole()->data['status'])->toBe('kedaluwarsa');
});

test('pembatalan oleh mahasiswa sendiri tidak membuat notifikasi untuknya', function () {
    $p = pinjamanNotif(StatusPeminjaman::Menunggu);

    $this->alur->batalkanOlehMahasiswa($p, $this->pengaju);

    expect($this->pengaju->notifications()->count())->toBe(0);
});

test('setiap mahasiswa yang diblokir menerima tanggal berakhirnya, dan diberi tahu saat dicabut', function () {
    $p = pinjamanNotif(StatusPeminjaman::PembatalanDiajukan);

    $this->alur->konfirmasiPembatalan($p, true);

    foreach ([$this->pengaju, $this->teman] as $mhs) {
        $blokir = $mhs->notifications()->where('type', AkunDiblokir::class)->sole();
        expect($blokir->data['diblokir_sampai'])->toBe('2026-12-14 10:00:00');
    }

    app(Sanksi::class)->cabutBlokir($this->teman, $this->admin, 'Alasan darurat');

    expect($this->teman->notifications()->where('type', BlokirDicabut::class)->count())->toBe(1)
        ->and($this->pengaju->notifications()->where('type', BlokirDicabut::class)->count())->toBe(0);
});

test('admin menerima notifikasi untuk pengajuan baru dan pembatalan baru', function () {
    $adminLain = User::factory()->admin()->create();

    $p = app(PengajuanPeminjaman::class)->ajukan(
        $this->pengaju, $this->lab, CarbonImmutable::parse('2026-12-09'), [$this->sesi[0]->id],
        'Latihan lomba', [], UploadedFile::fake()->create('surat.pdf', 100, 'application/pdf'),
    );

    expect($this->admin->notifications()->sole()->type)->toBe(PengajuanBaru::class)
        ->and($adminLain->notifications()->count())->toBe(1)
        ->and($this->pengaju->notifications()->count())->toBe(0);

    $p->update(['status' => StatusPeminjaman::Disetujui]);
    $this->alur->ajukanPembatalan($p, $this->pengaju, 'Lomba diundur');

    expect($this->admin->notifications()->where('type', PembatalanBaru::class)->count())->toBe(1);
});

test('notifikasi bisa ditandai dibaca, dan jumlah belum dibaca berkurang', function () {
    $this->alur->setujui(pinjamanNotif(StatusPeminjaman::Ditinjau));
    $this->alur->tolak(pinjamanNotif(StatusPeminjaman::Ditinjau, '2026-12-11'), 'Bentrok');
    $pertama = $this->pengaju->notifications()->oldest()->first();

    $this->actingAs($this->pengaju)->get(route('notifikasi.index'))
        ->assertInertia(fn (Assert $page) => $page->component('notifikasi')
            ->has('notifikasi.data', 2)
            ->where('notifikasiBelumDibaca', 2));

    $this->actingAs($this->pengaju)->post(route('notifikasi.baca', $pertama->id))
        ->assertRedirect($pertama->data['url']);
    expect($this->pengaju->unreadNotifications()->count())->toBe(1);

    $this->actingAs($this->teman)->post(route('notifikasi.baca', $pertama->id))->assertNotFound();

    $this->actingAs($this->pengaju)->post(route('notifikasi.baca-semua'));
    expect($this->pengaju->unreadNotifications()->count())->toBe(0);
});

test('urutan notifikasi tetap terbaru di atas meskipun created_at sama persis', function () {
    $waktu = now();
    $urutanMasuk = [
        ['id' => '00000000-0000-4000-8000-000000000001', 'judul' => 'Notifikasi Pertama'],
        ['id' => 'ffffffff-ffff-4fff-8fff-ffffffffffff', 'judul' => 'Notifikasi Kedua'],
        ['id' => '55555555-5555-4555-8555-555555555555', 'judul' => 'Notifikasi Ketiga'],
    ];

    foreach ($urutanMasuk as $item) {
        DB::table('notifications')->insert([
            'id' => $item['id'],
            'type' => StatusPengajuanBerubah::class,
            'notifiable_type' => User::class,
            'notifiable_id' => $this->pengaju->id,
            'data' => json_encode(['judul' => $item['judul'], 'pesan' => 'Tes', 'url' => '/pengajuan']),
            'read_at' => null,
            'created_at' => $waktu,
            'updated_at' => $waktu,
        ]);
    }

    $this->actingAs($this->pengaju)->get(route('notifikasi.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('notifikasi')
            ->has('notifikasi.data', 3)
            ->where('notifikasi.data.0.id', '55555555-5555-4555-8555-555555555555')
            ->where('notifikasi.data.1.id', 'ffffffff-ffff-4fff-8fff-ffffffffffff')
            ->where('notifikasi.data.2.id', '00000000-0000-4000-8000-000000000001'));
});

test('tandai semua dibaca tidak menyentuh notifikasi pengguna lain', function () {
    $this->alur->setujui(pinjamanNotif(StatusPeminjaman::Ditinjau));
    $this->teman->notify(new BlokirDicabut('Alasan darurat'));

    $this->actingAs($this->pengaju)->post(route('notifikasi.baca-semua'))->assertRedirect();

    expect($this->pengaju->unreadNotifications()->count())->toBe(0)
        ->and($this->teman->unreadNotifications()->count())->toBe(1);
});

test('halaman notifikasi menampilkan 20 notifikasi per halaman', function () {
    foreach (range(1, 21) as $i) {
        $this->pengaju->notify(new BlokirDicabut("Catatan {$i}"));
    }

    $this->actingAs($this->pengaju)->get(route('notifikasi.index'))
        ->assertInertia(fn (Assert $page) => $page->has('notifikasi.data', 20)->where('notifikasi.total', 21));
});

test('notifikasi pengajuan baru memuat nama pengaju, lab, tanggal, dan tautan ke detailnya', function () {
    $p = pinjamanNotif(StatusPeminjaman::Menunggu);

    $data = (new PengajuanBaru($p))->toArray($this->admin);

    expect($data['judul'])->toBe('Pengajuan baru')
        ->and($data['pesan'])->toBe("{$this->pengaju->name} mengajukan Lab Komputer 1, Kamis, 10 Desember 2026.")
        ->and($data['url'])->toBe("/admin/pengajuan/{$p->id}");
});

test('notifikasi pembatalan baru memuat alasan dan mengarah ke halaman pembatalan', function () {
    $p = pinjamanNotif(StatusPeminjaman::PembatalanDiajukan);
    $p->update(['alasan_batal' => 'Lomba diundur.']);

    $data = (new PembatalanBaru($p))->toArray($this->admin);

    expect($data['pesan'])->toEndWith('Alasan: Lomba diundur.')
        ->and($data['url'])->toBe('/admin/pembatalan');
});

test('notifikasi disetujui mengingatkan pengaju membawa KTM', function () {
    $data = (new StatusPengajuanBerubah(pinjamanNotif(StatusPeminjaman::Disetujui)))->toArray($this->pengaju);

    expect($data['judul'])->toBe('Pengajuan disetujui')
        ->and($data['pesan'])->toBe('Lab Komputer 1, Kamis, 10 Desember 2026. Bawa KTM ke lab untuk ditukar kartu akses.');
});

test('notifikasi ditolak menyertakan alasan penolakan', function () {
    $p = pinjamanNotif(StatusPeminjaman::Ditolak);
    $p->update(['alasan_tolak' => 'Surat belum ditandatangani.']);

    $data = (new StatusPengajuanBerubah($p))->toArray($this->pengaju);

    expect($data['judul'])->toBe('Pengajuan ditolak')
        ->and($data['pesan'])->toEndWith('Alasan: Surat belum ditandatangani.');
});

test('notifikasi kedaluwarsa menjelaskan bahwa admin belum memproses', function () {
    $data = (new StatusPengajuanBerubah(pinjamanNotif(StatusPeminjaman::Kedaluwarsa)))->toArray($this->pengaju);

    expect($data['judul'])->toBe('Pengajuan kedaluwarsa')
        ->and($data['pesan'])->toEndWith('Belum diproses admin saat sesinya dimulai.');
});

test('notifikasi pembatalan oleh admin menyebut tanpa sanksi beserta alasannya', function () {
    $p = pinjamanNotif(StatusPeminjaman::Dibatalkan);
    $p->update(['dibatalkan_oleh_admin' => true, 'alasan_batal' => 'AC rusak.']);

    $data = (new StatusPengajuanBerubah($p))->toArray($this->pengaju);

    expect($data['judul'])->toBe('Peminjaman dibatalkan')
        ->and($data['pesan'])->toEndWith('Dibatalkan admin tanpa sanksi. Alasan: AC rusak.');
});

test('notifikasi pembatalan yang dikonfirmasi membedakan dengan dan tanpa sanksi', function () {
    $denganSanksi = pinjamanNotif(StatusPeminjaman::Dibatalkan);
    $denganSanksi->update(['dibatalkan_dengan_sanksi' => true]);
    $tanpaSanksi = pinjamanNotif(StatusPeminjaman::Dibatalkan, '2026-12-11');
    $tanpaSanksi->update(['dibatalkan_dengan_sanksi' => false]);

    expect((new StatusPengajuanBerubah($denganSanksi))->toArray($this->pengaju)['pesan'])->toEndWith('dikonfirmasi dengan sanksi blokir.')
        ->and((new StatusPengajuanBerubah($tanpaSanksi))->toArray($this->pengaju)['pesan'])->toEndWith('dikonfirmasi tanpa sanksi.');
});

test('notifikasi blokir menyebut tanggal berakhir dalam bahasa Indonesia', function () {
    app(Sanksi::class)->blokir($this->pengaju, 14, 'Tidak hadir.');

    $data = (new AkunDiblokir('Tidak hadir.'))->toArray($this->pengaju->fresh());

    expect($data['judul'])->toBe('Akunmu diblokir')
        ->and($data['pesan'])->toBe('Tidak hadir. Kamu tidak bisa mengajukan peminjaman sampai 14 Desember 2026, 10.00.')
        ->and($data['diblokir_sampai'])->toBe('2026-12-14 10:00:00')
        ->and($data['url'])->toBe('/dashboard');
});

test('notifikasi blokir dicabut menyertakan catatan admin dan mengarah ke Jadwal Lab', function () {
    $data = (new BlokirDicabut('Alasan darurat.'))->toArray($this->pengaju);

    expect($data['pesan'])->toBe('Kamu bisa mengajukan peminjaman lagi. Catatan admin: Alasan darurat.')
        ->and($data['url'])->toBe('/jadwal');
});

test('tautan di notifikasi tersimpan sebagai alamat relatif', function () {
    $this->alur->setujui(pinjamanNotif(StatusPeminjaman::Ditinjau));

    expect($this->pengaju->notifications()->sole()->data['url'])->toStartWith('/')->not->toContain('://');
});

test('data pengguna yang dibagikan ke halaman tidak memuat password', function () {
    $this->actingAs($this->pengaju)->get(route('dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.nim', $this->pengaju->nim)
            ->missing('auth.user.password')
            ->missing('auth.user.remember_token'));
});

test('tamu di landing page mendapat jumlah notifikasi nol', function () {
    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page->where('notifikasiBelumDibaca', 0)->where('auth.user', null));
});

test('jumlah notifikasi belum dibaca ikut terkirim di halaman mana pun', function () {
    $this->alur->setujui(pinjamanNotif(StatusPeminjaman::Ditinjau));

    $this->actingAs($this->pengaju)->get(route('jadwal'))
        ->assertInertia(fn (Assert $page) => $page->component('mahasiswa/jadwal')->where('notifikasiBelumDibaca', 1));
});
