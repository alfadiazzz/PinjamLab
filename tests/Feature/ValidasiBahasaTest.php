<?php

use App\Models\User;

test('locale aplikasi memakai bahasa indonesia', function () {
    expect(app()->getLocale())->toBe('id');
});

test('pesan gagal login memakai bahasa indonesia', function () {
    User::factory()->create(['nim' => '245150200111099']);

    $respons = $this->post('/login', [
        'nim' => '245150200111099',
        'password' => 'password-salah',
    ]);

    $respons->assertSessionHasErrors('nim');
    $pesan = session('errors')->first('nim');

    expect($pesan)
        ->toContain('NIM atau password')
        ->not->toContain('These credentials');
});

test('pesan validasi wajib isi dan batas angka memakai bahasa indonesia', function () {
    $admin = User::factory()->admin()->create();

    $respons = $this->actingAs($admin)->post(route('admin.lab.store'), [
        'nama' => '',
        'kapasitas' => 0,
        'hari_operasional' => [1, 2, 3, 4, 5],
    ]);

    $respons->assertSessionHasErrors(['nama', 'kapasitas']);

    expect(session('errors')->first('nama'))
        ->toBe('Nama wajib diisi.')
        ->and(session('errors')->first('kapasitas'))
        ->toContain('minimal')
        ->not->toContain('must be at least');
});

test('pesan validasi ganti password memakai bahasa indonesia', function () {
    $mhs = User::factory()->create();

    $respons = $this->actingAs($mhs)->put(route('user-password.update'), [
        'current_password' => 'salah-banget',
        'password' => 'baru12345',
        'password_confirmation' => 'tidak-cocok',
    ]);

    $respons->assertSessionHasErrors(['current_password', 'password']);

    expect(session('errors')->first('current_password'))
        ->toContain('salah')
        ->not->toContain('incorrect')
        ->and(session('errors')->first('password'))
        ->toContain('tidak cocok')
        ->not->toContain('confirmation does not match');
});
