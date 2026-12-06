import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    Clock,
    KeyRound,
    Lock,
    Plus,
    Users,
} from 'lucide-react';
import { StatusPil } from '@/components/status-pil';
import type { SesiRingkas, StatusPeminjaman } from '@/lib/peminjaman';
import {
    jam,
    ringkasSesi,
    STATUS_PEMINJAMAN,
    tanggalLengkap,
} from '@/lib/peminjaman';
import { cn } from '@/lib/utils';
import { jadwal } from '@/routes';
import { show } from '@/routes/pengajuan';

type Aktif = {
    id: number;
    pengaju_id: number;
    tanggal: string;
    keperluan: string;
    status: StatusPeminjaman;
    anggota_count: number;
    lab: { nama: string };
    sesi: SesiRingkas[];
};

type JadwalTerdekat = {
    lab: { id: number; nama: string; kapasitas: number };
    tanggal: string;
    minggu: string;
    sesiKosong: SesiRingkas[];
};

type Props = {
    aktif: Aktif[];
    kuota: { terpakai: number; maks: number };
    blokir: { sampai: string; alasan: string | null } | null;
    palingCepat: string;
    jadwalTerdekat: JadwalTerdekat[];
};

const hariIni = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

export default function BerandaMahasiswa({
    aktif,
    kuota,
    blokir,
    palingCepat,
    jadwalTerdekat,
}: Props) {
    const { auth } = usePage().props;
    const penuh = kuota.terpakai >= kuota.maks;
    const bisaAjukan = !blokir && !penuh;
    const sampai = blokir ? new Date(blokir.sampai.replace(' ', 'T')) : null;

    return (
        <>
            <Head title="Beranda" />

            <div className="space-y-8">
                {blokir && sampai && (
                    <section className="flex gap-4 rounded-3xl bg-status-merah/10 p-6 ring-1 ring-status-merah/20 sm:p-8">
                        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-status-merah text-white">
                            <Lock className="size-6" />
                        </span>
                        <div className="space-y-2">
                            <p className="text-xs font-bold tracking-widest text-status-merah uppercase">
                                Sanksi aktif
                            </p>
                            <h2 className="text-2xl font-extrabold tracking-tight">
                                Akunmu diblokir sampai{' '}
                                {sampai.toLocaleDateString('id-ID', {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                                , pukul{' '}
                                {sampai
                                    .toLocaleTimeString('id-ID', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })
                                    .replace(':', '.')}
                            </h2>
                            {blokir.alasan && (
                                <p className="text-sm">
                                    <strong>Alasan:</strong> {blokir.alasan}
                                </p>
                            )}
                            <p className="text-sm text-navy/70">
                                Selama diblokir kamu tidak bisa mengajukan
                                peminjaman atau dicantumkan sebagai anggota.
                                Peminjaman yang sudah berjalan tetap berlaku.
                                Ada alasan darurat? Hubungi admin lab.
                            </p>
                        </div>
                    </section>
                )}

                <section className="grid gap-6 lg:grid-cols-[1fr_340px]">
                    <div className="space-y-6 rounded-3xl bg-white p-6 shadow-card sm:p-8">
                        <span className="inline-flex items-center gap-2 rounded-full bg-krem px-3 py-1 text-xs font-semibold text-biru">
                            <CalendarDays className="size-3.5" /> {hariIni}
                        </span>
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Halo,
                                <br />
                                <span className="text-biru">
                                    {auth.user.name}
                                </span>
                            </h1>
                            <p className="mt-2 text-navy/70">
                                Cek jadwal lab, ajukan peminjaman, dan pantau
                                statusnya dari sini.
                            </p>
                        </div>

                        <div className="flex flex-col gap-4 rounded-2xl bg-krem/70 p-5 sm:flex-row sm:items-center">
                            <div className="flex-1 space-y-2">
                                <div className="flex items-baseline justify-between text-sm font-semibold">
                                    <span>Kuota pengajuan aktif</span>
                                    <span>
                                        <span className="text-xl font-extrabold">
                                            {kuota.terpakai}
                                        </span>{' '}
                                        / {kuota.maks}
                                    </span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-white">
                                    <div
                                        className={cn(
                                            'h-full rounded-full',
                                            penuh
                                                ? 'bg-status-kuning'
                                                : 'bg-biru',
                                        )}
                                        style={{
                                            width: `${Math.min(100, (kuota.terpakai / kuota.maks) * 100)}%`,
                                        }}
                                    />
                                </div>
                                <p className="text-xs text-navy/60">
                                    {blokir
                                        ? 'Pengajuan terkunci selama masa blokir.'
                                        : penuh
                                          ? 'Kuota penuh. Tunggu salah satu pengajuanmu selesai.'
                                          : `Paling cepat bisa meminjam ${tanggalLengkap(palingCepat)}.`}
                                </p>
                            </div>
                            {bisaAjukan ? (
                                <Link
                                    href={jadwal()}
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-biru px-6 py-3 font-bold text-white shadow-sm hover:bg-biru/90"
                                >
                                    <Plus className="size-4" /> Ajukan
                                    Peminjaman
                                </Link>
                            ) : (
                                <span className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-full bg-navy/10 px-6 py-3 font-bold text-navy/40">
                                    <Lock className="size-4" /> Ajukan
                                    Peminjaman
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="hidden overflow-hidden rounded-3xl bg-white p-3 shadow-card lg:block">
                        <img
                            src="/images/landing/filkom-langkah-1.jpg"
                            alt="Ilustrasi 3D ruang lab FILKOM"
                            className="h-56 w-full rounded-2xl object-cover"
                        />
                        <div className="space-y-1 p-3">
                            <p className="font-bold">Tukar KTM di lab</p>
                            <p className="text-sm text-navy/60">
                                Saat hari-H, tukar KTM dengan kartu akses lab,
                                lalu kembalikan kartunya setelah selesai.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-extrabold tracking-tight">
                            Pengajuan Aktif
                        </h2>
                        <span className="rounded-full bg-langit/30 px-3 py-0.5 text-xs font-bold text-biru">
                            {aktif.length}
                        </span>
                    </div>

                    {aktif.length === 0 ? (
                        <div className="rounded-3xl bg-white p-10 text-center shadow-card">
                            <p className="font-semibold">
                                Belum ada pengajuan aktif.
                            </p>
                            <p className="mt-1 text-sm text-navy/60">
                                Pilih sesi yang kosong di Jadwal Lab untuk mulai
                                mengajukan.
                            </p>
                            <Link
                                href={jadwal()}
                                className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-biru hover:underline"
                            >
                                Buka Jadwal Lab{' '}
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {aktif.map((p) => (
                                <KartuAktif
                                    key={p.id}
                                    p={p}
                                    sayaPengaju={p.pengaju_id === auth.user.id}
                                />
                            ))}
                        </div>
                    )}
                </section>

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-extrabold tracking-tight">
                                Jadwal Terdekat
                            </h2>
                            <span className="rounded-full bg-status-hijau/15 px-3 py-0.5 text-xs font-bold text-status-hijau">
                                {jadwalTerdekat.length} lab
                            </span>
                        </div>
                        <Link
                            href={jadwal()}
                            className="inline-flex items-center gap-1 text-sm font-bold text-biru hover:underline"
                        >
                            Lihat semua jadwal <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    {jadwalTerdekat.length === 0 ? (
                        <div className="rounded-3xl bg-white p-10 text-center shadow-card">
                            <p className="font-semibold">
                                Belum ada sesi kosong terdekat.
                            </p>
                            <p className="mt-1 text-sm text-navy/60">
                                Semua lab penuh atau ditutup dalam rentang
                                peminjaman saat ini. Cek kembali di Jadwal Lab.
                            </p>
                            <Link
                                href={jadwal()}
                                className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-biru hover:underline"
                            >
                                Buka Jadwal Lab{' '}
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {jadwalTerdekat.map((item) => (
                                <KartuJadwalTerdekat
                                    key={item.lab.id}
                                    item={item}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

function KartuJadwalTerdekat({ item }: { item: JadwalTerdekat }) {
    return (
        <article className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-bold tracking-widest text-navy/50 uppercase">
                        Kapasitas {item.lab.kapasitas} kursi
                    </p>
                    <h3 className="text-lg font-extrabold">{item.lab.nama}</h3>
                </div>
                <StatusPil warna="hijau">
                    {item.sesiKosong.length} sesi kosong
                </StatusPil>
            </div>

            <div className="space-y-3 rounded-2xl bg-krem/60 p-4 text-sm">
                <div className="flex items-center gap-2 font-semibold">
                    <CalendarDays className="size-4 shrink-0 text-biru-muda" />
                    <span>{tanggalLengkap(item.tanggal)}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {item.sesiKosong.map((s) => (
                        <span
                            key={s.id}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy shadow-xs"
                        >
                            <Clock className="size-3 text-status-hijau" />
                            {s.nama} · {jam(s.jam_mulai)}–{jam(s.jam_selesai)}
                        </span>
                    ))}
                </div>
            </div>

            <Link
                href={jadwal({
                    query: { lab: item.lab.id, minggu: item.minggu },
                })}
                className="mt-auto inline-flex items-center gap-1 self-end text-sm font-bold text-biru hover:underline"
            >
                Pilih di Jadwal Lab <ArrowRight className="size-4" />
            </Link>
        </article>
    );
}

function KartuAktif({ p, sayaPengaju }: { p: Aktif; sayaPengaju: boolean }) {
    return (
        <article className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-bold tracking-widest text-navy/50 uppercase">
                        #{p.id} · {sayaPengaju ? 'Pengaju' : 'Anggota'}
                    </p>
                    <h3 className="text-lg font-extrabold">{p.lab.nama}</h3>
                </div>
                <StatusPil warna={STATUS_PEMINJAMAN[p.status].warna}>
                    {STATUS_PEMINJAMAN[p.status].label}
                </StatusPil>
            </div>

            <dl className="space-y-2 rounded-2xl bg-krem/60 p-4 text-sm">
                <div className="flex gap-2">
                    <CalendarDays className="size-4 shrink-0 text-biru-muda" />
                    <dd className="font-semibold">
                        {tanggalLengkap(p.tanggal)}
                    </dd>
                </div>
                <div className="flex gap-2">
                    <Clock className="size-4 shrink-0 text-biru-muda" />
                    <dd>
                        {ringkasSesi(p.sesi)} ({jam(p.sesi[0].jam_mulai)}–
                        {jam(p.sesi.at(-1)!.jam_selesai)} WIB)
                    </dd>
                </div>
                <div className="flex gap-2">
                    <Users className="size-4 shrink-0 text-biru-muda" />
                    <dd>
                        {p.anggota_count} orang · {p.keperluan}
                    </dd>
                </div>
            </dl>

            {p.status === 'disetujui' && (
                <p className="flex gap-2 rounded-2xl bg-langit/20 p-3 text-sm">
                    <KeyRound className="size-4 shrink-0 translate-y-0.5 text-biru" />
                    Saat hari-H, tukar KTM dengan kartu akses di lab.
                </p>
            )}

            <Link
                href={show(p.id)}
                className="mt-auto inline-flex items-center gap-1 self-end text-sm font-bold text-biru hover:underline"
            >
                Lihat detail <ArrowRight className="size-4" />
            </Link>
        </article>
    );
}
