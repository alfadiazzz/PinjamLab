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
        $admin = User::firstOrNew(['nim' => config('pinjamlab.admin.nim')]);

        if (! $admin->exists) {
            $admin->forceFill([
                'name' => config('pinjamlab.admin.nama'),
                'email' => config('pinjamlab.admin.email'),
                'password' => config('pinjamlab.admin.password'),
                'peran' => Peran::Admin,
                'aktif' => true,
                'wajib_ganti_password' => true,
            ])->save();
        }
    }
}
