<?php

namespace App\Enums;

/** Status satu sesi di tabel jadwal yang dilihat mahasiswa. */
enum StatusSesi: string
{
    case Kosong = 'kosong';
    case Diajukan = 'diajukan';
    case Dipinjam = 'dipinjam';
    case Terpakai = 'terpakai';
    case Ditutup = 'ditutup';
}
