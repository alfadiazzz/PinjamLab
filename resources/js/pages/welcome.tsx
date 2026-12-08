import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowRight,
    Ban,
    Bell,
    CalendarDays,
    Clock,
    FileText,
    History,
    Info,
    Layers,
    MapPin,
    ShieldAlert,
    TriangleAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { AlurLangkah, StepperBawah } from '@/components/landing/alur-langkah';
import {
    dariInputTanggal,
    formatTanggal,
    keInputTanggal,
    ringkasHariOperasional,
    tanggalPalingCepat,
} from '@/lib/hari-kerja';
import { jam } from '@/lib/peminjaman';
import { useAturan } from '@/hooks/use-aturan';
import { cn } from '@/lib/utils';
import { dashboard, login } from '@/routes';

type LabLanding = {
    id: number;
    nama: string;
    kapasitas: number;
    hari_operasional: number[];
};

type SesiInfo = {
    jumlah: number;
    jamMulai: string | null;
    jamSelesai: string | null;
};

type WelcomeProps = {
    labs: LabLanding[];
    sesiInfo: SesiInfo;
    hariLibur: string[];
};

const GAMBAR_LAB = [1, 6, 2, 4, 3, 5];

type Href = ReturnType<typeof login>;

function Logo({ kecil }: { kecil?: boolean }) {
    return (
        <span className="flex items-center gap-3">
            <span
                className={cn(
                    'grid place-items-center rounded-2xl bg-biru font-extrabold text-white shadow-sm',
                    kecil ? 'size-9 text-lg' : 'size-10 text-xl',
                )}
            >
                <span>
                    P<span className="text-langit">.</span>
                </span>
            </span>
            <span>
                <span className="text-xl font-bold tracking-tight text-navy">
                    PinjamLab<span className="text-biru">.</span>
                </span>
                <span className="-mt-1 block text-[10px] font-semibold tracking-wider whitespace-nowrap text-biru-muda uppercase">
                    Fakultas Ilmu Komputer
                </span>
            </span>
        </span>
    );
}

function Lencana({
    children,
    putih,
}: {
    children: ReactNode;
    putih?: boolean;
}) {
    return (
        <div
            className={cn(
                'mb-3 inline-flex items-center gap-2 rounded-full border border-langit/60 px-3 py-1 text-[11px] font-extrabold tracking-wider text-biru uppercase shadow-sm',
                putih ? 'bg-white' : 'bg-white/80',
            )}
        >
            <span className="size-2 rounded-full bg-biru" />
            {children}
        </div>
    );
}

function KepalaBagian({
    lencana,
    baris1,
    baris2,
    sub,
}: {
    lencana: string;
    baris1: string;
    baris2: string;
    sub: string;
}) {
    return (
        <div className="mx-auto mb-12 max-w-2xl text-center">
            <Lencana putih>{lencana}</Lencana>
            <h2 className="text-4xl leading-tight font-extrabold tracking-tight text-navy sm:text-5xl">
                {baris1}
                <br />
                <span className="text-biru">{baris2}</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-navy/70">{sub}</p>
        </div>
    );
}

function Tangan({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'rounded-xl border border-langit/40 bg-white/90 px-3 py-1 font-tangan text-2xl text-biru shadow-sm',
                className,
            )}
        >
            {children}
        </span>
    );
}

function Navbar({ masukHref }: { masukHref: Href }) {
    const tautan = [
        ['Cara Meminjam', '#cara-meminjam'],
        ['Lab Tersedia', '#lab'],
        ['Aturan', '#aturan'],
        ['Bantuan', '#bantuan'],
    ];

    return (
        <header className="sticky top-5 z-50 px-4">
            <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-langit/40 bg-white/90 px-5 py-3 shadow-card backdrop-blur-md sm:px-7 md:px-5 lg:px-7">
                <a
                    href="#"
                    aria-label="PinjamLab, ke atas"
                    className="shrink-0 transition hover:opacity-90"
                >
                    <Logo />
                </a>
                <div className="hidden items-center gap-4 text-[13px] font-semibold whitespace-nowrap text-navy/80 md:flex lg:gap-8 lg:text-sm">
                    {tautan.map(([label, href]) => (
                        <a
                            key={label}
                            href={href}
                            className="transition hover:text-biru"
                        >
                            {label}
                        </a>
                    ))}
                </div>
                <div className="flex shrink-0 items-center gap-2 lg:gap-3">
                    <Link
                        href={masukHref}
                        className="hidden rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap text-navy transition hover:bg-navy/5 sm:inline-block lg:px-4"
                    >
                        Masuk
                    </Link>
                    <Link
                        href={masukHref}
                        className="group flex items-center gap-1.5 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-all duration-300 hover:bg-biru md:px-4 lg:px-5"
                    >
                        <span>
                            Ajukan
                            <span className="hidden sm:inline md:hidden lg:inline">
                                {' '}
                                Peminjaman
                            </span>
                        </span>
                        <span className="inline-block transition-transform group-hover:translate-x-1">
                            →
                        </span>
                    </Link>
                </div>
            </nav>
        </header>
    );
}

function KalkulatorH7({ hariLibur }: { hariLibur: string[] }) {
    const ATURAN = useAturan();
    const [diajukan, setDiajukan] = useState(() => keInputTanggal(new Date()));
    const hasil = diajukan
        ? tanggalPalingCepat(
              dariInputTanggal(diajukan),
              ATURAN.hariKerja,
              hariLibur,
          )
        : null;

    return (
        <div className="mt-1 space-y-3 rounded-2xl border border-langit/50 bg-white p-4 shadow-soft sm:p-5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-xl bg-langit/25 text-biru">
                        <CalendarDays className="size-4" />
                    </span>
                    <h3 className="text-xs font-bold text-navy sm:text-sm">
                        Kapan paling cepat bisa meminjam?
                    </h3>
                </div>
                <span className="rounded-full bg-langit/20 px-2 py-0.5 text-[10px] font-bold text-biru">
                    Kalkulator H-{ATURAN.hariKerja}
                </span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2 pt-1 sm:grid-cols-12 sm:gap-3">
                <label className="rounded-xl border border-langit/30 bg-krem/60 p-2.5 sm:col-span-5">
                    <span className="block text-[9px] font-bold tracking-wide text-biru-muda uppercase">
                        Saya mengajukan pada
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5">
                        <Clock className="size-3.5 shrink-0 text-biru" />
                        <input
                            type="date"
                            value={diajukan}
                            onChange={(e) => setDiajukan(e.target.value)}
                            className="w-full bg-transparent text-xs font-bold text-navy focus:outline-none"
                        />
                    </span>
                </label>
                <div className="flex justify-center font-bold text-biru-muda sm:col-span-1">
                    <ArrowRight className="size-4 rotate-90 sm:rotate-0" />
                </div>
                <div
                    aria-live="polite"
                    className="rounded-xl border border-biru/30 bg-gradient-to-r from-[#EFF6FB] to-krem/80 p-2.5 sm:col-span-6"
                >
                    <span className="block text-[9px] font-bold tracking-wide text-biru uppercase">
                        Bisa dipinjam paling cepat
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-xs font-extrabold text-navy sm:text-[13px]">
                        <span className="size-2 rounded-full bg-status-hijau" />
                        {hasil ? formatTanggal(hasil) : '—'}
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-1.5 pt-0.5 text-[10px] text-navy/55">
                <Info className="size-3.5 shrink-0 text-biru-muda" />
                <span>
                    Dihitung {ATURAN.hariKerja} hari kerja, tanpa Sabtu, Minggu,
                    dan hari libur. Hari pengajuan tidak dihitung.
                </span>
            </div>
        </div>
    );
}

function Hero({
    masukHref,
    labs,
    sesiInfo,
    hariLibur,
}: {
    masukHref: Href;
    labs: LabLanding[];
    sesiInfo: SesiInfo;
    hariLibur: string[];
}) {
    const ATURAN = useAturan();
    const [lab, setLab] = useState(labs[0]?.nama ?? '');
    const [tanggal, setTanggal] = useState('');

    return (
        <section className="relative overflow-hidden pt-10 pb-20 sm:pt-16 sm:pb-28">
            <div className="pointer-events-none absolute top-12 left-1/4 -z-10 size-96 rounded-full bg-langit/25 blur-3xl" />
            <div className="pointer-events-none absolute right-10 bottom-10 -z-10 size-80 rounded-full bg-biru-muda/20 blur-3xl" />
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
                <div className="z-10 flex flex-col justify-center space-y-7 lg:col-span-5">
                    <div className="inline-flex items-center gap-2 self-start rounded-full border border-langit/60 bg-white/80 px-4 py-1.5 shadow-sm">
                        <span className="size-2 animate-pulse rounded-full bg-biru motion-reduce:animate-none" />
                        <span className="text-[11px] font-bold tracking-wider text-biru uppercase">
                            Peminjaman Lab Tanpa Antre
                        </span>
                    </div>
                    <h1 className="text-5xl leading-[1.08] font-extrabold tracking-tight text-navy sm:text-6xl">
                        Pinjam Lab.
                        <br />
                        <span className="text-biru">Tanpa Antre.</span>
                    </h1>
                    <p className="text-base leading-relaxed text-navy/75 sm:text-lg">
                        Cek sesi kosong lab komputer FILKOM, ajukan peminjaman
                        lengkap dengan surat BEM, dan pantau persetujuan admin
                        lab dari mana saja.
                    </p>

                    <div className="rounded-3xl border border-langit/40 bg-white p-4 shadow-soft sm:p-5">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                router.visit(masukHref);
                            }}
                            className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12"
                        >
                            <label className="sm:col-span-5">
                                <span className="mb-1 block text-[11px] font-bold tracking-wide text-biru-muda uppercase">
                                    Pilih Laboratorium
                                </span>
                                <select
                                    value={lab}
                                    onChange={(e) => setLab(e.target.value)}
                                    disabled={labs.length === 0}
                                    className="w-full rounded-2xl border border-langit/40 bg-krem/60 px-3.5 py-2.5 text-sm font-semibold text-navy focus:ring-2 focus:ring-biru focus:outline-none disabled:opacity-60"
                                >
                                    {labs.length === 0 ? (
                                        <option value="">
                                            Belum ada lab aktif
                                        </option>
                                    ) : (
                                        labs.map((l) => (
                                            <option key={l.id} value={l.nama}>
                                                {l.nama}
                                            </option>
                                        ))
                                    )}
                                </select>
                            </label>
                            <label className="sm:col-span-5">
                                <span className="mb-1 block text-[11px] font-bold tracking-wide text-biru-muda uppercase">
                                    Tanggal Kegiatan
                                </span>
                                <input
                                    type="date"
                                    value={tanggal}
                                    onChange={(e) => setTanggal(e.target.value)}
                                    className="w-full rounded-2xl border border-langit/40 bg-krem/60 px-3.5 py-2.5 text-sm font-semibold text-navy focus:ring-2 focus:ring-biru focus:outline-none"
                                />
                            </label>
                            <div className="flex items-end pt-2 sm:col-span-2 sm:justify-end sm:pt-0">
                                <button
                                    type="submit"
                                    aria-label="Cek jadwal lab (masuk dulu)"
                                    className="group flex h-12 w-full items-center justify-center rounded-2xl bg-biru text-white shadow-md transition-all hover:bg-navy sm:w-12 sm:rounded-full"
                                >
                                    <ArrowRight className="size-5 transition-transform group-hover:scale-110" />
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="grid grid-cols-3 gap-4 border-t border-biru-muda/20 pt-2">
                        {(
                            [
                                [
                                    `${sesiInfo.jumlah} Sesi`,
                                    'Setiap hari aktif',
                                    false,
                                ],
                                [
                                    `H-${ATURAN.hariKerja}`,
                                    'Hari kerja pengajuan',
                                    true,
                                ],
                                ['24/7', 'Pantau status', false],
                            ] as const
                        ).map(([angka, ket, biru]) => (
                            <div key={ket}>
                                <div
                                    className={cn(
                                        'text-2xl font-extrabold',
                                        biru ? 'text-biru' : 'text-navy',
                                    )}
                                >
                                    {angka}
                                </div>
                                <div className="mt-0.5 text-xs font-medium text-biru-muda">
                                    {ket}
                                </div>
                            </div>
                        ))}
                    </div>

                    <KalkulatorH7 hariLibur={hariLibur} />
                </div>

                <div className="relative flex items-center justify-center lg:col-span-7">
                    <div className="absolute -top-4 right-10 z-20 hidden items-center gap-2 sm:flex">
                        <Tangan className="-rotate-6">
                            Lab kosong, tinggal ajukan! ✨
                        </Tangan>
                        <ArrowDown className="size-8 text-biru" />
                    </div>
                    <img
                        src="/images/landing/filkom-gedung-a-blender-kiri.jpg"
                        alt="Ilustrasi 3D Gedung A Fakultas Ilmu Komputer"
                        className="w-full [mask-image:radial-gradient(ellipse_closest-side,black_70%,transparent)]"
                    />
                    <div className="absolute top-[24%] right-4 z-10 rounded-2xl border border-langit bg-white p-3.5 shadow-float sm:right-10">
                        <div className="flex items-center gap-2.5">
                            <span className="grid size-5 place-items-center rounded-full bg-langit/30">
                                <span className="size-2.5 rounded-full bg-biru" />
                            </span>
                            <div>
                                <div className="text-[11px] font-bold text-navy">
                                    Lab Komputer 1
                                </div>
                                <div className="text-[9px] font-semibold text-status-hijau">
                                    ● Sesi 3 & 4 kosong
                                </div>
                            </div>
                        </div>
                        <div className="mt-2 h-2 w-32 overflow-hidden rounded-full bg-krem">
                            <div className="h-full w-1/2 rounded-full bg-biru" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function PembatasAlur() {
    return (
        <div className="relative flex h-12 w-full items-center justify-center overflow-hidden">
            <div className="w-full border-t-2 border-dashed border-biru-muda/40" />
            <div className="absolute flex items-center gap-2 bg-krem px-6 text-xs font-bold tracking-widest text-biru uppercase">
                <span className="size-2.5 rounded-full bg-biru" />
                Alur Peminjaman 6 Langkah
                <span className="size-2.5 rounded-full bg-biru" />
            </div>
        </div>
    );
}

function LabTersedia({
    masukHref,
    labs,
    sesiInfo,
}: {
    masukHref: Href;
    labs: LabLanding[];
    sesiInfo: SesiInfo;
}) {
    const rentangJam =
        sesiInfo.jamMulai && sesiInfo.jamSelesai
            ? `, ${jam(sesiInfo.jamMulai)} – ${jam(sesiInfo.jamSelesai)}`
            : '';

    return (
        <section
            id="lab"
            className="relative scroll-mt-28 overflow-hidden py-20"
        >
            <div className="pointer-events-none absolute top-1/3 left-0 -z-10 size-80 rounded-full bg-langit/20 blur-3xl" />
            <div className="pointer-events-none absolute right-0 bottom-10 -z-10 size-96 rounded-full bg-biru-muda/15 blur-3xl" />
            <div className="mx-auto max-w-6xl px-6">
                <KepalaBagian
                    lencana="Katalog ruang komputer"
                    baris1="Lab yang"
                    baris2="Tersedia."
                    sub={`Semua lab memakai ${sesiInfo.jumlah} sesi tetap per hari operasional. Masuk untuk melihat status setiap sesi.`}
                />
                {labs.length === 0 ? (
                    <div className="rounded-3xl border border-langit/40 bg-white p-10 text-center text-navy/70 shadow-soft">
                        Belum ada lab yang dibuka untuk peminjaman saat ini.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                        {labs.map((l, i) => (
                            <div
                                key={l.id}
                                className="group flex flex-col overflow-hidden rounded-3xl border border-langit/40 bg-white shadow-soft transition-all duration-300 hover:shadow-float"
                            >
                                <div className="relative overflow-hidden border-b border-langit/30">
                                    <img
                                        src={`/images/landing/filkom-langkah-${GAMBAR_LAB[i % GAMBAR_LAB.length]}.jpg`}
                                        alt=""
                                        loading="lazy"
                                        className="aspect-[16/8] w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                                    />
                                    <span className="absolute top-3 left-4 flex items-center gap-1.5">
                                        <span className="size-2.5 rounded-full bg-status-hijau" />
                                        <span className="rounded-full border border-status-hijau/30 bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-status-hijau">
                                            Lihat sesi kosong
                                        </span>
                                    </span>
                                    <span className="absolute top-3 right-4 rounded-md border border-langit/40 bg-white/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-biru-muda uppercase">
                                        Kapasitas {l.kapasitas} kursi
                                    </span>
                                </div>
                                <div className="flex flex-1 flex-col justify-between p-6">
                                    <div>
                                        <div className="mb-2 flex items-center justify-between">
                                            <h3 className="text-xl font-bold text-navy transition-colors group-hover:text-biru">
                                                {l.nama}
                                            </h3>
                                            <span className="rounded-lg bg-langit/25 px-2.5 py-1 text-xs font-semibold text-navy">
                                                Sesi tetap
                                            </span>
                                        </div>
                                        <div className="mt-4 mb-5 flex flex-wrap gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-langit/50 bg-krem px-3 py-1 text-xs font-bold text-navy">
                                                <MapPin className="size-3.5" />{' '}
                                                Fakultas Ilmu Komputer
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 bg-navy/[0.03] px-3 py-1 text-xs font-medium text-navy/70">
                                                <Clock className="size-3.5" />{' '}
                                                {ringkasHariOperasional(
                                                    l.hari_operasional,
                                                )}
                                                {rentangJam}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-navy/5 pt-4">
                                        <span className="text-xs font-medium text-biru-muda">
                                            {sesiInfo.jumlah} Sesi / Hari
                                        </span>
                                        <Link
                                            href={masukHref}
                                            className="inline-flex items-center gap-1 text-sm font-bold text-biru transition-transform group-hover:translate-x-1"
                                        >
                                            Lihat jadwal <span>→</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

function AturanPeminjaman() {
    const ATURAN = useAturan();
    const kartu = [
        {
            ikon: CalendarDays,
            judul: `Paling cepat H-${ATURAN.hariKerja} hari kerja`,
            isi: `Tanggal pemakaian paling cepat ${ATURAN.hariKerja} hari kerja setelah hari pengajuan, paling jauh ${ATURAN.hariKalender} hari kalender ke depan.`,
            catatan: 'Dicek otomatis saat mengirim',
        },
        {
            ikon: Layers,
            judul: `Maksimal ${ATURAN.pengajuanAktif} pengajuan aktif`,
            isi: `Setiap pengaju hanya boleh punya ${ATURAN.pengajuanAktif} pengajuan aktif. Satu pengajuan: 1 lab, 1 tanggal, 1–${ATURAN.sesiBerurutan} sesi berurutan.`,
            catatan: 'Kuota berkeadilan',
        },
        {
            ikon: FileText,
            judul: 'Wajib surat BEM',
            isi: `Lampirkan surat bertanda tangan BEM yang mencakup semua anggota, dalam format PDF, JPG, atau PNG maksimal ${ATURAN.suratMb} MB.`,
            catatan: 'Hanya kamu & admin yang bisa membuka',
        },
        {
            ikon: Ban,
            judul: `Batal disetujui = blokir ${ATURAN.blokirBatal} hari`,
            isi: `Membatalkan setelah disetujui memblokir pengaju dan semua anggota ${ATURAN.blokirBatal} hari. Tidak hadir: blokir ${ATURAN.blokirTidakHadir} hari.`,
            catatan: 'Menghindari no-show',
            merah: true,
        },
    ];

    return (
        <section
            id="aturan"
            className="relative scroll-mt-28 border-t border-langit/30 bg-white/50 py-20"
        >
            <div className="mx-auto max-w-6xl px-6">
                <KepalaBagian
                    lencana="Ketentuan & regulasi"
                    baris1="Aturan Peminjaman,"
                    baris2="Tertib & Adil."
                    sub="Pastikan membaca panduan sebelum mengajukan. Semua aturan dicek otomatis oleh sistem."
                />
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {kartu.map(
                        ({ ikon: Ikon, judul, isi, catatan, merah }, i) => (
                            <div
                                key={judul}
                                className="flex flex-col justify-between rounded-3xl border border-langit/40 bg-white p-7 shadow-soft transition duration-300 hover:shadow-card"
                            >
                                <div>
                                    <span
                                        className={cn(
                                            'mb-5 grid size-12 place-items-center rounded-2xl',
                                            merah
                                                ? 'border border-status-merah/20 bg-status-merah/10 text-status-merah'
                                                : 'bg-langit/25 text-biru',
                                        )}
                                    >
                                        <Ikon className="size-6" />
                                    </span>
                                    <span
                                        className={cn(
                                            'text-[10px] font-extrabold tracking-wider uppercase',
                                            merah
                                                ? 'text-status-merah'
                                                : 'text-biru-muda',
                                        )}
                                    >
                                        Regulasi 0{i + 1}
                                    </span>
                                    <h3 className="mt-1 mb-2 text-base font-bold text-navy">
                                        {judul}
                                    </h3>
                                    <p className="text-xs leading-relaxed text-navy/65">
                                        {isi}
                                    </p>
                                </div>
                                <div
                                    className={cn(
                                        'mt-5 flex items-center gap-1.5 border-t border-navy/5 pt-3 text-[11px] font-semibold',
                                        merah
                                            ? 'text-status-merah'
                                            : 'text-biru',
                                    )}
                                >
                                    {merah ? (
                                        <TriangleAlert className="size-3.5" />
                                    ) : (
                                        <span>✓</span>
                                    )}{' '}
                                    {catatan}
                                </div>
                            </div>
                        ),
                    )}
                </div>
            </div>
        </section>
    );
}

function StatusGenggaman() {
    const fitur = [
        [
            Bell,
            'Notifikasi di Dalam Web',
            'Lonceng menyala saat pengajuanmu disetujui, ditolak, kedaluwarsa, atau dibatalkan.',
        ],
        [
            History,
            'Riwayat Pengajuan Lengkap',
            'Semua pengajuan, alasan penolakan, dan status sesi tersimpan di satu halaman.',
        ],
        [
            ShieldAlert,
            'Status Blokir Terbuka',
            'Kalau sedang diblokir, berandamu menunjukkan alasan dan tanggal berakhirnya.',
        ],
    ] as const;

    return (
        <section className="relative overflow-hidden py-24">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-7">
                    <Lencana>Notifikasi & pemantauan</Lencana>
                    <div className="relative">
                        <h2 className="text-4xl leading-tight font-extrabold tracking-tight text-navy sm:text-5xl">
                            Status di
                            <br />
                            <span className="text-biru">Genggaman.</span>
                        </h2>
                        <div className="absolute -top-3 left-64 hidden items-center gap-2 sm:flex">
                            <Tangan className="-rotate-[5deg]">
                                Tanpa tanya laboran! 📱
                            </Tangan>
                        </div>
                    </div>
                    <p className="max-w-xl text-base leading-relaxed text-navy/75">
                        Pantau kemajuan pengajuan langsung dari browser HP,
                        tanpa perlu mondar-mandir ke lab atau bertanya ke
                        laboran.
                    </p>
                    <div className="space-y-4 pt-2">
                        {fitur.map(([Ikon, judul, isi]) => (
                            <div
                                key={judul}
                                className="flex items-start gap-4 rounded-2xl border border-langit/40 bg-white p-4 shadow-soft"
                            >
                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-langit/25 text-biru">
                                    <Ikon className="size-5" />
                                </span>
                                <div>
                                    <h3 className="text-sm font-bold text-navy">
                                        {judul}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-navy/65">
                                        {isi}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                        <span className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white shadow-sm">
                            <span className="size-2 rounded-full bg-status-hijau" />
                            Cukup buka di browser
                        </span>
                        <span className="text-xs font-medium text-biru-muda">
                            Responsif di HP dan laptop
                        </span>
                    </div>
                </div>

                <div className="flex justify-center lg:col-span-5" aria-hidden>
                    <div className="relative w-full max-w-[320px] rounded-[44px] border-4 border-[#36495C] bg-navy p-3.5 shadow-2xl">
                        <div className="mx-auto mb-3 flex h-4 w-24 items-center justify-center gap-2 rounded-full bg-black">
                            <span className="size-1.5 rounded-full bg-biru/60" />
                            <span className="size-2.5 rounded-full border border-slate-700 bg-slate-900" />
                        </div>
                        <div className="space-y-4 overflow-hidden rounded-[34px] border border-langit/30 bg-krem p-4 text-navy shadow-inner">
                            <div className="flex items-center justify-between border-b border-biru-muda/20 pt-1 pb-2.5">
                                <div>
                                    <span className="text-[10px] font-bold tracking-wider text-biru-muda uppercase">
                                        Pengajuan Saya
                                    </span>
                                    <div className="text-xs font-extrabold text-navy">
                                        Detail Peminjaman
                                    </div>
                                </div>
                                <span className="rounded-full bg-status-hijau px-2.5 py-0.5 text-[9px] font-extrabold tracking-wide text-white uppercase">
                                    Disetujui
                                </span>
                            </div>
                            <div className="space-y-2.5 rounded-2xl border border-langit/50 bg-white p-3.5 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-biru">
                                        Lab Komputer 1
                                    </span>
                                    <span className="text-[9px] text-navy/55">
                                        Rabu, 9 Des 2026
                                    </span>
                                </div>
                                <div>
                                    <div className="text-xs font-extrabold text-navy">
                                        Latihan lomba pemrograman
                                    </div>
                                    <p className="text-[10px] text-navy/55">
                                        Sesi 3–4 · 12.30 - 17.30 WIB
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex justify-between text-[9px] font-semibold text-navy/65">
                                        <span>
                                            Menunggu → Ditinjau → Disetujui
                                        </span>
                                        <span className="text-status-hijau">
                                            Selesai
                                        </span>
                                    </div>
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy/5">
                                        <div className="h-full w-full rounded-full bg-status-hijau" />
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 rounded-xl border border-langit/40 bg-krem/60 p-2.5">
                                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-navy text-white">
                                        <Bell className="size-4" />
                                    </span>
                                    <div className="space-y-0.5 text-[10px]">
                                        <span className="block font-bold text-navy">
                                            Datang saat hari-H
                                        </span>
                                        <span className="block leading-tight text-navy/55">
                                            Tukar KTM dengan kartu akses di
                                            loket lab
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 rounded-xl border border-navy/10 bg-white/90 p-2.5">
                                <span className="size-2 rounded-full bg-biru" />
                                <span className="text-[10px] leading-tight font-medium text-navy/65">
                                    4 anggota tercatat sebagai penanggung jawab
                                </span>
                            </div>
                            <div className="w-full rounded-xl bg-biru py-2 text-center text-[11px] font-bold text-white">
                                Lihat Detail Pengajuan
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Faq() {
    const ATURAN = useAturan();
    const daftar = [
        {
            tanya: `Kenapa harus H-${ATURAN.hariKerja} hari kerja?`,
            jawab: 'Supaya ada waktu mengurus surat BEM dan admin sempat meninjau pengajuanmu.',
            tambahan: `Yang dihitung hanya Senin–Jumat di luar hari libur, dan hari pengajuan tidak ikut dihitung. Contoh: mengajukan Senin, 30 Nov 2026, paling cepat bisa meminjam ${formatTanggal(tanggalPalingCepat(new Date(2026, 10, 30), ATURAN.hariKerja))}.`,
            nada: 'biru',
        },
        {
            tanya: 'Bagaimana kalau kegiatannya batal?',
            jawab: `Saat masih Menunggu, batalkan sendiri tanpa sanksi. Saat Ditinjau, belum bisa dibatalkan. Setelah Disetujui, isi form pembatalan sebelum sesi pertama dimulai. Setelah admin mengonfirmasi, pengaju dan semua anggota diblokir ${ATURAN.blokirBatal} hari, kecuali admin membebaskan sanksi karena alasan darurat.`,
            nada: 'kuning',
        },
        {
            tanya: 'Siapa saja yang harus masuk daftar anggota?',
            jawab: 'Semua orang yang akan memakai lab, dipilih dari NIM yang terdaftar dan aktif. Kamu otomatis ikut sebagai pengaju, dan jumlahnya tidak boleh melebihi kapasitas lab.',
            nada: 'netral',
        },
        {
            tanya: 'Kenapa wajib surat BEM?',
            jawab: `Surat bertanda tangan BEM menjadi bukti kegiatan dan harus mencakup semua anggota. Unggah dalam format PDF, JPG, atau PNG, maksimal ${ATURAN.suratMb} MB.`,
            nada: 'biru',
        },
        {
            tanya: 'Apa yang terjadi kalau tidak datang?',
            jawab: `Admin menandai peminjaman Tidak Hadir setelah sesi berakhir, lalu pengaju dan semua anggota diblokir ${ATURAN.blokirTidakHadir} hari.`,
            nada: 'merah',
        },
    ] as const;

    const gayaJawab = {
        biru: 'border-l-4 border-biru bg-[#EFF6FB] text-navy/90',
        kuning: 'border-l-4 border-status-kuning bg-status-kuning/10 text-navy',
        netral: 'bg-navy/[0.03] text-navy/80',
        merah: 'border-l-4 border-status-merah bg-status-merah/10 text-navy',
    };

    return (
        <section
            id="bantuan"
            className="relative scroll-mt-28 border-t border-langit/30 bg-white/40 py-20"
        >
            <div className="mx-auto max-w-6xl px-6">
                <KepalaBagian
                    lencana="Tanya jawab"
                    baris1="Pertanyaan yang"
                    baris2="Sering Muncul."
                    sub="Informasi penting seputar aturan, alur persetujuan, dan sanksi peminjaman lab."
                />
                <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
                    <div className="space-y-3.5 lg:col-span-7">
                        {daftar.map((d, i) => (
                            <details
                                key={d.tanya}
                                open={i === 0}
                                className="group overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-soft open:border-langit/50"
                            >
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-left text-sm font-bold text-navy transition-colors hover:text-biru sm:p-5 sm:text-base [&::-webkit-details-marker]:hidden">
                                    <span>{d.tanya}</span>
                                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy/5 text-xs text-navy/50 transition-transform group-open:rotate-180 group-open:bg-langit/25 group-open:text-biru motion-reduce:transition-none">
                                        ▼
                                    </span>
                                </summary>
                                <div className="border-t border-navy/5 px-5 pt-1 pb-5 text-xs leading-relaxed sm:text-sm">
                                    <p
                                        className={cn(
                                            'rounded-xl p-3 font-medium',
                                            gayaJawab[d.nada],
                                        )}
                                    >
                                        {d.jawab}
                                    </p>
                                    {'tambahan' in d && (
                                        <p className="mt-2 text-xs text-navy/55">
                                            {d.tambahan}
                                        </p>
                                    )}
                                </div>
                            </details>
                        ))}
                    </div>
                    <div className="space-y-5 lg:col-span-5">
                        <div className="relative overflow-hidden rounded-3xl border border-langit/40 bg-white p-6 text-center shadow-soft">
                            <div className="mb-4 overflow-hidden rounded-2xl border border-langit/30">
                                <img
                                    src="/images/landing/filkom-langkah-5.jpg"
                                    alt=""
                                    loading="lazy"
                                    className="aspect-[16/9] w-full object-cover"
                                />
                            </div>
                            <h3 className="text-base font-extrabold text-navy">
                                Masih Bingung?
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-navy/65">
                                Tanyakan langsung ke admin lab di loket lab
                                komputer pada jam kerja.
                            </p>
                            <div className="mt-5 border-t border-navy/5 pt-4 text-left">
                                <div className="flex items-center gap-3 rounded-xl border border-langit/40 bg-krem/60 p-3">
                                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-biru text-white">
                                        <MapPin className="size-5" />
                                    </span>
                                    <div>
                                        <div className="text-xs font-bold text-navy">
                                            Loket Lab Komputer FILKOM
                                        </div>
                                        <p className="text-[11px] text-navy/65">
                                            Senin – Jumat, jam operasional lab
                                        </p>
                                    </div>
                                </div>
                                <a
                                    href="#aturan"
                                    className="mt-3 block w-full rounded-xl bg-biru py-2.5 text-center text-xs font-bold text-white shadow-sm transition duration-200 hover:bg-navy"
                                >
                                    Baca Aturan Peminjaman
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function BannerCta({ masukHref }: { masukHref: Href }) {
    return (
        <section className="py-20">
            <div className="mx-auto max-w-6xl px-6">
                <div className="relative overflow-hidden rounded-[32px] border border-biru/40 bg-[#111C26] p-8 text-white shadow-float sm:p-14">
                    <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-biru/30 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-[#1F4A6C]/40 blur-3xl" />
                    <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                        <div className="space-y-5 lg:col-span-7">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wider text-langit uppercase">
                                <span className="size-2 animate-pulse rounded-full bg-status-hijau motion-reduce:animate-none" />
                                Peminjaman lab FILKOM
                            </div>
                            <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
                                Mulai Pinjam Lab
                                <br />
                                <span className="text-langit">Hari Ini.</span>
                            </h2>
                            <p className="max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                                Tidak ada lagi antre dan formulir kertas di
                                depan lab. Masuk dengan NIM dan password dari
                                admin lab, lalu pilih sesi yang masih kosong.
                            </p>
                            <div className="flex flex-wrap items-center gap-4 pt-4">
                                <Link
                                    href={masukHref}
                                    className="group flex items-center gap-2 rounded-full bg-biru px-7 py-3 text-base font-bold text-white shadow-md transition-all duration-200 hover:bg-langit hover:text-navy"
                                >
                                    <span>Masuk dengan NIM</span>
                                    <span className="transition-transform group-hover:translate-x-1">
                                        →
                                    </span>
                                </Link>
                                <a
                                    href="#aturan"
                                    className="rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white transition hover:border-white/60 hover:bg-white/10"
                                >
                                    Pelajari Aturan Lab
                                </a>
                            </div>
                        </div>
                        <div className="flex items-center justify-center lg:col-span-5">
                            <img
                                src="/images/landing/gedung-cta.webp"
                                alt=""
                                loading="lazy"
                                className="w-full max-w-sm drop-shadow-2xl"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Footer() {
    const kolom = [
        [
            'Layanan',
            [
                ['Cek Ketersediaan Lab', '#lab'],
                ['Cara Meminjam', '#cara-meminjam'],
                ['Formulir Pengajuan', '#langkah-2'],
            ],
        ],
        [
            'Bantuan',
            [
                ['Aturan Peminjaman', '#aturan'],
                ['Kebijakan Sanksi', '#aturan'],
                ['Tanya Jawab', '#bantuan'],
            ],
        ],
        [
            'Tentang',
            [
                ['Fakultas Ilmu Komputer UB', '#'],
                ['Proyek Portofolio', '#'],
            ],
        ],
    ] as const;

    return (
        <footer className="border-t border-langit/40 bg-krem pt-16 pb-28">
            <div className="mx-auto max-w-6xl px-6">
                <div className="mb-14 grid grid-cols-1 gap-10 md:grid-cols-12">
                    <div className="space-y-4 md:col-span-5">
                        <a href="#" className="inline-block">
                            <Logo kecil />
                        </a>
                        <p className="max-w-sm text-xs leading-relaxed text-navy/65">
                            Web peminjaman lab komputer Fakultas Ilmu Komputer
                            Universitas Brawijaya. Pengajuan dilakukan online,
                            penukaran kartu akses tetap di loket lab.
                        </p>
                        <p className="border-t border-biru-muda/20 pt-3 text-xs text-navy/55">
                            Proyek portofolio, bukan sistem resmi kampus.
                        </p>
                    </div>
                    {kolom.map(([judul, tautan], i) => (
                        <div
                            key={judul}
                            className={cn(
                                'space-y-3',
                                i === 2 ? 'md:col-span-3' : 'md:col-span-2',
                            )}
                        >
                            <h4 className="text-xs font-bold tracking-wider text-navy uppercase">
                                {judul}
                            </h4>
                            <ul className="space-y-2.5 text-xs font-medium text-navy/65">
                                {tautan.map(([label, href]) => (
                                    <li key={label}>
                                        <a
                                            href={href}
                                            className="transition hover:text-biru"
                                        >
                                            {label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="flex flex-col items-center justify-between gap-4 border-t border-biru-muda/20 pt-8 text-xs text-navy/55 sm:flex-row">
                    <div>
                        © {new Date().getFullYear()} PinjamLab · Fakultas Ilmu
                        Komputer
                    </div>
                    <a href="#" className="transition hover:text-biru">
                        Kembali ke atas ↑
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default function Welcome({ labs, sesiInfo, hariLibur }: WelcomeProps) {
    const { auth } = usePage().props;
    const masukHref = auth.user ? dashboard() : login();

    return (
        <>
            <Head title="Pinjam Lab Tanpa Antre" />
            <div className="min-h-screen overflow-x-clip bg-krem font-sans text-navy antialiased selection:bg-langit/50">
                <Navbar masukHref={masukHref} />
                <main>
                    <Hero
                        masukHref={masukHref}
                        labs={labs}
                        sesiInfo={sesiInfo}
                        hariLibur={hariLibur}
                    />
                    <PembatasAlur />
                    <AlurLangkah />
                    <LabTersedia
                        masukHref={masukHref}
                        labs={labs}
                        sesiInfo={sesiInfo}
                    />
                    <AturanPeminjaman />
                    <StatusGenggaman />
                    <Faq />
                    <BannerCta masukHref={masukHref} />
                </main>
                <Footer />
                <StepperBawah />
            </div>
        </>
    );
}
