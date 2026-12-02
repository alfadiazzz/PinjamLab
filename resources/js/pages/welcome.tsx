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
    MapPin,
    ShieldAlert,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Lencana } from '@/components/landing/lencana';
import { Perjalanan } from '@/components/landing/perjalanan';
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

type Href = ReturnType<typeof login>;

function Logo() {
    return (
        <span className="text-xl font-extrabold tracking-tight text-navy">
            PinjamLab<span className="text-biru">.</span>
        </span>
    );
}

function Eyebrow({ children }: { children: ReactNode }) {
    return (
        <p className="text-xs font-bold tracking-[0.2em] text-navy/60 uppercase">
            {children}
        </p>
    );
}

function Judul({ baris1, baris2 }: { baris1: string; baris2: string }) {
    return (
        <h2 className="mt-4 text-4xl leading-[1.02] font-extrabold tracking-tight text-navy sm:text-5xl">
            {baris1}
            <br />
            <span className="text-biru">{baris2}</span>
        </h2>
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
        <p
            aria-hidden
            className={`pointer-events-none font-tangan text-2xl leading-tight text-biru ${className ?? ''}`}
        >
            {children}
        </p>
    );
}

/** Panel putih bersudut besar; kolom kiri judul, kolom kanan isi. */
function Panel({
    id,
    eyebrow,
    baris1,
    baris2,
    sub,
    samping,
    children,
}: {
    id?: string;
    eyebrow: string;
    baris1: string;
    baris2: string;
    sub: string;
    samping?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section
            id={id}
            className="scroll-mt-24 rounded-[2.5rem] bg-white px-6 py-16 shadow-[0_-24px_60px_-30px_rgba(27,42,58,0.35)] ring-1 ring-navy/5 sm:px-12 lg:py-24"
        >
            <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <div>
                    <Eyebrow>{eyebrow}</Eyebrow>
                    <Judul baris1={baris1} baris2={baris2} />
                    <p className="mt-4 max-w-sm leading-relaxed text-navy/70">
                        {sub}
                    </p>
                    {samping}
                </div>
                <div>{children}</div>
            </div>
        </section>
    );
}

function Navbar({ masukHref }: { masukHref: Href }) {
    const tautan = [
        ['Jadwal Lab', '#lab'],
        ['Cara Meminjam', '#langkah-1'],
        ['Aturan', '#aturan'],
        ['Bantuan', '#bantuan'],
    ];

    return (
        <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
            <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full bg-white/95 py-2 pr-2 pl-6 shadow-[0_10px_30px_-14px_rgba(27,42,58,0.3)] ring-1 ring-navy/5 backdrop-blur">
                <a href="#" aria-label="PinjamLab, ke atas">
                    <Logo />
                </a>
                <ul className="hidden items-center gap-7 text-sm font-medium text-navy/70 lg:flex">
                    {tautan.map(([label, href]) => (
                        <li key={href}>
                            <a href={href} className="hover:text-navy">
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="flex items-center gap-1.5">
                    <Link
                        href={masukHref}
                        className="hidden rounded-full bg-krem px-4 py-2 text-sm font-semibold text-navy hover:bg-langit/40 sm:inline-block"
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
        <div className="rounded-3xl bg-white/90 p-4 shadow-[0_10px_30px_-15px_rgba(27,42,58,0.25)] ring-1 ring-navy/5 backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-bold text-navy">
                <CalendarDays className="size-4 text-biru-muda" />
                Kapan paling cepat bisa meminjam?
            </p>
            <div className="mt-3 grid items-end gap-2 sm:grid-cols-[1fr_auto_1fr]">
                <label className="block">
                    <span className="mb-1 block text-[11px] font-bold tracking-wide text-navy/60 uppercase">
                        Aku mengajukan pada
                    </span>
                    <input
                        type="date"
                        value={diajukan}
                        onChange={(e) => setDiajukan(e.target.value)}
                        className="w-full rounded-2xl border border-biru-muda/40 bg-white px-3 py-2 text-sm font-semibold text-navy focus:border-biru focus:ring-2 focus:ring-langit focus:outline-none"
                    />
                </label>
                <ArrowRight
                    aria-hidden
                    className="mx-auto mb-2.5 hidden size-4 text-biru-muda sm:block"
                />
                <div aria-live="polite">
                    <span className="mb-1 block text-[11px] font-bold tracking-wide text-navy/60 uppercase">
                        Paling cepat dipakai
                    </span>
                    <p className="flex items-center gap-2 rounded-2xl bg-langit/25 px-3 py-2 text-sm font-bold text-navy">
                        <span className="size-2 rounded-full bg-status-hijau" />
                        {hasil ? formatTanggal(hasil) : '—'}
                    </p>
                </div>
            </div>
            <p className="mt-2 text-xs text-navy/60">
                {ATURAN.hariKerja} hari kerja (Senin–Jumat), hari pengajuan
                tidak dihitung. Hari libur bisa membuatnya mundur.
            </p>
        </div>
    );
}

function Hero({ masukHref }: { masukHref: Href }) {
    const [lab, setLab] = useState(LAB_CONTOH[0]);
    const [tanggal, setTanggal] = useState('');

    return (
        <div className="relative flex min-h-svh items-center pt-28 pb-28">
            <div className="mx-auto w-full max-w-6xl px-6">
                <div className="max-w-xl">
                    <Eyebrow>Peminjaman lab tanpa antre</Eyebrow>
                    <h1 className="mt-4 text-5xl leading-[0.98] font-extrabold tracking-tight text-navy sm:text-7xl">
                        Pinjam Lab.
                        <br />
                        <span className="text-biru">Tanpa Antre.</span>
                    </h1>
                    <p className="mt-5 max-w-md text-lg leading-relaxed text-navy/75">
                        Ikuti perjalanan peminjaman lab komputer FILKOM: cek
                        sesi kosong, ajukan dengan surat BEM, pantau statusnya
                        dari mana saja.
                    </p>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.visit(masukHref);
                        }}
                        className="mt-7 flex flex-col gap-3 rounded-3xl bg-white p-3 shadow-[0_10px_30px_-15px_rgba(27,42,58,0.25)] ring-1 ring-navy/5 sm:flex-row sm:items-end sm:rounded-full sm:p-2 sm:pl-6"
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

                    <dl className="mt-6 grid max-w-md grid-cols-3 gap-4">
                        {[
                            ['4 Sesi', 'Setiap hari'],
                            [`H-${ATURAN.hariKerja}`, 'Hari kerja pengajuan'],
                            ['24/7', 'Pantau status'],
                        ].map(([angka, ket]) => (
                            <div key={ket}>
                                <dt className="sr-only">{ket}</dt>
                                <dd className="text-2xl font-extrabold text-navy">
                                    {angka}
                                </dd>
                                <dd className="text-xs text-navy/60">{ket}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-6 max-w-md">
                        <KalkulatorH7 />
                    </div>
                </div>
            </div>

            <div className="pointer-events-none absolute top-[30%] right-[5%] hidden flex-col items-end gap-3 lg:flex">
                <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-navy/5">
                    <span className="text-sm font-semibold text-navy">
                        Sesi 3 · 12.30–15.00
                    </span>
                    <Lencana status="Kosong" />
                </div>
                <Tangan className="-rotate-6 pr-6">
                    Lab kosong, tinggal ajukan!
                </Tangan>
            </div>
        </div>
    );
}

function LabTersedia({ masukHref }: { masukHref: Href }) {
    return (
        <Panel
            id="lab"
            eyebrow="Lab komputer"
            baris1="Lab yang"
            baris2="Tersedia."
            sub="Semua lab memakai 4 sesi tetap, Senin sampai Jumat. Masuk untuk melihat status setiap sesi."
            samping={
                <Link
                    href={masukHref}
                    className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-biru hover:text-navy"
                >
                    Lihat semua jadwal <ArrowRight className="size-4" />
                </Link>
            }
        >
            <div className="grid gap-4 sm:grid-cols-3">
                {LAB_CONTOH.map((nama, i) => (
                    <article
                        key={nama}
                        className="group overflow-hidden rounded-3xl bg-krem/50 ring-1 ring-navy/5"
                    >
                        <div className="relative overflow-hidden">
                            <img
                                src={`/images/landing/filkom-langkah-${[6, 2, 4][i]}.jpg`}
                                alt=""
                                loading="lazy"
                                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                            />
                            <span className="absolute top-3 left-3">
                                <Lencana status="Kosong" />
                            </span>
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold text-navy">{nama}</h3>
                            <p className="mt-1 flex items-center gap-1 text-xs text-navy/60">
                                <MapPin className="size-3.5" /> Gedung FILKOM
                            </p>
                            <p className="mt-3 border-t border-navy/10 pt-3 text-xs text-navy/60">
                                4 sesi · Senin–Jumat · 07.00–17.30
                            </p>
                        </div>
                    </article>
                ))}
            </div>
        </Panel>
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
        <Panel
            id="aturan"
            eyebrow="Ketentuan"
            baris1="Aturan Peminjaman,"
            baris2="Jelas dari Awal."
            sub="Semua aturan dicek otomatis oleh sistem saat kamu mengirim pengajuan, jadi tidak ada yang dibeda-bedakan."
        >
            <div className="grid gap-4 sm:grid-cols-2">
                {kartu.map(({ ikon: Ikon, judul, isi, merah }) => (
                    <article
                        key={judul}
                        className="rounded-3xl bg-krem/50 p-6 ring-1 ring-navy/5"
                    >
                        <span
                            className={
                                merah
                                    ? 'grid size-12 place-items-center rounded-2xl bg-status-merah/10 text-status-merah'
                                    : 'grid size-12 place-items-center rounded-2xl bg-white text-biru shadow-sm'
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
        </Panel>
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
        <Panel
            eyebrow="Pantau dari HP"
            baris1="Status di"
            baris2="Genggaman."
            sub="Tidak perlu bertanya ke laboran. Buka PinjamLab di browser HP dan lihat posisi pengajuanmu kapan saja."
            samping={
                <ul className="mt-8 space-y-4">
                    {fitur.map(([Ikon, judul, isi]) => (
                        <li key={judul} className="flex gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-langit/30 text-biru">
                                <Ikon className="size-4" />
                            </span>
                            <span className="text-sm">
                                <span className="block font-bold text-navy">
                                    {judul}
                                </span>
                                <span className="text-navy/70">{isi}</span>
                            </span>
                        </li>
                    ))}
                </ul>
            }
        >
            <div
                aria-hidden
                className="relative flex min-h-[30rem] items-center justify-center overflow-hidden rounded-[2rem] bg-krem/60 py-10"
            >
                <img
                    src="/images/landing/perjalanan/f016.webp"
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover opacity-40"
                />
                <Tangan className="absolute top-8 left-8 -rotate-6">
                    Tanpa tanya laboran!
                </Tangan>
                <div className="relative w-64 rounded-[2.5rem] bg-navy p-2.5 shadow-2xl">
                    <div className="overflow-hidden rounded-[2rem] bg-krem px-4 pt-7 pb-5">
                        <div className="mx-auto mb-5 h-4 w-20 rounded-full bg-navy" />
                        <p className="text-[11px] font-bold tracking-wide text-biru uppercase">
                            Pengajuan saya
                        </p>
                        <div className="mt-2 rounded-3xl bg-white p-4 shadow-sm">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-navy">
                                    Lab Komputer 1
                                </span>
                                <Lencana status="Disetujui" />
                            </div>
                            <p className="mt-1 text-xs text-navy/60">
                                Rabu, 9 Des 2026 · Sesi 3–4
                            </p>
                            <ol className="mt-3 space-y-1.5 text-xs text-navy">
                                {['Menunggu', 'Ditinjau', 'Disetujui'].map(
                                    (s) => (
                                        <li
                                            key={s}
                                            className="flex items-center gap-2"
                                        >
                                            <span className="size-2 rounded-full bg-biru" />
                                            {s}
                                        </li>
                                    ),
                                )}
                            </ol>
                        </div>
                        <div className="mt-3 rounded-full bg-biru py-2.5 text-center text-sm font-bold text-white">
                            Lihat detail
                        </div>
                    </div>
                </div>
                <div className="absolute right-6 bottom-8 hidden max-w-[13rem] items-start gap-2 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-navy/5 sm:flex">
                    <Bell className="mt-0.5 size-4 shrink-0 text-biru" />
                    <span className="text-xs text-navy">
                        Pengajuanmu disetujui. Datang ke loket lab saat hari-H.
                    </span>
                </div>
            </div>
        </Panel>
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
        <Panel
            id="bantuan"
            eyebrow="Tanya jawab"
            baris1="Pertanyaan yang"
            baris2="Sering Muncul."
            sub="Belum terjawab? Tanyakan langsung ke laboran di loket lab pada jam kerja."
        >
            <div className="divide-y divide-navy/10 border-y border-navy/10">
                {daftar.map(([tanya, jawab]) => (
                    <details key={tanya} className="group">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-bold text-navy hover:text-biru [&::-webkit-details-marker]:hidden">
                            {tanya}
                            <ChevronDown className="size-5 shrink-0 text-biru-muda transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                        </summary>
                        <p className="max-w-2xl pb-5 leading-relaxed text-navy/75">
                            {jawab}
                        </p>
                    </details>
                ))}
            </div>
        </Panel>
    );
}

function BannerCta({ masukHref }: { masukHref: Href }) {
    return (
        <section className="relative overflow-hidden rounded-[2.5rem] bg-navy px-8 py-14 sm:px-14 lg:py-20">
            <div className="relative z-10 max-w-xl">
                <p className="text-xs font-bold tracking-[0.2em] text-langit/80 uppercase">
                    Siap meminjam?
                </p>
                <h2 className="mt-4 text-4xl leading-[1.02] font-extrabold tracking-tight text-white sm:text-5xl">
                    Mulai Pinjam Lab
                    <br />
                    <span className="text-langit">Hari Ini.</span>
                </h2>
                <p className="mt-4 text-lg text-white/75">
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
            <img
                src="/images/landing/gedung-cta.webp"
                alt=""
                loading="lazy"
                className="pointer-events-none absolute -right-16 -bottom-24 hidden w-[34rem] opacity-90 lg:block"
            />
            <Tangan className="absolute top-12 right-16 hidden rotate-6 text-langit lg:block">
                Sesi kosong menunggumu!
            </Tangan>
        </section>
    );
}

function Footer() {
    return (
        <footer className="px-6 pt-12 pb-10">
            <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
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
                        <a href="#langkah-1" className="hover:text-navy">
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
            <p className="mx-auto mt-10 max-w-6xl text-xs text-navy/50">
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
                    <Perjalanan
                        hero={<Hero masukHref={masukHref} />}
                        lewatiKe="#lab"
                    />
                    {/* Panel naik menutupi adegan 3D (lihat ruang kosong di akhir Perjalanan) */}
                    <div className="relative z-10 -mt-[100svh] space-y-3 px-2 sm:space-y-4 sm:px-4">
                        <LabTersedia masukHref={masukHref} />
                        <AturanPeminjaman />
                        <StatusGenggaman />
                        <Faq />
                        <BannerCta masukHref={masukHref} />
                    </div>
                </main>
                <Footer />
            </div>
        </>
    );
}
