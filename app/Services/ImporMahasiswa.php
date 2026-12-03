<?php

namespace App\Services;

use App\Enums\Peran;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use OpenSpout\Reader\CSV\Options as OpsiCsv;
use OpenSpout\Reader\CSV\Reader as PembacaCsv;
use OpenSpout\Reader\XLSX\Reader as PembacaXlsx;
use SplFileObject;
use Throwable;

/**
 * Impor data mahasiswa dari .csv/.xlsx berkolom nim, nama, email, password (opsional).
 * Setiap baris diproses sendiri-sendiri: baris gagal dilaporkan, baris lain tetap masuk.
 */
class ImporMahasiswa
{
    /**
     * @return array{dibuat: int, diperbarui: int, gagal: list<array{baris: int, nim: string, alasan: string}>, jumlahPasswordAcak: int, tokenPasswordAcak: string|null}
     */
    public function impor(string $path, string $ekstensi): array
    {
        $baris = $this->baca($path, $ekstensi);
        $jumlahNim = array_count_values(array_filter(array_column($baris, 'nim')));

        $hasil = ['dibuat' => 0, 'diperbarui' => 0, 'gagal' => []];
        $passwordAcak = [];

        foreach ($baris as $data) {
            $alasan = $this->alasanGagal($data, $jumlahNim);

            if ($alasan) {
                $hasil['gagal'][] = ['baris' => $data['baris'], 'nim' => $data['nim'], 'alasan' => $alasan];

                continue;
            }

            $user = User::firstWhere('nim', $data['nim']);

            if ($user) {
                $user->update(['name' => $data['nama'], 'email' => $data['email']]);
                $hasil['diperbarui']++;

                continue;
            }

            $password = $data['password'];

            if ($password === '') {
                $password = Str::password(10, symbols: false);
                $passwordAcak[] = [$data['nim'], $data['nama'], $data['email'], $password];
            }

            // shortcut: hash bcrypt per baris ±1 menit per 1.000 baris; pindahkan ke antrean kalau impor seangkatan terasa lambat.
            User::create([
                'nim' => $data['nim'],
                'name' => $data['nama'],
                'email' => $data['email'],
                'password' => $password,
            ]);
            $hasil['dibuat']++;
        }

        $token = null;

        if ($passwordAcak) {
            $token = Str::random(40);
            Cache::put("password-awal:{$token}", encrypt($passwordAcak), now()->addHour());
        }

        return [...$hasil, 'jumlahPasswordAcak' => count($passwordAcak), 'tokenPasswordAcak' => $token];
    }

    /**
     * Mengambil daftar password acak satu kali saja; panggilan kedua mengembalikan null.
     *
     * @return list<list<string>>|null
     */
    public function ambilPasswordAcak(string $token): ?array
    {
        $data = Cache::pull("password-awal:{$token}");

        return $data ? decrypt($data) : null;
    }

    /**
     * @param  array{baris: int, nim: string, nama: string, email: string, password: string}  $data
     * @param  array<string, int>  $jumlahNim
     */
    private function alasanGagal(array $data, array $jumlahNim): ?string
    {
        if ($data['nim'] === '') {
            return 'NIM kosong.';
        }

        if ($jumlahNim[$data['nim']] > 1) {
            return 'NIM ganda di dalam file.';
        }

        $validator = Validator::make($data, [
            'nim' => ['max:30'],
            'nama' => ['required', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
        ], [
            'nim.max' => 'NIM terlalu panjang.',
            'nama.required' => 'Nama kosong.',
            'nama.max' => 'Nama terlalu panjang.',
            'email.required' => 'Email kosong.',
            'email.email' => 'Format email salah.',
            'email.max' => 'Email terlalu panjang.',
        ]);

        if ($validator->fails()) {
            return $validator->errors()->first();
        }

        $pemilik = User::firstWhere('nim', $data['nim']);

        if ($pemilik?->peran === Peran::Admin) {
            return 'NIM ini milik akun admin.';
        }

        if (User::where('email', $data['email'])->where('nim', '!=', $data['nim'])->exists()) {
            return 'Email sudah dipakai NIM lain.';
        }

        return null;
    }

    /** @return list<array{baris: int, nim: string, nama: string, email: string, password: string}> */
    private function baca(string $path, string $ekstensi): array
    {
        $pembaca = $ekstensi === 'xlsx'
            ? new PembacaXlsx
            : new PembacaCsv(new OpsiCsv(FIELD_DELIMITER: $this->pemisahCsv($path)));

        try {
            $pembaca->open($path);
            $semua = [];

            foreach ($pembaca->getSheetIterator() as $sheet) {
                foreach ($sheet->getRowIterator() as $nomor => $row) {
                    $semua[$nomor] = array_map($this->teks(...), $row->toArray());
                }

                break; // hanya sheet pertama
            }

            $pembaca->close();
        } catch (Throwable) {
            throw ValidationException::withMessages(['file' => 'File tidak bisa dibaca. Pastikan formatnya .csv atau .xlsx.']);
        }

        // array_shift akan menomori ulang kunci, padahal kunci = nomor baris di file.
        $judul = array_map(fn (string $kolom) => Str::lower($kolom), $semua[array_key_first($semua)] ?? []);
        unset($semua[array_key_first($semua)]);
        $kolom = array_flip($judul);

        if (! isset($kolom['nim'], $kolom['nama'], $kolom['email'])) {
            throw ValidationException::withMessages(['file' => 'Baris pertama file harus berisi kolom nim, nama, dan email (password opsional).']);
        }

        $baris = [];

        foreach ($semua as $nomor => $isi) {
            if (implode('', $isi) === '') {
                continue;
            }

            $baris[] = [
                'baris' => $nomor,
                'nim' => $isi[$kolom['nim']] ?? '',
                'nama' => $isi[$kolom['nama']] ?? '',
                'email' => Str::lower($isi[$kolom['email']] ?? ''),
                'password' => isset($kolom['password']) ? ($isi[$kolom['password']] ?? '') : '',
            ];
        }

        return $baris;
    }

    /** Excel berbahasa Indonesia menyimpan CSV dengan pemisah titik koma. */
    private function pemisahCsv(string $path): string
    {
        $baris = (string) (new SplFileObject($path))->fgets();

        return substr_count($baris, ';') > substr_count($baris, ',') ? ';' : ',';
    }

    private function teks(mixed $nilai): string
    {
        // NIM dari sel angka Excel bisa terbaca sebagai float; tulis ulang tanpa notasi ilmiah.
        return trim(is_float($nilai) ? sprintf('%.0f', $nilai) : (string) $nilai);
    }
}
