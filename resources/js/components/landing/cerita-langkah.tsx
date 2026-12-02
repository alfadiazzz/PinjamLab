import {
    Bell,
    Check,
    CircleCheck,
    FileText,
    KeyRound,
    Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Lencana } from './lencana';

type Langkah = {
    label: string;
    judul: [string, string];
    kalimat: string;
    kartu: ReactNode;
};

function Kartu({ children }: { children: ReactNode }) {
    return (
        <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-[0_20px_50px_-20px_rgba(27,42,58,0.35)] ring-1 ring-navy/5">
            {children}
        </div>
    );
}

function BarisSesi({
    nama,
    jam,
    status,
}: {
    nama: string;
    jam: string;
    status: 'Kosong' | 'Diajukan' | 'Terpakai';
}) {
    return (
        <li className="flex items-center justify-between rounded-2xl bg-krem/60 px-3 py-2.5 text-sm">
            <span>
                <span className="font-semibold text-navy">{nama}</span>{' '}
                <span className="text-navy/60">{jam}</span>
            </span>
            <Lencana status={status} />
        </li>
    );
}

const LANGKAH: Langkah[] = [
    {
        label: 'Cek Jadwal',
        judul: ['Cek Jadwal,', 'Dari Mana Saja.'],
        kalimat:
            'Lihat sesi mana yang masih kosong di setiap lab tanpa harus datang dan bertanya ke laboran.',
        kartu: (
            <Kartu>
                <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-bold tracking-wide text-navy uppercase">
                        Lab Komputer 1
                    </span>
                    <span className="text-navy/60">Rabu, 9 Des 2026</span>
                </div>
                <ul className="space-y-2">
                    <BarisSesi
                        nama="Sesi 1"
                        jam="07.00–09.30"
                        status="Terpakai"
                    />
                    <BarisSesi
                        nama="Sesi 2"
                        jam="09.30–12.00"
                        status="Diajukan"
                    />
                    <BarisSesi
                        nama="Sesi 3"
                        jam="12.30–15.00"
                        status="Kosong"
                    />
                    <BarisSesi
                        nama="Sesi 4"
                        jam="15.00–17.30"
                        status="Kosong"
                    />
                </ul>
            </Kartu>
        ),
    },
    {
        label: 'Ajukan',
        judul: ['Ajukan Online,', 'Lengkap Surat BEM.'],
        kalimat:
            'Pilih 1–3 sesi berurutan, tulis keperluan, cantumkan anggota, lalu unggah surat BEM. Sesi langsung terkunci untukmu.',
        kartu: (
            <Kartu>
                <p className="mb-3 text-xs font-bold tracking-wide text-navy uppercase">
                    Form pengajuan
                </p>
                <ul className="space-y-2 text-sm">
                    {[
                        [FileText, 'Keperluan', 'Latihan lomba pemrograman'],
                        [Users, 'Anggota', '4 mahasiswa (termasuk kamu)'],
                        [FileText, 'Surat BEM', 'surat-bem.pdf · 1,2 MB'],
                    ].map(([Ikon, judul, isi]) => {
                        const I = Ikon as typeof FileText;

                        return (
                            <li
                                key={judul as string}
                                className="flex items-start gap-3 rounded-2xl bg-krem/60 px-3 py-2.5"
                            >
                                <I className="mt-0.5 size-4 shrink-0 text-biru-muda" />
                                <span className="flex-1">
                                    <span className="block font-semibold text-navy">
                                        {judul as string}
                                    </span>
                                    <span className="text-navy/60">
                                        {isi as string}
                                    </span>
                                </span>
                                <Check className="size-4 text-status-hijau" />
                            </li>
                        );
                    })}
                </ul>
                <div className="mt-3 rounded-full bg-biru py-2.5 text-center text-base font-bold text-white">
                    Kirim Pengajuan
                </div>
            </Kartu>
        ),
    },
    {
        label: 'Ditinjau',
        judul: ['Ditinjau Admin,', 'Tanpa Bolak-balik.'],
        kalimat:
            'Admin lab memeriksa jadwal, anggota, dan surat BEM dari web. Kamu cukup memantau statusnya.',
        kartu: (
            <Kartu>
                <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-bold text-navy">
                        Status pengajuan
                    </span>
                    <Lencana status="Ditinjau" />
                </div>
                <ol className="space-y-3 text-sm">
                    {[
                        ['Menunggu', 'Pengajuan terkirim', 'selesai'],
                        ['Ditinjau', 'Admin sedang memeriksa', 'aktif'],
                        ['Disetujui / Ditolak', 'Keputusan admin', 'nanti'],
                    ].map(([nama, ket, keadaan]) => (
                        <li key={nama} className="flex items-center gap-3">
                            <span
                                className={cn(
                                    'grid size-7 place-items-center rounded-full',
                                    keadaan === 'selesai' &&
                                        'bg-biru text-white',
                                    keadaan === 'aktif' &&
                                        'bg-langit text-navy ring-4 ring-langit/30',
                                    keadaan === 'nanti' &&
                                        'bg-navy/5 text-navy/40',
                                )}
                            >
                                {keadaan === 'selesai' ? (
                                    <Check className="size-4" />
                                ) : (
                                    <span className="size-2 rounded-full bg-current" />
                                )}
                            </span>
                            <span>
                                <span
                                    className={cn(
                                        'block font-semibold',
                                        keadaan === 'nanti'
                                            ? 'text-navy/40'
                                            : 'text-navy',
                                    )}
                                >
                                    {nama}
                                </span>
                                <span className="text-navy/60">{ket}</span>
                            </span>
                        </li>
                    ))}
                </ol>
            </Kartu>
        ),
    },
    {
        label: 'Disetujui',
        judul: ['Disetujui,', 'Langsung Tahu.'],
        kalimat:
            'Begitu admin menyetujui, notifikasi muncul di lonceng web. Tidak perlu menunggu kabar dari mulut ke mulut.',
        kartu: (
            <Kartu>
                <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-status-hijau/15 text-status-hijau">
                        <Bell className="size-5" />
                    </span>
                    <div className="flex-1">
                        <p className="font-bold text-navy">
                            Pengajuanmu disetujui
                        </p>
                        <p className="text-sm text-navy/60">Baru saja</p>
                    </div>
                    <Lencana status="Disetujui" />
                </div>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-2xl bg-krem/60 p-3 text-sm">
                    <dt className="text-navy/60">Lab</dt>
                    <dd className="text-right font-semibold text-navy">
                        Lab Komputer 1
                    </dd>
                    <dt className="text-navy/60">Tanggal</dt>
                    <dd className="text-right font-semibold text-navy">
                        Rabu, 9 Des 2026
                    </dd>
                    <dt className="text-navy/60">Sesi</dt>
                    <dd className="text-right font-semibold text-navy">
                        Sesi 3–4 · 12.30–17.30
                    </dd>
                </dl>
            </Kartu>
        ),
    },
    {
        label: 'Hari-H',
        judul: ['Tukar KTM,', 'Ambil Kartu Akses.'],
        kalimat:
            'Datang ke loket lab, serahkan KTM. Admin mencocokkan namamu di daftar peminjaman hari ini lalu memberikan kartu akses.',
        kartu: (
            <Kartu>
                <p className="mb-3 text-xs font-bold tracking-wide text-navy uppercase">
                    Peminjaman hari ini
                </p>
                <div className="flex items-center gap-3 rounded-2xl bg-krem/60 p-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-white">
                        <KeyRound className="size-5" />
                    </span>
                    <div className="flex-1 text-sm">
                        <p className="font-semibold text-navy">
                            Lab Komputer 1 · Sesi 3–4
                        </p>
                        <p className="text-navy/60">
                            4 anggota cocok · KTM diterima
                        </p>
                    </div>
                </div>
                <p className="mt-3 flex items-center gap-2 text-sm text-navy/70">
                    <span className="size-2 rounded-full bg-status-oranye" />
                    Sesi sedang dipakai
                </p>
            </Kartu>
        ),
    },
    {
        label: 'Selesai',
        judul: ['Kembalikan Kartu,', 'Selesai.'],
        kalimat:
            'Setelah kegiatan, kembalikan kartu akses ke loket dan ambil lagi KTM-mu. Admin menandai peminjaman Selesai.',
        kartu: (
            <Kartu>
                <div className="flex flex-col items-center py-2 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-navy text-white">
                        <CircleCheck className="size-7" />
                    </span>
                    <p className="mt-3 font-bold text-navy">
                        Peminjaman selesai
                    </p>
                    <p className="text-sm text-navy/60">
                        Kartu akses kembali, KTM sudah diambil
                    </p>
                    <div className="mt-3">
                        <Lencana status="Selesai" />
                    </div>
                </div>
            </Kartu>
        ),
    },
];

export function CeritaLangkah() {
    const bagian = useRef<HTMLElement>(null);
    const [aktif, setAktif] = useState(0);
    const [progres, setProgres] = useState(0);
    const [terlihat, setTerlihat] = useState(false);

    useEffect(() => {
        let bingkai = 0;

        const hitung = () => {
            bingkai = 0;
            const el = bagian.current;

            if (!el) {
                return;
            }

            const kotak = el.getBoundingClientRect();
            const tinggiLayar = window.innerHeight;
            const tempuh = Math.min(
                Math.max(-kotak.top / (kotak.height - tinggiLayar), 0),
                1,
            );

            setProgres(tempuh);
            setAktif(
                Math.min(
                    LANGKAH.length - 1,
                    Math.max(
                        0,
                        Math.floor(
                            (-kotak.top + tinggiLayar / 2) / tinggiLayar,
                        ),
                    ),
                ),
            );
            setTerlihat(
                kotak.top < tinggiLayar * 0.5 &&
                    kotak.bottom > tinggiLayar * 0.5,
            );
        };

        const saatScroll = () => {
            if (!bingkai) {
                bingkai = requestAnimationFrame(hitung);
            }
        };

        hitung();
        window.addEventListener('scroll', saatScroll, { passive: true });
        window.addEventListener('resize', saatScroll);

        return () => {
            cancelAnimationFrame(bingkai);
            window.removeEventListener('scroll', saatScroll);
            window.removeEventListener('resize', saatScroll);
        };
    }, []);

    const keLangkah = (i: number) => {
        document
            .getElementById(`langkah-${i + 1}`)
            ?.scrollIntoView({ block: 'start' });
    };

    return (
        <section
            id="cara-meminjam"
            ref={bagian}
            aria-label="Cara meminjam lab"
            className="relative overflow-clip"
        >
            {/* Latar 3D tetap di tempat, gambar per langkah memudar bergantian */}
            <div
                aria-hidden
                className="sticky top-0 -mb-[100svh] h-svh overflow-hidden"
            >
                {LANGKAH.map((l, i) => (
                    <img
                        key={l.label}
                        src={`/images/landing/filkom-langkah-${i + 1}.jpg`}
                        alt=""
                        loading={i === 0 ? 'eager' : 'lazy'}
                        className={cn(
                            'absolute inset-0 size-full object-cover object-[70%_center] transition-opacity duration-700 ease-out motion-reduce:transition-none',
                            i === aktif ? 'opacity-100' : 'opacity-0',
                        )}
                    />
                ))}
                <div className="absolute inset-0 bg-gradient-to-b from-krem/90 via-krem/60 to-krem/90 lg:bg-gradient-to-r lg:from-krem lg:via-krem/70 lg:to-transparent" />
            </div>

            {LANGKAH.map((l, i) => (
                <article
                    key={l.label}
                    id={`langkah-${i + 1}`}
                    className="relative flex min-h-svh scroll-mt-0 items-center py-24"
                >
                    <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 lg:grid-cols-2">
                        <div className="max-w-md">
                            <p className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-biru uppercase">
                                <span className="rounded-full bg-langit/40 px-2.5 py-1 text-navy">
                                    Langkah {i + 1}
                                </span>
                                {l.label}
                            </p>
                            <h2 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-navy sm:text-5xl">
                                {l.judul[0]}
                                <br />
                                <span className="text-biru">{l.judul[1]}</span>
                            </h2>
                            <p className="mt-5 text-lg leading-relaxed text-navy/75">
                                {l.kalimat}
                            </p>
                        </div>
                        <div className="flex justify-center lg:justify-end">
                            {l.kartu}
                        </div>
                    </div>
                </article>
            ))}

            {/* Progress bar langkah, tetap di bawah selama bagian ini terlihat */}
            <nav
                aria-label="Langkah meminjam"
                className={cn(
                    'pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 transition-all duration-300 motion-reduce:transition-none',
                    terlihat
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-4 opacity-0',
                )}
            >
                <div className="pointer-events-auto w-full max-w-3xl overflow-hidden rounded-full bg-white/95 shadow-[0_10px_30px_-10px_rgba(27,42,58,0.35)] ring-1 ring-navy/5 backdrop-blur">
                    <ol className="flex items-center justify-between gap-1 px-2 py-1.5">
                        {LANGKAH.map((l, i) => (
                            <li key={l.label} className="flex-1">
                                <button
                                    type="button"
                                    tabIndex={terlihat ? 0 : -1}
                                    onClick={() => keLangkah(i)}
                                    aria-current={
                                        i === aktif ? 'step' : undefined
                                    }
                                    className={cn(
                                        'flex w-full items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm',
                                        i === aktif
                                            ? 'bg-biru text-white'
                                            : 'text-navy/60 hover:text-navy',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'grid size-5 place-items-center rounded-full text-[11px]',
                                            i === aktif
                                                ? 'bg-white/25'
                                                : 'bg-navy/5',
                                        )}
                                    >
                                        {i + 1}
                                    </span>
                                    <span
                                        className={cn(
                                            i !== aktif && 'hidden md:inline',
                                        )}
                                    >
                                        {l.label}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ol>
                    <div className="h-1 bg-langit/30">
                        <div
                            className="h-full origin-left bg-biru"
                            style={{ transform: `scaleX(${progres})` }}
                        />
                    </div>
                </div>
            </nav>
        </section>
    );
}
