<?php

namespace Database\Seeders;

use App\Enums\Peran;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Akun admin lab. Login memakai kolom NIM; password awal wajib diganti saat login pertama.
     */
    public function run(): void
    {
        $admin = User::firstOrNew(['nim' => env('ADMIN_NIM', 'admin')]);

        if (! $admin->exists) {
            $admin->forceFill([
                'name' => env('ADMIN_NAMA', 'Admin Lab'),
                'email' => env('ADMIN_EMAIL', 'admin@pinjamlab.test'),
                'password' => env('ADMIN_PASSWORD', 'password'),
                'peran' => Peran::Admin,
                'aktif' => true,
                'wajib_ganti_password' => true,
                'email_verified_at' => now(),
            ])->save();
        }
    }
}
