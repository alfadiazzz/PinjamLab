<?php

namespace App\Services;

use App\Enums\Peran;
use App\Enums\StatusPeminjaman;
use App\Enums\StatusSesi;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\Sesi;
use App\Models\User;
use App\Notifications\PengajuanBaru;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

/**
 * Mengajukan peminjaman. Semua aturan dicek di sini; "siapa cepat dia dapat" dijamin
 * oleh aturan unik kunci_sesi, bukan oleh pemeriksaan status di awal.
 */
class PengajuanPeminjaman
{
    public function __construct(
        private Pengaturan $pengaturan,
        private HariKerja $hariKerja,
        private KetersediaanSesi $ketersediaan,
    ) {}

    /**
     * @param  list<int>  $sesiIds
     * @param  list<string>  $nimAnggota  tanpa pengaju; pengaju selalu ikut otomatis
     */
    public function ajukan(User $pengaju, Lab $lab, CarbonImmutable $tanggal, array $sesiIds, string $keperluan, array $nimAnggota, UploadedFile $surat): Peminjaman
    {
        $this->cekTanggal($tanggal);
        $sesi = $this->cekSesi($lab, $tanggal, $sesiIds);
        $this->cekBatasAktif($pengaju); // cek awal supaya pesan cepat; yang mengikat ada di dalam transaksi
        $anggota = $this->cekAnggota($pengaju, $lab, $tanggal, $sesi, $nimAnggota);

        $path = null;

        try {
            $peminjaman = DB::transaction(function () use ($pengaju, $lab, $tanggal, $sesi, $keperluan, $anggota, $surat, &$path) {
                // Kiriman bersamaan dari pengaju yang sama antre di sini, lalu menghitung ulang batasnya.
                User::whereKey($pengaju->id)->lockForUpdate()->first();
                $this->cekBatasAktif($pengaju);

                $peminjaman = Peminjaman::create([
                    'pengaju_id' => $pengaju->id,
                    'lab_id' => $lab->id,
                    'tanggal' => $tanggal->toDateString(),
                    'keperluan' => $keperluan,
                    'status' => StatusPeminjaman::Menunggu,
                ]);
                $peminjaman->anggota()->attach($anggota->pluck('id'));
                $peminjaman->sesi()->attach($sesi->pluck('id'));

                foreach ($sesi as $s) {
                    KunciSesi::create([
                        'lab_id' => $lab->id,
                        'tanggal' => $tanggal->toDateString(),
                        'sesi_id' => $s->id,
                        'peminjaman_id' => $peminjaman->id,
                    ]);
                }

                $path = $surat->store('surat', 'local') ?: throw new RuntimeException('Surat gagal disimpan.');
                $peminjaman->update(['surat_path' => $path]);

                return $peminjaman;
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['sesi' => 'Maaf, sesi ini sudah diambil pengaju lain. Pilih sesi lain.']);
        } catch (Throwable $e) {
            if ($path) {
                Storage::disk('local')->delete($path);
            }

            throw $e;
        }

        Notification::send(User::where('peran', Peran::Admin)->get(), new PengajuanBaru($peminjaman));

        return $peminjaman;
    }

    private function cekTanggal(CarbonImmutable $tanggal): void
    {
        $cepat = $this->hariKerja->tanggalPalingCepat(now());
        $jauh = $this->hariKerja->tanggalPalingJauh(now());

        if ($tanggal->lt($cepat) || $tanggal->gt($jauh)) {
            throw ValidationException::withMessages([
                'tanggal' => "Tanggal pemakaian harus antara {$cepat->translatedFormat('j F Y')} dan {$jauh->translatedFormat('j F Y')}.",
            ]);
        }
    }

    /**
     * @param  list<int>  $sesiIds
     * @return Collection<int, Sesi>
     */
    private function cekSesi(Lab $lab, CarbonImmutable $tanggal, array $sesiIds): Collection
    {
        $sesi = Sesi::whereIn('id', $sesiIds)->orderBy('urutan')->get();
        $maks = $this->pengaturan->maksSesiBerurutan();

        if ($sesi->isEmpty() || $sesi->count() !== count(array_unique($sesiIds))) {
            throw ValidationException::withMessages(['sesi' => 'Pilih minimal satu sesi.']);
        }

        if ($sesi->count() > $maks) {
            throw ValidationException::withMessages(['sesi' => "Maksimal {$maks} sesi dalam satu pengajuan."]);
        }

        if ($sesi->last()->urutan - $sesi->first()->urutan !== $sesi->count() - 1) {
            throw ValidationException::withMessages(['sesi' => 'Sesi yang dipilih harus berurutan.']);
        }

        $jadwal = $this->ketersediaan->jadwalMingguan($lab, $tanggal)[$tanggal->toDateString()];

        foreach ($sesi as $s) {
            if ($jadwal[$s->id] !== StatusSesi::Kosong) {
                throw ValidationException::withMessages(['sesi' => "{$s->nama} pada tanggal itu tidak kosong."]);
            }
        }

        return $sesi;
    }

    private function cekBatasAktif(User $pengaju): void
    {
        $maks = $this->pengaturan->maksPengajuanAktif();

        if ($this->jumlahAktif($pengaju) >= $maks) {
            throw ValidationException::withMessages(['pengaju' => "Kamu sudah punya {$maks} pengajuan aktif. Tunggu salah satunya selesai."]);
        }
    }

    /**
     * @param  Collection<int, Sesi>  $sesi
     * @param  list<string>  $nimAnggota
     * @return Collection<int, User>
     */
    private function cekAnggota(User $pengaju, Lab $lab, CarbonImmutable $tanggal, Collection $sesi, array $nimAnggota): Collection
    {
        $nim = collect($nimAnggota)->map(fn ($n) => trim((string) $n))->filter()->reject(fn ($n) => $n === $pengaju->nim)->unique();
        $ditemukan = User::whereIn('nim', $nim)->where('peran', Peran::Mahasiswa)->get();
        $anggota = $ditemukan->prepend($pengaju);

        $tidakAda = $nim->diff($ditemukan->pluck('nim'));
        if ($tidakAda->isNotEmpty()) {
            $this->gagalAnggota('NIM tidak terdaftar sebagai mahasiswa: '.$tidakAda->implode(', ').'.');
        }

        $tertahan = $anggota->filter(fn (User $u) => ! $u->aktif || $u->diblokir_sampai?->isFuture());
        if ($tertahan->isNotEmpty()) {
            $this->gagalAnggota('Akun nonaktif atau sedang diblokir: '.$tertahan->pluck('nim')->implode(', ').'.');
        }

        if ($anggota->count() > $lab->kapasitas) {
            $this->gagalAnggota("Jumlah anggota ({$anggota->count()} orang) melebihi kapasitas {$lab->nama} ({$lab->kapasitas} orang).");
        }

        $bentrok = User::whereIn('id', $anggota->pluck('id'))
            ->whereExists(fn ($q) => $q->selectRaw(1)
                ->from('peminjaman_anggota')
                ->join('peminjaman', 'peminjaman.id', '=', 'peminjaman_anggota.peminjaman_id')
                ->join('peminjaman_sesi', 'peminjaman_sesi.peminjaman_id', '=', 'peminjaman.id')
                ->whereColumn('peminjaman_anggota.user_id', 'users.id')
                ->whereDate('peminjaman.tanggal', $tanggal->toDateString())
                ->whereIn('peminjaman.status', $this->statusMengunci())
                ->whereIn('peminjaman_sesi.sesi_id', $sesi->pluck('id')))
            ->pluck('nim');
        if ($bentrok->isNotEmpty()) {
            $this->gagalAnggota('Sudah punya pengajuan lain di waktu yang sama: '.$bentrok->implode(', ').'.');
        }

        return $anggota;
    }

    /** Pengajuan yang dihitung ke batas aktif; hanya sebagai pengaju. */
    public function jumlahAktif(User $pengaju): int
    {
        return $this->aktif()->where('pengaju_id', $pengaju->id)->count();
    }

    /** @return Builder<Peminjaman> */
    private function aktif(): Builder
    {
        $status = array_map(fn (StatusPeminjaman $s) => $s->value, array_filter(StatusPeminjaman::cases(), fn (StatusPeminjaman $s) => $s->dihitungAktif()));

        return Peminjaman::whereIn('status', $status)->whereDate('tanggal', '>=', today());
    }

    /** @return list<string> */
    private function statusMengunci(): array
    {
        return array_values(array_map(fn (StatusPeminjaman $s) => $s->value, array_filter(StatusPeminjaman::cases(), fn (StatusPeminjaman $s) => $s->mengunciSesi())));
    }

    private function gagalAnggota(string $pesan): never
    {
        throw ValidationException::withMessages(['anggota' => $pesan]);
    }
}
