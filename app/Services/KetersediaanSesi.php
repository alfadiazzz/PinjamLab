<?php

namespace App\Services;

use App\Enums\StatusPeminjaman;
use App\Enums\StatusSesi;
use App\Models\HariLibur;
use App\Models\JadwalRutin;
use App\Models\KunciSesi;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\PenutupanLab;
use App\Models\Sesi;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Collection;

/**
 * Status setiap sesi lab. Urutan prioritas: Ditutup > Terpakai (jadwal rutin) > Dipinjam > Diajukan > Kosong.
 * Hanya status yang keluar dari sini; siapa peminjamnya tidak pernah ikut.
 */
class KetersediaanSesi
{
    public function statusSesi(Lab $lab, CarbonInterface $tanggal, Sesi $sesi): StatusSesi
    {
        $hari = CarbonImmutable::instance($tanggal)->startOfDay();

        return $this->jadwal($lab, $hari, $hari)[$hari->toDateString()][$sesi->id];
    }

    /**
     * Tujuh hari (Senin–Minggu) dari minggu yang memuat $tanggal.
     *
     * @return array<string, array<int, StatusSesi>> tanggal Y-m-d => [sesi_id => status]
     */
    public function jadwalMingguan(Lab $lab, CarbonInterface $tanggal): array
    {
        $senin = CarbonImmutable::instance($tanggal)->startOfWeek(CarbonInterface::MONDAY)->startOfDay();

        return $this->jadwal($lab, $senin, $senin->addDays(6));
    }

    /**
     * Slot kosong terdekat untuk setiap lab aktif dalam rentang [$dari, $sampai],
     * diurutkan dari tanggal paling cepat lalu nama lab. Tanpa data peminjam.
     *
     * @return list<array{
     *     lab: array{id: int, nama: string, kapasitas: int},
     *     tanggal: string,
     *     minggu: string,
     *     sesiKosong: list<array{id: int, nama: string, jam_mulai: string, jam_selesai: string}>,
     * }>
     */
    public function jadwalTerdekat(CarbonInterface $dari, CarbonInterface $sampai): array
    {
        $mulai = CarbonImmutable::instance($dari)->startOfDay();
        $akhir = CarbonImmutable::instance($sampai)->startOfDay();

        if ($mulai->gt($akhir)) {
            return [];
        }

        $labs = Lab::where('aktif', true)
            ->orderBy('nama')
            ->get(['id', 'nama', 'kapasitas', 'hari_operasional', 'aktif']);
        $sesi = Sesi::orderBy('urutan')->get(['id', 'nama', 'jam_mulai', 'jam_selesai']);

        if ($labs->isEmpty() || $sesi->isEmpty()) {
            return [];
        }

        $hasil = [];

        foreach ($labs as $lab) {
            $grid = $this->jadwal($lab, $mulai, $akhir);

            foreach ($grid as $tanggal => $statusPerSesi) {
                $sesiKosong = [];

                foreach ($sesi as $s) {
                    if (($statusPerSesi[$s->id] ?? null) === StatusSesi::Kosong) {
                        $sesiKosong[] = [
                            'id' => $s->id,
                            'nama' => $s->nama,
                            'jam_mulai' => $s->jam_mulai,
                            'jam_selesai' => $s->jam_selesai,
                        ];
                    }
                }

                if ($sesiKosong !== []) {
                    $hasil[] = [
                        'lab' => [
                            'id' => $lab->id,
                            'nama' => $lab->nama,
                            'kapasitas' => $lab->kapasitas,
                        ],
                        'tanggal' => $tanggal,
                        'minggu' => CarbonImmutable::parse($tanggal)
                            ->startOfWeek(CarbonInterface::MONDAY)
                            ->toDateString(),
                        'sesiKosong' => $sesiKosong,
                    ];

                    break;
                }
            }
        }

        usort(
            $hasil,
            fn (array $a, array $b): int => [$a['tanggal'], $a['lab']['nama']] <=> [$b['tanggal'], $b['lab']['nama']],
        );

        return $hasil;
    }

    /** @return array<string, array<int, StatusSesi>> */
    private function jadwal(Lab $lab, CarbonImmutable $dari, CarbonImmutable $sampai): array
    {
        $rentang = [$dari->toDateString(), $sampai->toDateString()];

        // toBase(): tanggal tetap string Y-m-d, tidak diubah ke Carbon oleh cast model.
        $libur = HariLibur::whereBetween('tanggal', $rentang)->toBase()->pluck('tanggal')->flip();
        $ditutup = PenutupanLab::where('lab_id', $lab->id)->whereBetween('tanggal', $rentang)->toBase()->pluck('tanggal')->flip();
        $rutin = JadwalRutin::where('lab_id', $lab->id)
            ->whereDate('berlaku_mulai', '<=', $rentang[1])
            ->whereDate('berlaku_sampai', '>=', $rentang[0])
            ->get();
        $kunci = KunciSesi::join('peminjaman', 'peminjaman.id', '=', 'kunci_sesi.peminjaman_id')
            ->where('kunci_sesi.lab_id', $lab->id)
            ->whereBetween('kunci_sesi.tanggal', $rentang)
            ->toBase()
            ->get(['kunci_sesi.tanggal', 'kunci_sesi.sesi_id', 'peminjaman.status'])
            ->mapWithKeys(fn (object $k) => ["{$k->tanggal}|{$k->sesi_id}" => StatusPeminjaman::from($k->status)]);
        $sesiIds = Sesi::orderBy('urutan')->pluck('id');

        $hasil = [];

        for ($hari = $dari; $hari->lte($sampai); $hari = $hari->addDay()) {
            $tanggal = $hari->toDateString();
            $tutup = ! $lab->aktif
                || ! in_array($hari->dayOfWeekIso, $lab->hari_operasional, true)
                || $libur->has($tanggal)
                || $ditutup->has($tanggal);

            foreach ($sesiIds as $sesiId) {
                $hasil[$tanggal][$sesiId] = match (true) {
                    $tutup => StatusSesi::Ditutup,
                    $rutin->contains(fn (JadwalRutin $j) => $j->sesi_id === $sesiId
                        && $j->hari === $hari->dayOfWeekIso
                        && $hari->betweenIncluded($j->berlaku_mulai, $j->berlaku_sampai)) => StatusSesi::Terpakai,
                    default => match ($kunci->get("{$tanggal}|{$sesiId}")) {
                        StatusPeminjaman::Disetujui, StatusPeminjaman::PembatalanDiajukan => StatusSesi::Dipinjam,
                        StatusPeminjaman::Menunggu, StatusPeminjaman::Ditinjau => StatusSesi::Diajukan,
                        default => StatusSesi::Kosong,
                    },
                };
            }
        }

        return $hasil;
    }

    /**
     * Peminjaman yang masih memegang kunci sesi (hari ini ke depan) dan akan tertimpa
     * jadwal rutin, penutupan, atau hari libur yang hendak disimpan.
     *
     * @return Collection<int, Peminjaman>
     */
    public function peminjamanBentrok(JadwalRutin|PenutupanLab|HariLibur $rencana): Collection
    {
        $mengunci = array_filter(StatusPeminjaman::cases(), fn (StatusPeminjaman $s) => $s->mengunciSesi());
        $query = Peminjaman::with(['pengaju:id,nim,name', 'lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai'])
            ->whereIn('status', $mengunci)
            ->whereDate('tanggal', '>=', today())
            ->orderBy('tanggal');

        if ($rencana instanceof HariLibur) {
            return $query->whereDate('tanggal', $rencana->tanggal)->get();
        }

        if ($rencana instanceof PenutupanLab) {
            return $query->where('lab_id', $rencana->lab_id)->whereDate('tanggal', $rencana->tanggal)->get();
        }

        return $query->where('lab_id', $rencana->lab_id)
            ->whereBetween('tanggal', [$rencana->berlaku_mulai->toDateString(), $rencana->berlaku_sampai->toDateString()])
            ->whereHas('sesi', fn ($q) => $q->whereKey($rencana->sesi_id))
            ->get()
            ->filter(fn (Peminjaman $p) => $p->tanggal->dayOfWeekIso === (int) $rencana->hari)
            ->values();
    }
}
