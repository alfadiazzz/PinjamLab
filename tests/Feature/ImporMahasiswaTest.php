<?php

use App\Enums\Peran;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer;

function csvMahasiswa(string $isi, string $nama = 'mahasiswa.csv'): UploadedFile
{
    return UploadedFile::fake()->createWithContent($nama, $isi);
}

function xlsxMahasiswa(array $baris): UploadedFile
{
    $path = tempnam(sys_get_temp_dir(), 'impor').'.xlsx';
    $writer = new Writer;
    $writer->openToFile($path);
    foreach ($baris as $isi) {
        $writer->addRow(Row::fromValues($isi));
    }
    $writer->close();

    return new UploadedFile($path, 'mahasiswa.xlsx', null, null, true);
}

/** Mengimpor sebagai admin dan mengembalikan hasil impor dari flash. */
function impor(UploadedFile $file): array
{
    test()->actingAs(User::factory()->admin()->create())
        ->post(route('admin.mahasiswa.impor'), ['file' => $file])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.mahasiswa.index'));

    return session('inertia.flash_data')['hasilImpor'];
}

test('impor CSV membuat akun mahasiswa aktif yang wajib ganti password', function () {
    $hasil = impor(csvMahasiswa(
        "nim,nama,email,password\n".
        "235150200111001,Budi Santoso,budi@student.ub.ac.id,rahasia-budi\n".
        "235150200111002,Sari Dewi,sari@student.ub.ac.id,rahasia-sari\n"
    ));

    expect($hasil['dibuat'])->toBe(2)
        ->and($hasil['diperbarui'])->toBe(0)
        ->and($hasil['gagal'])->toBe([]);

    $budi = User::where('nim', '235150200111001')->sole();
    expect($budi->name)->toBe('Budi Santoso')
        ->and($budi->email)->toBe('budi@student.ub.ac.id')
        ->and($budi->peran)->toBe(Peran::Mahasiswa)
        ->and($budi->aktif)->toBeTrue()
        ->and($budi->wajib_ganti_password)->toBeTrue()
        ->and(Hash::check('rahasia-budi', $budi->password))->toBeTrue();
});

test('impor XLSX juga bisa', function () {
    $hasil = impor(xlsxMahasiswa([
        ['NIM', 'Nama', 'Email', 'Password'],
        [235150200111003, 'Andi', 'andi@student.ub.ac.id', 'rahasia-andi'],
    ]));

    expect($hasil['dibuat'])->toBe(1);
    expect(User::where('nim', '235150200111003')->exists())->toBeTrue();
});

test('CSV dengan pemisah titik koma dari Excel Indonesia terbaca', function () {
    $hasil = impor(csvMahasiswa("nim;nama;email\n235150200111004;Rina;rina@student.ub.ac.id\n"));

    expect($hasil['dibuat'])->toBe(1);
});

test('impor ulang memperbarui nama dan email berdasarkan NIM tanpa menghapus akun lain', function () {
    $lama = User::factory()->create(['nim' => '235150200111005', 'name' => 'Nama Lama', 'email' => 'lama@student.ub.ac.id']);
    $lain = User::factory()->create(['nim' => '235150200111006']);
    $hashLama = $lama->password;

    $hasil = impor(csvMahasiswa("nim,nama,email,password\n235150200111005,Nama Baru,baru@student.ub.ac.id,diabaikan\n"));

    expect($hasil['dibuat'])->toBe(0)->and($hasil['diperbarui'])->toBe(1);
    $lama->refresh();
    expect($lama->name)->toBe('Nama Baru')
        ->and($lama->email)->toBe('baru@student.ub.ac.id')
        ->and($lama->password)->toBe($hashLama)
        ->and($lain->fresh())->not->toBeNull();
});

test('baris tanpa NIM atau NIM ganda dilaporkan gagal tanpa membatalkan baris lain', function () {
    $hasil = impor(csvMahasiswa(
        "nim,nama,email\n".
        "235150200111007,Satu,satu@student.ub.ac.id\n".
        ",Tanpa NIM,tanpa@student.ub.ac.id\n".
        "235150200111008,Ganda A,ganda-a@student.ub.ac.id\n".
        "235150200111008,Ganda B,ganda-b@student.ub.ac.id\n".
        "235150200111009,Dua,dua@student.ub.ac.id\n"
    ));

    expect($hasil['dibuat'])->toBe(2)
        ->and(collect($hasil['gagal'])->pluck('baris')->all())->toBe([3, 4, 5])
        ->and($hasil['gagal'][0]['alasan'])->toContain('NIM')
        ->and($hasil['gagal'][1]['alasan'])->toContain('ganda');

    expect(User::whereIn('nim', ['235150200111007', '235150200111009'])->count())->toBe(2)
        ->and(User::where('nim', '235150200111008')->exists())->toBeFalse();
});

test('baris dengan email salah atau milik NIM lain dilaporkan gagal', function () {
    User::factory()->create(['nim' => '235150200111010', 'email' => 'dipakai@student.ub.ac.id']);

    $hasil = impor(csvMahasiswa(
        "nim,nama,email\n".
        "235150200111011,Salah Format,bukan-email\n".
        "235150200111012,Rebutan,dipakai@student.ub.ac.id\n"
    ));

    expect($hasil['dibuat'])->toBe(0)
        ->and(collect($hasil['gagal'])->pluck('baris')->all())->toBe([2, 3]);
});

test('NIM milik admin tidak bisa ditimpa lewat impor', function () {
    User::factory()->admin()->create(['nim' => 'admin-lab', 'name' => 'Admin Asli']);

    $hasil = impor(csvMahasiswa("nim,nama,email\nadmin-lab,Penyusup,penyusup@student.ub.ac.id\n"));

    expect($hasil['gagal'])->toHaveCount(1)
        ->and(User::where('nim', 'admin-lab')->sole()->name)->toBe('Admin Asli');
});

test('password kosong diganti password acak yang bisa diunduh satu kali', function () {
    $hasil = impor(csvMahasiswa(
        "nim,nama,email,password\n".
        "235150200111013,Tanpa Sandi,tanpa-sandi@student.ub.ac.id,\n".
        "235150200111014,Ada Sandi,ada-sandi@student.ub.ac.id,rahasia\n"
    ));

    expect($hasil['jumlahPasswordAcak'])->toBe(1);

    $admin = User::where('peran', Peran::Admin)->first();
    $unduh = $this->actingAs($admin)->get(route('admin.mahasiswa.password-awal', $hasil['tokenPasswordAcak']));
    $unduh->assertOk()->assertDownload();

    $csv = $unduh->streamedContent();
    expect($csv)->toContain('235150200111013')->not->toContain('235150200111014');
    $password = str_getcsv(trim(explode("\n", trim($csv))[1]))[3];
    expect(Hash::check($password, User::where('nim', '235150200111013')->sole()->password))->toBeTrue();

    $this->actingAs($admin)
        ->get(route('admin.mahasiswa.password-awal', $hasil['tokenPasswordAcak']))
        ->assertNotFound();
});

test('file selain CSV atau XLSX ditolak', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.mahasiswa.impor'), ['file' => UploadedFile::fake()->create('mahasiswa.pdf', 10, 'application/pdf')])
        ->assertSessionHasErrors('file');
});

test('file tanpa kolom nim, nama, atau email ditolak', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.mahasiswa.impor'), ['file' => csvMahasiswa("nomor,nama\n1,Budi\n")])
        ->assertSessionHasErrors('file');

    expect(User::where('peran', Peran::Mahasiswa)->count())->toBe(0);
});

test('admin melihat daftar mahasiswa tanpa akun admin', function () {
    User::factory()->create(['nim' => '235150200111015']);
    User::factory()->nonaktif()->wajibGantiPassword()->create(['nim' => '235150200111016']);

    $this->actingAs(User::factory()->admin()->create(['nim' => 'admin']))
        ->get(route('admin.mahasiswa.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/mahasiswa')
            ->has('mahasiswa.data', 2)
            ->where('mahasiswa.data.0.nim', '235150200111015')
            ->where('ringkasan', ['total' => 2, 'aktif' => 1, 'nonaktif' => 1, 'belumGantiPassword' => 1]));
});

test('admin bisa menonaktifkan dan mengaktifkan lagi akun mahasiswa', function () {
    $admin = User::factory()->admin()->create();
    $mahasiswa = User::factory()->create();

    $this->actingAs($admin)->patch(route('admin.mahasiswa.status', $mahasiswa), ['aktif' => false])->assertRedirect();
    expect($mahasiswa->fresh()->aktif)->toBeFalse();

    $this->actingAs($admin)->patch(route('admin.mahasiswa.status', $mahasiswa), ['aktif' => true])->assertRedirect();
    expect($mahasiswa->fresh()->aktif)->toBeTrue();
});

test('mahasiswa yang dinonaktifkan langsung keluar dari sesi yang sedang berjalan', function () {
    $mahasiswa = User::factory()->nonaktif()->create();

    $this->actingAs($mahasiswa)->get(route('dashboard'))->assertRedirect(route('login'));
    $this->assertGuest();
});

test('reset password membuat akun wajib ganti password lagi', function () {
    $mahasiswa = User::factory()->create();

    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.mahasiswa.reset-password', $mahasiswa))
        ->assertRedirect();

    $passwordBaru = session('inertia.flash_data')['passwordBaru']['password'];
    $mahasiswa->refresh();
    expect($mahasiswa->wajib_ganti_password)->toBeTrue()
        ->and(Hash::check('password', $mahasiswa->password))->toBeFalse()
        ->and(Hash::check($passwordBaru, $mahasiswa->password))->toBeTrue();
});

test('admin tidak bisa dinonaktifkan atau direset lewat halaman mahasiswa', function () {
    $admin = User::factory()->admin()->create();
    $adminLain = User::factory()->admin()->create();

    $this->actingAs($admin)->patch(route('admin.mahasiswa.status', $adminLain), ['aktif' => false])->assertNotFound();
    $this->actingAs($admin)->post(route('admin.mahasiswa.reset-password', $adminLain))->assertNotFound();
    expect($adminLain->fresh()->aktif)->toBeTrue();
});

test('mahasiswa tidak bisa memakai halaman kelola mahasiswa', function () {
    $mahasiswa = User::factory()->create();
    $lain = User::factory()->create();

    $this->actingAs($mahasiswa)->get(route('admin.mahasiswa.index'))->assertForbidden();
    $this->actingAs($mahasiswa)->post(route('admin.mahasiswa.impor'), ['file' => csvMahasiswa("nim,nama,email\n1,a,a@a.id\n")])->assertForbidden();
    $this->actingAs($mahasiswa)->patch(route('admin.mahasiswa.status', $lain), ['aktif' => false])->assertForbidden();
    $this->actingAs($mahasiswa)->post(route('admin.mahasiswa.reset-password', $lain))->assertForbidden();
    $this->actingAs($mahasiswa)->get(route('admin.mahasiswa.password-awal', 'token-apa-saja'))->assertForbidden();
});

test('impor ulang tidak mengubah password akun yang sudah ada', function () {
    impor(csvMahasiswa("nim,nama,email,password\n235150200111001,Budi,budi@student.ub.ac.id,rahasia-lama\n"));
    impor(csvMahasiswa("nim,nama,email,password\n235150200111001,Budi Santoso,budi@student.ub.ac.id,rahasia-baru\n"));

    $budi = User::firstWhere('nim', '235150200111001');
    expect($budi->name)->toBe('Budi Santoso')
        ->and(Hash::check('rahasia-lama', $budi->password))->toBeTrue();
});

test('daftar mahasiswa diurutkan menurut NIM', function () {
    foreach (['235150200111003', '235150200111001', '235150200111002'] as $nim) {
        User::factory()->create(['nim' => $nim]);
    }

    $this->actingAs(User::factory()->admin()->create())->get(route('admin.mahasiswa.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('mahasiswa.data.0.nim', '235150200111001')
            ->where('mahasiswa.data.2.nim', '235150200111003'));
});

test('file impor lebih dari 2 MB ditolak', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.mahasiswa.impor'), ['file' => UploadedFile::fake()->create('mahasiswa.csv', 2049, 'text/csv')])
        ->assertSessionHasErrors('file');

    expect(User::where('peran', Peran::Mahasiswa)->count())->toBe(0);
});

test('token unduhan password yang tidak dikenal menghasilkan 404', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('admin.mahasiswa.password-awal', 'token-salah'))
        ->assertNotFound();
});

test('reset password menampilkan password baru sekali dan password lama tidak berlaku', function () {
    $mahasiswa = User::factory()->create(['password' => 'password-lama']);

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.mahasiswa.reset-password', $mahasiswa))->assertRedirect();

    $baru = session('inertia.flash_data')['passwordBaru'];
    expect($baru['nim'])->toBe($mahasiswa->nim)
        ->and(Hash::check('password-lama', $mahasiswa->fresh()->password))->toBeFalse()
        ->and(Hash::check($baru['password'], $mahasiswa->fresh()->password))->toBeTrue();
});

test('mengubah status akun tanpa nilai aktif ditolak', function () {
    $mahasiswa = User::factory()->create();

    $this->actingAs(User::factory()->admin()->create())
        ->patch(route('admin.mahasiswa.status', $mahasiswa), [])
        ->assertSessionHasErrors('aktif');

    expect($mahasiswa->fresh()->aktif)->toBeTrue();
});

test('judul kolom dengan huruf besar tetap terbaca', function () {
    $hasil = impor(csvMahasiswa("NIM,Nama,EMAIL\n235150200111001,Budi,budi@student.ub.ac.id\n"));

    expect($hasil['dibuat'])->toBe(1);
});

test('email hasil impor disimpan dengan huruf kecil', function () {
    impor(csvMahasiswa("nim,nama,email\n235150200111001,Budi,Budi.Santoso@Student.UB.ac.id\n"));

    expect(User::firstWhere('nim', '235150200111001')->email)->toBe('budi.santoso@student.ub.ac.id');
});

test('baris kosong dilewati dan nomor baris gagal tetap sesuai file', function () {
    $hasil = impor(csvMahasiswa("nim,nama,email\n235150200111001,Budi,budi@student.ub.ac.id\n,,\n235150200111002,,sari@student.ub.ac.id\n"));

    expect($hasil['dibuat'])->toBe(1)
        ->and($hasil['gagal'])->toHaveCount(1)
        ->and($hasil['gagal'][0]['baris'])->toBe(4);
});

test('spasi di sekitar nilai dibuang', function () {
    impor(csvMahasiswa("nim,nama,email\n 235150200111001 ,  Budi Santoso ,budi@student.ub.ac.id \n"));

    $budi = User::firstWhere('nim', '235150200111001');
    expect($budi)->not->toBeNull()
        ->and($budi->name)->toBe('Budi Santoso')
        ->and($budi->email)->toBe('budi@student.ub.ac.id');
});

test('NIM dari sel angka Excel terbaca utuh 15 digit', function () {
    impor(xlsxMahasiswa([
        ['nim', 'nama', 'email'],
        [235150200111001, 'Budi', 'budi@student.ub.ac.id'],
    ]));

    expect(User::where('nim', '235150200111001')->exists())->toBeTrue();
});

test('file xlsx yang rusak ditolak dengan pesan yang jelas', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.mahasiswa.impor'), ['file' => csvMahasiswa('bukan isi xlsx', 'mahasiswa.xlsx')])
        ->assertSessionHasErrors(['file' => 'File tidak bisa dibaca. Pastikan formatnya .csv atau .xlsx.']);
});

test('urutan kolom di file boleh berbeda', function () {
    impor(csvMahasiswa("email,nama,nim\nbudi@student.ub.ac.id,Budi,235150200111001\n"));

    $budi = User::firstWhere('nim', '235150200111001');
    expect($budi->name)->toBe('Budi')
        ->and($budi->email)->toBe('budi@student.ub.ac.id');
});

test('file yang hanya berisi judul kolom tidak membuat akun apa pun', function () {
    $hasil = impor(csvMahasiswa("nim,nama,email\n"));

    expect($hasil['dibuat'])->toBe(0)
        ->and($hasil['diperbarui'])->toBe(0)
        ->and($hasil['gagal'])->toBe([]);
});
