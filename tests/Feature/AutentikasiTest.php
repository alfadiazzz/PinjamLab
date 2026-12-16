<?php

use App\Enums\Peran;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;

beforeEach(function () {
    // Rute uji untuk memeriksa middleware peran tanpa bergantung pada halaman yang belum dibuat.
    Route::middleware(['web', 'auth', 'admin'])->get('/_uji/admin', fn () => 'halaman admin');
    Route::middleware(['web', 'auth', 'mahasiswa'])->get('/_uji/mahasiswa', fn () => 'halaman mahasiswa');
});

test('login dengan NIM dan password yang benar berhasil', function () {
    $user = User::factory()->create(['nim' => '235150200111001']);

    $this->post(route('login.store'), [
        'nim' => '235150200111001',
        'password' => 'password',
    ])->assertRedirect(route('dashboard', absolute: false));

    $this->assertAuthenticatedAs($user);
});

test('login dengan password salah gagal', function () {
    User::factory()->create(['nim' => '235150200111001']);

    $this->post(route('login.store'), [
        'nim' => '235150200111001',
        'password' => 'salah-total',
    ])->assertSessionHasErrors('nim');

    $this->assertGuest();
});

test('login dengan email tidak bisa dipakai', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertGuest();
});

test('akun nonaktif ditolak walau password benar', function () {
    User::factory()->nonaktif()->create(['nim' => '235150200111002']);

    $this->post(route('login.store'), [
        'nim' => '235150200111002',
        'password' => 'password',
    ])->assertSessionHasErrors('nim');

    $this->assertGuest();
});

test('halaman daftar tidak ada', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [
        'name' => 'Penyusup',
        'email' => 'penyusup@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertNotFound();

    expect(User::count())->toBe(0);
});

test('mahasiswa yang wajib ganti password diarahkan ke halaman ganti password dari halaman mana pun', function () {
    $user = User::factory()->wajibGantiPassword()->create();

    $this->actingAs($user);

    $this->get(route('dashboard'))->assertRedirect(route('password.wajib'));
    $this->get(route('profile.edit'))->assertRedirect(route('password.wajib'));
    $this->get('/_uji/mahasiswa')->assertRedirect(route('password.wajib'));
    $this->get(route('password.wajib'))->assertOk();
});

test('mahasiswa yang wajib ganti password tetap bisa keluar', function () {
    $user = User::factory()->wajibGantiPassword()->create();

    $this->actingAs($user)->post(route('logout'))->assertRedirect(route('home'));

    $this->assertGuest();
});

test('setelah ganti password, tanda wajibnya hilang', function () {
    $user = User::factory()->wajibGantiPassword()->create();

    $this->actingAs($user)
        ->put(route('password.wajib.update'), [
            'current_password' => 'password',
            'password' => 'sandi-baru-yang-panjang',
            'password_confirmation' => 'sandi-baru-yang-panjang',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('dashboard', absolute: false));

    $user->refresh();
    expect($user->wajib_ganti_password)->toBeFalse()
        ->and(Hash::check('sandi-baru-yang-panjang', $user->password))->toBeTrue();

    $this->get(route('dashboard'))->assertOk();
});

test('ganti password ditolak kalau password lama salah atau konfirmasi tidak cocok', function () {
    $user = User::factory()->wajibGantiPassword()->create();

    $this->actingAs($user)
        ->put(route('password.wajib.update'), [
            'current_password' => 'bukan-password-lama',
            'password' => 'sandi-baru-yang-panjang',
            'password_confirmation' => 'beda',
        ])
        ->assertSessionHasErrors(['current_password', 'password']);

    expect($user->refresh()->wajib_ganti_password)->toBeTrue();
});

test('mahasiswa tidak bisa membuka halaman admin', function () {
    $this->actingAs(User::factory()->create())
        ->get('/_uji/admin')
        ->assertForbidden();
});

test('admin tidak bisa membuka halaman mahasiswa', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get('/_uji/mahasiswa')
        ->assertForbidden();
});

test('setiap peran bisa membuka halamannya sendiri', function () {
    $this->actingAs(User::factory()->admin()->create())->get('/_uji/admin')->assertOk();
    $this->actingAs(User::factory()->create())->get('/_uji/mahasiswa')->assertOk();
});

test('tamu yang membuka halaman berperan diarahkan ke login', function () {
    $this->get('/_uji/admin')->assertRedirect(route('login'));
});

test('akun baru berperan mahasiswa, aktif, dan wajib ganti password', function () {
    $user = User::create([
        'nim' => '235150200111003',
        'name' => 'Mahasiswa Baru',
        'email' => 'baru@example.com',
        'password' => 'password',
    ])->refresh();

    expect($user->peran)->toBe(Peran::Mahasiswa)
        ->and($user->aktif)->toBeTrue()
        ->and($user->wajib_ganti_password)->toBeTrue()
        ->and($user->diblokir_sampai)->toBeNull();
});

test('NIM harus unik', function () {
    User::factory()->create(['nim' => '235150200111004']);

    User::factory()->create(['nim' => '235150200111004']);
})->throws(UniqueConstraintViolationException::class);

test('seeder membuat akun admin yang wajib ganti password', function () {
    $this->seed(DatabaseSeeder::class);

    $admin = User::where('peran', Peran::Admin)->sole();

    expect($admin->wajib_ganti_password)->toBeTrue()
        ->and($admin->aktif)->toBeTrue();
});

test('fitur bawaan di luar rancangan tidak tersedia', function (string $metode, string $alamat) {
    $this->actingAs(User::factory()->create())
        ->call($metode, $alamat)
        ->assertNotFound();
})->with([
    'lupa password' => ['GET', '/forgot-password'],
    'kirim tautan reset' => ['POST', '/forgot-password'],
    'reset password' => ['GET', '/reset-password/token-apa-saja'],
    'verifikasi email' => ['GET', '/email/verify'],
    'kirim ulang verifikasi' => ['POST', '/email/verification-notification'],
    'tantangan 2FA' => ['GET', '/two-factor-challenge'],
    'aktifkan 2FA' => ['POST', '/user/two-factor-authentication'],
    'login passkey' => ['POST', '/passkeys/login'],
    'daftar passkey' => ['POST', '/user/passkeys'],
]);

test('halaman keamanan hanya berisi ganti password', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('security.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('settings/security')
            ->missing('canManageTwoFactor')
            ->missing('canManagePasskeys'));
});

test('mahasiswa tidak bisa menghapus akunnya sendiri', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->delete('/settings/profile', ['password' => 'password'])
        ->assertMethodNotAllowed();

    expect($user->fresh())->not->toBeNull();
});

test('form ganti password dibatasi 6 percobaan per menit', function () {
    $user = User::factory()->create();

    foreach (range(1, 6) as $i) {
        $this->actingAs($user)->put(route('password.wajib.update'), [])->assertSessionHasErrors();
    }

    $this->actingAs($user)->put(route('password.wajib.update'), [])->assertStatus(429);
});

test('password baru yang sama dengan password lama ditolak', function () {
    $user = User::factory()->wajibGantiPassword()->create();

    $this->actingAs($user)
        ->put(route('password.wajib.update'), [
            'current_password' => 'password',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])
        ->assertSessionHasErrors('password');

    expect($user->fresh()->wajib_ganti_password)->toBeTrue();
});
