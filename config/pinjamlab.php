<?php

return [
    // Akun admin awal yang dibuat seeder. Password ini wajib diganti saat login pertama.
    'admin' => [
        'nim' => env('ADMIN_NIM', 'admin'),
        'nama' => env('ADMIN_NAMA', 'Admin Lab'),
        'email' => env('ADMIN_EMAIL', 'admin@pinjamlab.test'),
        'password' => env('ADMIN_PASSWORD', 'password'),
    ],
];
