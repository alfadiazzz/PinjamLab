import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Ban,
    Bell,
    CalendarDays,
    ChevronDown,
    FileText,
    History,
    Layers,
    ShieldAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { CeritaLangkah } from '@/components/landing/cerita-langkah';
import { Lencana } from '@/components/landing/lencana';
import {
    dariInputTanggal,
    formatTanggal,
    keInputTanggal,
    tanggalPalingCepat,
} from '@/lib/hari-kerja';
import { dashboard, login } from '@/routes';

// shortcut: salinan nilai awal Pengaturan untuk teks landing. Ganti jadi props dari layanan Pengaturan setelah Tugas 2.
const ATURAN = {
    hariKerja: 7,
    hariKalender: 30,
    pengajuanAktif: 2,
    sesiBerurutan: 3,
    blokirBatal: 14,
    blokirTidakHadir: 30,
    suratMb: 5,
};

// shortcut: contoh tampilan, belum ada data lab. Ambil dari tabel labs setelah Tugas 4.
const LAB_CONTOH = ['Lab Komputer 1', 'Lab Komputer 2', 'Lab Komputer 3'];

function Logo() {
    return (
        <span className="text-xl font-extrabold tracking-tight text-navy">
            PinjamLab<span className="text-biru">.</span>
        </span>
    );
}

function Eyebrow({ children }: { children: ReactNode }) {
    return (
        <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold tracking-[0.16em] text-biru uppercase ring-1 ring-biru-muda/30">
            <span className="size-1.5 rounded-full bg-biru" />
            {children}
        </p>
    );
}

function JudulBagian({
    eyebrow,
    baris1,
    baris2,
    sub,
}: {
    eyebrow: string;
    baris1: string;
    baris2: string;
    sub?: string;
}) {
    return (
        <div className="mx-auto mb-12 max-w-2xl text-center">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight text-navy sm:text-5xl">
                {baris1}
                <br />
                <span className="text-biru">{baris2}</span>
            </h2>
            {sub && <p className="mt-4 text-lg text-navy/70">{sub}</p>}
        </div>
    );
}

function Navbar({ masukHref }: { masukHref: ReturnType<typeof login> }) {
    const tautan = [
        ['Jadwal Lab', '#lab'],
        ['Cara Meminjam', '#cara-meminjam'],
        ['Aturan', '#aturan'],
        ['Bantuan', '#bantuan'],
    ];

    return (
        <header className="fixed inset-x-0 top-4 z-50 px-4">
            <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full bg-white/95 py-2.5 pr-2.5 pl-6 shadow-[0_10px_30px_-12px_rgba(27,42,58,0.25)] ring-1 ring-navy/5 backdrop-blur">
                <a href="#" aria-label="PinjamLab, ke atas">
                    <Logo />
                </a>
                <ul className="hidden items-center gap-7 text-sm font-medium text-navy/75 lg:flex">
                    {tautan.map(([label, href]) => (
                        <li key={href}>
                            <a href={href} className="hover:text-navy">
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="flex items-center gap-2">
                    <Link
                        href={masukHref}
                        className="hidden rounded-full px-4 py-2 text-sm font-semibold text-navy hover:bg-krem sm:inline-block"
                    >
                        Masuk
                    </Link>
                    <Link
                        href={masukHref}
                        className="inline-flex items-center gap-1.5 rounded-full bg-biru px-5 py-2.5 text-base font-bold text-white hover:bg-navy"
                    >
                        Ajukan
                        <span className="hidden sm:inline"> Peminjaman</span>
                        <ArrowRight className="size-4" />
                    </Link>
                </div>
            </nav>
        </header>
    );
}

function KalkulatorH7() {
    const [diajukan, setDiajukan] = useState(() => keInputTanggal(new Date()));
    const hasil = diajukan
        ? tanggalPalingCepat(dariInputTanggal(diajukan), ATURAN.hariKerja)
        : null;

    return (
        <div className="rounded-3xl bg-white p-5 shadow-[0_10px_30px_-15px_rgba(27,42,58,0.25)] ring-1 ring-navy/5">
            <p className="flex items-center gap-2 font-bold text-navy">
                <CalendarDays className="size-5 text-biru-muda" />
                Kapan paling cepat bisa meminjam?
            </p>
            <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
                <label className="block">
                    <span className="mb-1 block text-xs font-bold tracking-wide text-navy/60 uppercase">
                        Aku mengajukan pada
                    </span>
                    <input
                        type="date"
                        value={diajukan}
                        onChange={(e) => setDiajukan(e.target.value)}
                        className="w-full rounded-2xl border border-biru-muda/40 bg-white px-3 py-2.5 text-sm font-semibold text-navy focus:border-biru focus:ring-2 focus:ring-langit focus:outline-none"
                    />
                </label>
                <ArrowRight
                    aria-hidden
                    className="mx-auto mb-3 hidden size-5 text-biru-muda sm:block"
                />
                <div aria-live="polite">
                    <span className="mb-1 block text-xs font-bold tracking-wide text-navy/60 uppercase">
                        Paling cepat dipakai
                    </span>
                    <p className="flex items-center gap-2 rounded-2xl bg-langit/25 px-3 py-2.5 text-sm font-bold text-navy">
                        <span className="size-2 rounded-full bg-status-hijau" />
                        {hasil ? formatTanggal(hasil) : '—'}
                    </p>
                </div>
            </div>
            <p className="mt-3 text-xs text-navy/60">
                Dihitung {ATURAN.hariKerja} hari kerja (Senin–Jumat), hari
                pengajuan tidak dihitung. Hari libur bisa membuatnya mundur.
            </p>
        </div>
    );
}

function Hero({ masukHref }: { masukHref: ReturnType<typeof login> }) {
    const [lab, setLab] = useState(LAB_CONTOH[0]);
    const [tanggal, setTanggal] = useState('');

    return (
        <section className="relative overflow-hidden pt-32 pb-20 lg:pt-40">
            <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1fr_1.1fr]">
                <div>
                    <Eyebrow>Peminjaman lab tanpa antre</Eyebrow>
                    <h1 className="mt-6 text-5xl leading-[0.98] font-extrabold tracking-tight text-navy sm:text-7xl">
                        Pinjam Lab.
                        <br />
                        <span className="text-biru">Tanpa Antre.</span>
                    </h1>
                    <p className="mt-6 max-w-lg text-lg leading-relaxed text-navy/75">
                        Cek sesi kosong lab komputer FILKOM, ajukan peminjaman
                        lengkap dengan surat BEM, dan pantau statusnya dari mana
                        saja. Datang ke lab cukup saat hari-H.
                    </p>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.visit(masukHref);
                        }}
                        className="mt-8 flex flex-col gap-3 rounded-3xl bg-white p-3 shadow-[0_10px_30px_-15px_rgba(27,42,58,0.25)] ring-1 ring-navy/5 sm:flex-row sm:items-end sm:rounded-full sm:p-2 sm:pl-6"
                    >
                        <label className="flex-1">
                            <span className="block text-[11px] font-bold tracking-wide text-navy/60 uppercase">
                                Pilih lab
                            </span>
                            <select
                                value={lab}
                                onChange={(e) => setLab(e.target.value)}
                                className="w-full bg-transparent py-1 text-sm font-semibold text-navy focus:outline-none"
                            >
                                {LAB_CONTOH.map((l) => (
                                    <option key={l}>{l}</option>
                                ))}
                            </select>
                        </label>
                        <label className="flex-1 sm:border-l sm:border-navy/10 sm:pl-4">
                            <span className="block text-[11px] font-bold tracking-wide text-navy/60 uppercase">
                                Pilih tanggal
                            </span>
                            <input
                                type="date"
                                value={tanggal}
                                onChange={(e) => setTanggal(e.target.value)}
                                className="w-full bg-transparent py-1 text-sm font-semibold text-navy focus:outline-none"
                            />
                        </label>
                        <button
                            type="submit"
                            aria-label="Cek jadwal (masuk dulu)"
                            className="grid size-12 shrink-0 place-items-center self-end rounded-full bg-biru text-white hover:bg-navy"
                        >
                            <ArrowRight className="size-5" />
                        </button>
                    </form>

                    <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-navy/10 pt-6">
                        {[
                            ['4 Sesi', 'Setiap hari'],
                            [`H-${ATURAN.hariKerja}`, 'Hari kerja pengajuan'],
                            ['24/7', 'Pantau status'],
                        ].map(([angka, ket]) => (
                            <div key={ket}>
                                <dt className="sr-only">{ket}</dt>
                                <dd className="text-2xl font-extrabold text-navy sm:text-3xl">
                                    {angka}
                                </dd>
                                <dd className="text-sm text-navy/60">{ket}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-8">
                        <KalkulatorH7 />
                    </div>
                </div>

                <div className="relative">
                    <img
                        src="/images/landing/filkom-gedung-a-blender-kiri.jpg"
                        alt="Ilustrasi 3D Gedung A Fakultas Ilmu Komputer"
                        className="w-full [mask-image:radial-gradient(ellipse_closest-side,black_65%,transparent)]"
                    />
                    <div className="absolute top-[18%] right-2 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-navy/5 sm:right-6">
                        <span className="text-sm font-semibold text-navy">
                            Sesi 3 · 12.30–15.00
                        </span>
                        <Lencana status="Kosong" />
                    </div>
                </div>
            </div>
        </section>
    );
}

function LabTersedia({ masukHref }: { masukHref: ReturnType<typeof login> }) {
    return (
        <section id="lab" className="scroll-mt-28 py-24">
            <div className="mx-auto max-w-6xl px-6">
                <JudulBagian
                    eyebrow="Lab komputer"
                    baris1="Lab yang"
                    baris2="Tersedia."
                    sub="Semua lab memakai 4 sesi tetap, Senin sampai Jumat. Masuk untuk melihat status setiap sesi."
                />
                <div className="grid gap-6 md:grid-cols-3">
                    {LAB_CONTOH.map((nama, i) => (
                        <article
                            key={nama}
                            className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_-15px_rgba(27,42,58,0.25)] ring-1 ring-navy/5"
                        >
                            <img
                                src={`/images/landing/filkom-langkah-${[6, 2, 4][i]}.jpg`}
                                alt=""
                                loading="lazy"
                                className="aspect-[16/10] w-full object-cover"
                            />
                            <div className="p-5">
                                <h3 className="text-lg font-bold text-navy">
                                    {nama}
                                </h3>
                                <p className="mt-1 text-sm text-navy/60">
                                    4 sesi · Senin–Jumat · 07.00–17.30
                                </p>
                                <Link
                                    href={masukHref}
                                    className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-biru hover:text-navy"
                                >
                                    Lihat jadwal{' '}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

function AturanPeminjaman() {
    const kartu = [
        {
            ikon: CalendarDays,
            judul: `Paling cepat H-${ATURAN.hariKerja} hari kerja`,
            isi: `Ajukan minimal ${ATURAN.hariKerja} hari kerja sebelum pemakaian, paling jauh ${ATURAN.hariKalender} hari ke depan.`,
        },
        {
            ikon: Layers,
            judul: `Maksimal ${ATURAN.pengajuanAktif} pengajuan aktif`,
            isi: `Satu pengajuan berisi 1 lab, 1 tanggal, dan 1–${ATURAN.sesiBerurutan} sesi berurutan. Siapa cepat dia dapat.`,
        },
        {
            ikon: FileText,
            judul: 'Wajib surat BEM',
            isi: `Surat bertanda tangan BEM yang mencakup semua anggota. PDF, JPG, atau PNG, maksimal ${ATURAN.suratMb} MB.`,
        },
        {
            ikon: Ban,
            judul: 'Batal atau tidak hadir = blokir',
            isi: `Batal setelah disetujui: blokir ${ATURAN.blokirBatal} hari. Tidak hadir: blokir ${ATURAN.blokirTidakHadir} hari. Berlaku untuk semua anggota.`,
            merah: true,
        },
    ];

    return (
        <section id="aturan" className="scroll-mt-28 bg-white/50 py-24">
            <div className="mx-auto max-w-6xl px-6">
                <JudulBagian
                    eyebrow="Ketentuan"
                    baris1="Aturan Peminjaman,"
                    baris2="Jelas dari Awal."
                    sub="Semua aturan dicek otomatis oleh sistem saat kamu mengirim pengajuan."
                />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {kartu.map(({ ikon: Ikon, judul, isi, merah }) => (
                        <article
                            key={judul}
                            className="rounded-3xl bg-white p-6 shadow-[0_10px_30px_-15px_rgba(27,42,58,0.25)] ring-1 ring-navy/5"
                        >
                            <span
                                className={
                                    merah
                                        ? 'grid size-11 place-items-center rounded-2xl bg-status-merah/10 text-status-merah'
                                        : 'grid size-11 place-items-center rounded-2xl bg-langit/30 text-biru'
                                }
                            >
                                <Ikon className="size-5" />
                            </span>
                            <h3 className="mt-5 text-lg leading-snug font-bold text-navy">
                                {judul}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-navy/70">
                                {isi}
                            </p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

function StatusGenggaman() {
    const fitur = [
        [
            Bell,
            'Notifikasi di dalam web',
            'Lonceng menyala saat pengajuanmu disetujui, ditolak, atau kedaluwarsa.',
        ],
        [
            History,
            'Riwayat pengajuan',
            'Semua pengajuan dan alasan penolakannya tersimpan di satu halaman.',
        ],
        [
            ShieldAlert,
            'Status blokir terbuka',
            'Kalau sedang diblokir, beranda menunjukkan tanggal berakhirnya.',
        ],
    ] as const;

    return (
        <section className="py-24">
            <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
                <div>
                    <Eyebrow>Pantau dari HP</Eyebrow>
                    <h2 className="mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight text-navy sm:text-5xl">
                        Status di
                        <br />
                        <span className="text-biru">Genggaman.</span>
                    </h2>
                    <p className="mt-4 max-w-lg text-lg text-navy/70">
                        Tidak perlu bertanya ke laboran. Buka PinjamLab di
                        browser HP dan lihat posisi pengajuanmu kapan saja.
                    </p>
                    <ul className="mt-8 space-y-3">
                        {fitur.map(([Ikon, judul, isi]) => (
                            <li
                                key={judul}
                                className="flex gap-4 rounded-3xl bg-white p-4 ring-1 ring-navy/5"
                            >
                                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-langit/30 text-biru">
                                    <Ikon className="size-5" />
                                </span>
                                <span>
                                    <span className="block font-bold text-navy">
                                        {judul}
                                    </span>
                                    <span className="text-sm text-navy/70">
                                        {isi}
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="flex justify-center" aria-hidden>
                    <div className="w-72 rounded-[2.75rem] bg-navy p-3 shadow-2xl">
                        <div className="overflow-hidden rounded-[2.25rem] bg-krem px-4 pt-8 pb-6">
                            <div className="mx-auto mb-5 h-5 w-24 rounded-full bg-navy" />
                            <p className="text-xs font-bold tracking-wide text-biru uppercase">
                                Pengajuan saya
                            </p>
                            <div className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-navy">
                                        Lab Komputer 1
                                    </span>
                                    <Lencana status="Disetujui" />
                                </div>
                                <p className="mt-1 text-xs text-navy/60">
                                    Rabu, 9 Des 2026 · Sesi 3–4
                                </p>
                                <ol className="mt-4 space-y-2 text-xs">
                                    {['Menunggu', 'Ditinjau', 'Disetujui'].map(
                                        (s) => (
                                            <li
                                                key={s}
                                                className="flex items-center gap-2 text-navy"
                                            >
                                                <span className="size-2 rounded-full bg-biru" />
                                                {s}
                                            </li>
                                        ),
                                    )}
                                </ol>
                            </div>
                            <div className="mt-3 flex items-center gap-3 rounded-3xl bg-white p-3 shadow-sm">
                                <Bell className="size-4 text-biru" />
                                <span className="text-xs text-navy">
                                    Pengajuanmu disetujui. Datang ke loket lab
                                    saat hari-H.
                                </span>
                            </div>
                            <div className="mt-3 rounded-full bg-biru py-2.5 text-center text-sm font-bold text-white">
                                Lihat detail
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function Faq() {
    const daftar = [
        [
            `Kenapa harus H-${ATURAN.hariKerja} hari kerja?`,
            `Supaya admin lab punya waktu meninjau pengajuan dan surat BEM. Yang dihitung hanya Senin–Jumat di luar hari libur, dan hari pengajuan tidak ikut dihitung. Contoh: mengajukan Senin 30 November 2026, paling cepat bisa meminjam Rabu 9 Desember 2026.`,
        ],
        [
            'Bagaimana kalau kegiatannya batal?',
            `Saat masih Menunggu, kamu bisa membatalkan sendiri tanpa sanksi. Saat Ditinjau, pengajuan belum bisa dibatalkan. Setelah Disetujui, isi form pembatalan sebelum sesi pertama dimulai. Setelah admin mengonfirmasi, pengaju dan semua anggota diblokir ${ATURAN.blokirBatal} hari, kecuali admin membebaskan sanksi karena alasan darurat.`,
        ],
        [
            'Siapa saja yang harus masuk daftar anggota?',
            'Semua orang yang akan memakai lab, dipilih dari NIM yang terdaftar dan aktif. Kamu otomatis ikut sebagai pengaju. Jumlahnya tidak boleh melebihi kapasitas lab.',
        ],
        [
            'Kenapa wajib surat BEM?',
            `Surat bertanda tangan BEM menjadi bukti kegiatan dan harus mencakup semua anggota. Unggah dalam format PDF, JPG, atau PNG, maksimal ${ATURAN.suratMb} MB. Hanya kamu dan admin lab yang bisa membukanya.`,
        ],
        [
            'Apa yang terjadi kalau tidak datang?',
            `Admin menandai peminjaman Tidak Hadir setelah sesi berakhir, lalu pengaju dan semua anggota diblokir ${ATURAN.blokirTidakHadir} hari. Kalau berhalangan, ajukan pembatalan sebelum sesi dimulai.`,
        ],
        [
            'Apakah orang lain bisa melihat namaku di jadwal?',
            'Tidak. Mahasiswa lain hanya melihat status sesi (Kosong, Diajukan, Dipinjam, Terpakai, Ditutup), bukan siapa yang meminjam.',
        ],
    ];

    return (
        <section id="bantuan" className="scroll-mt-28 bg-white/50 py-24">
            <div className="mx-auto max-w-3xl px-6">
                <JudulBagian
                    eyebrow="Tanya jawab"
                    baris1="Pertanyaan yang"
                    baris2="Sering Muncul."
                />
                <div className="space-y-3">
                    {daftar.map(([tanya, jawab]) => (
                        <details
                            key={tanya}
                            className="group rounded-3xl bg-white ring-1 ring-navy/5 open:ring-biru-muda/40"
                        >
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold text-navy [&::-webkit-details-marker]:hidden">
                                {tanya}
                                <ChevronDown className="size-5 shrink-0 text-biru-muda transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                            </summary>
                            <p className="px-5 pb-5 leading-relaxed text-navy/75">
                                {jawab}
                            </p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

function BannerCta({ masukHref }: { masukHref: ReturnType<typeof login> }) {
    return (
        <section className="px-6 py-24">
            <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-navy px-8 py-14 sm:px-14">
                <h2 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-white sm:text-5xl">
                    Mulai Pinjam Lab
                    <br />
                    <span className="text-langit">Hari Ini.</span>
                </h2>
                <p className="mt-4 max-w-xl text-lg text-white/75">
                    Masuk dengan NIM dan password yang diberikan admin lab, lalu
                    pilih sesi yang masih kosong.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                        href={masukHref}
                        className="inline-flex items-center gap-2 rounded-full bg-biru px-6 py-3 text-base font-bold text-white hover:bg-langit hover:text-navy"
                    >
                        Masuk dengan NIM <ArrowRight className="size-4" />
                    </Link>
                    <a
                        href="#aturan"
                        className="rounded-full px-6 py-3 text-base font-semibold text-white ring-1 ring-white/30 hover:bg-white/10"
                    >
                        Baca aturan
                    </a>
                </div>
            </div>
        </section>
    );
}

function Footer() {
    return (
        <footer className="border-t border-navy/10 py-12">
            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-sm">
                    <Logo />
                    <p className="mt-3 text-sm text-navy/60">
                        Peminjaman lab komputer Fakultas Ilmu Komputer
                        Universitas Brawijaya secara online. Proyek portofolio,
                        bukan sistem resmi kampus.
                    </p>
                </div>
                <ul className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm text-navy/70">
                    <li>
                        <a href="#lab" className="hover:text-navy">
                            Jadwal Lab
                        </a>
                    </li>
                    <li>
                        <a href="#aturan" className="hover:text-navy">
                            Aturan
                        </a>
                    </li>
                    <li>
                        <a href="#cara-meminjam" className="hover:text-navy">
                            Cara Meminjam
                        </a>
                    </li>
                    <li>
                        <a href="#bantuan" className="hover:text-navy">
                            Bantuan
                        </a>
                    </li>
                </ul>
            </div>
            <p className="mx-auto mt-10 max-w-6xl px-6 text-xs text-navy/50">
                © {new Date().getFullYear()} PinjamLab
            </p>
        </footer>
    );
}

export default function Welcome() {
    const { auth } = usePage().props;
    const masukHref = auth.user ? dashboard() : login();

    return (
        <>
            <Head title="Pinjam Lab Tanpa Antre" />
            <div className="min-h-screen bg-krem font-sans text-navy">
                <Navbar masukHref={masukHref} />
                <main>
                    <Hero masukHref={masukHref} />
                    <CeritaLangkah />
                    <LabTersedia masukHref={masukHref} />
                    <AturanPeminjaman />
                    <StatusGenggaman />
                    <Faq />
                    <BannerCta masukHref={masukHref} />
                </main>
                <Footer />
            </div>
        </>
    );
}
