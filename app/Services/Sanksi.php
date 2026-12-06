<?php

namespace App\Services;

use App\Models\Peminjaman;
use App\Models\RiwayatBlokir;
use App\Models\User;
use App\Notifications\AkunDiblokir;
use App\Notifications\BlokirDicabut;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** Blokir mahasiswa. Blokir bertumpuk memakai tanggal berakhir paling lambat. */
class Sanksi
{
    public function blokir(User $mahasiswa, int $hari, string $alasan, ?Peminjaman $asal = null): RiwayatBlokir
    {
        return DB::transaction(function () use ($mahasiswa, $hari, $alasan, $asal) {
            $user = User::lockForUpdate()->findOrFail($mahasiswa->id);
            $sampai = now()->addDays($hari);

            $riwayat = RiwayatBlokir::create([
                'user_id' => $user->id,
                'peminjaman_id' => $asal?->id,
                'alasan' => $alasan,
                'berlaku_sampai' => $sampai,
            ]);

            if (! $user->diblokir_sampai || $user->diblokir_sampai->lt($sampai)) {
                $user->forceFill(['diblokir_sampai' => $sampai])->save();
            }

            $user->notify(new AkunDiblokir($alasan));
            // Objek pemanggil ikut tahu tanggal berakhirnya, seperti di cabutBlokir.
            $mahasiswa->forceFill(['diblokir_sampai' => $user->diblokir_sampai])->syncOriginalAttribute('diblokir_sampai');

            return $riwayat;
        });
    }

    public function cabutBlokir(User $mahasiswa, User $admin, string $catatan): void
    {
        if (trim($catatan) === '') {
            throw ValidationException::withMessages(['catatan' => 'Catatan pencabutan wajib diisi.']);
        }

        DB::transaction(function () use ($mahasiswa, $admin, $catatan) {
            RiwayatBlokir::where('user_id', $mahasiswa->id)
                ->whereNull('dicabut_pada')
                ->where('berlaku_sampai', '>', now())
                ->update(['dicabut_oleh' => $admin->id, 'dicabut_pada' => now(), 'catatan_cabut' => trim($catatan)]);

            // Update langsung: objek yang dimuat sebelum diblokir menganggap kolomnya sudah null, jadi save() tidak menulis apa-apa.
            User::whereKey($mahasiswa->id)->update(['diblokir_sampai' => null]);
            $mahasiswa->forceFill(['diblokir_sampai' => null])->syncOriginalAttribute('diblokir_sampai');
        });

        $mahasiswa->notify(new BlokirDicabut(trim($catatan)));
    }

    public function sedangDiblokir(User $mahasiswa): bool
    {
        return (bool) $mahasiswa->diblokir_sampai?->isFuture();
    }

    /** @return array{sampai: string, alasan: string|null}|null */
    public function infoBlokir(User $mahasiswa): ?array
    {
        if (! $this->sedangDiblokir($mahasiswa)) {
            return null;
        }

        return [
            'sampai' => (string) $mahasiswa->diblokir_sampai?->toDateTimeString(),
            'alasan' => RiwayatBlokir::where('user_id', $mahasiswa->id)
                ->whereNull('dicabut_pada')
                ->where('berlaku_sampai', '>', now())
                ->orderByDesc('berlaku_sampai')
                ->value('alasan'),
        ];
    }
}
