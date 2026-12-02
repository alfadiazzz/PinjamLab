import {
    ArrowDown,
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

/** Frame render Blender: kamera menyusuri jalur 6 ruangan, FRAME_PER_RUANG frame antar ruangan. */
const FRAME_PER_RUANG = 16;
const JUMLAH_FRAME = 5 * FRAME_PER_RUANG + 1;
const urlFrame = (i: number) =>
    `/images/landing/perjalanan/f${String(i).padStart(3, '0')}.webp`;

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
        <li className="flex items-center justify-between rounded-2xl bg-krem/60 px-3 py-2 text-sm">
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
                <ul className="space-y-1.5">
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
                <ul className="space-y-1.5 text-sm">
                    {(
                        [
                            [
                                FileText,
                                'Keperluan',
                                'Latihan lomba pemrograman',
                            ],
                            [Users, 'Anggota', '4 mahasiswa (termasuk kamu)'],
                            [FileText, 'Surat BEM', 'surat-bem.pdf · 1,2 MB'],
                        ] as const
                    ).map(([Ikon, judul, isi]) => (
                        <li
                            key={judul}
                            className="flex items-start gap-3 rounded-2xl bg-krem/60 px-3 py-2"
                        >
                            <Ikon className="mt-0.5 size-4 shrink-0 text-biru-muda" />
                            <span className="flex-1">
                                <span className="block font-semibold text-navy">
                                    {judul}
                                </span>
                                <span className="text-navy/60">{isi}</span>
                            </span>
                            <Check className="size-4 text-status-hijau" />
                        </li>
                    ))}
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
                    {(
                        [
                            ['Menunggu', 'Pengajuan terkirim', 'selesai'],
                            ['Ditinjau', 'Admin sedang memeriksa', 'aktif'],
                            ['Disetujui / Ditolak', 'Keputusan admin', 'nanti'],
                        ] as const
                    ).map(([nama, ket, keadaan]) => (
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
                <div className="flex items-center gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-navy text-white">
                        <CircleCheck className="size-6" />
                    </span>
                    <div className="flex-1">
                        <p className="font-bold text-navy">
                            Peminjaman selesai
                        </p>
                        <p className="text-sm text-navy/60">
                            Kartu akses kembali, KTM sudah diambil
                        </p>
                    </div>
                </div>
                <div className="mt-3 flex justify-end">
                    <Lencana status="Selesai" />
                </div>
            </Kartu>
        ),
    },
];

const batas = (n: number, min: number, max: number) =>
    Math.min(Math.max(n, min), max);

/**
 * Hero + 6 langkah di atas satu latar 3D yang tetap di tempat.
 * Scroll di hero = kamera zoom masuk ke gedung; scroll di langkah = kamera menyusuri jalur antar ruangan.
 */
export function Perjalanan({
    hero,
    lewatiKe,
}: {
    hero: ReactNode;
    lewatiKe: string;
}) {
    const bagian = useRef<HTMLElement>(null);
    const kanvas = useRef<HTMLCanvasElement>(null);
    const gedung = useRef<HTMLImageElement>(null);
    const lapisanKanvas = useRef<HTMLDivElement>(null);
    const artikel = useRef<(HTMLElement | null)[]>([]);
    const [aktif, setAktif] = useState(-1);
    const [progres, setProgres] = useState(0);
    const [terlihat, setTerlihat] = useState(true);

    useEffect(() => {
        const gerakDikurangi = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        const frame: HTMLImageElement[] = [];
        let frameTergambar = -1;
        let frameDiminta = 0;
        let bingkai = 0;

        const gambar = (i: number) => {
            const c = kanvas.current;
            const ctx = c?.getContext('2d');

            if (!c || !ctx) {
                return;
            }

            // Pakai frame terdekat yang sudah termuat.
            let pilih = -1;

            for (let jarak = 0; jarak < JUMLAH_FRAME; jarak++) {
                if (
                    frame[i - jarak]?.complete &&
                    frame[i - jarak].naturalWidth
                ) {
                    pilih = i - jarak;
                    break;
                }

                if (
                    frame[i + jarak]?.complete &&
                    frame[i + jarak].naturalWidth
                ) {
                    pilih = i + jarak;
                    break;
                }
            }

            if (pilih < 0 || pilih === frameTergambar) {
                return;
            }

            const img = frame[pilih];
            const skala = Math.max(
                c.width / img.naturalWidth,
                c.height / img.naturalHeight,
            );
            const w = img.naturalWidth * skala;
            const h = img.naturalHeight * skala;
            // Di layar sempit, geser potongan ke kanan supaya ruangan tetap terlihat.
            const x = (c.width - w) * (c.width < c.height ? 0.7 : 0.5);
            ctx.clearRect(0, 0, c.width, c.height);
            ctx.drawImage(img, x, (c.height - h) / 2, w, h);
            frameTergambar = pilih;
        };

        const ukurKanvas = () => {
            const c = kanvas.current;

            if (!c) {
                return;
            }

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            c.width = Math.round(window.innerWidth * dpr);
            c.height = Math.round(window.innerHeight * dpr);
            frameTergambar = -1;
        };

        // Muat frame tiap ruangan dulu, lalu frame di antaranya.
        const urutan = [
            ...Array.from({ length: 6 }, (_, k) => k * FRAME_PER_RUANG),
            ...Array.from({ length: JUMLAH_FRAME }, (_, k) => k).filter(
                (k) => k % FRAME_PER_RUANG !== 0,
            ),
        ];

        if (gerakDikurangi) {
            urutan.splice(6);
        }

        for (const k of urutan) {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
                if (Math.abs(k - frameDiminta) <= FRAME_PER_RUANG) {
                    frameTergambar = -1;
                    gambar(frameDiminta);
                }
            };
            img.src = urlFrame(k);
            frame[k] = img;
        }

        const hitung = () => {
            bingkai = 0;
            const el = bagian.current;

            if (!el) {
                return;
            }

            const vh = window.innerHeight;
            const atas = -el.getBoundingClientRect().top;
            const tengah = atas + vh / 2;
            const [heroEl, ...langkahEl] = artikel.current;
            const tinggiHero = heroEl?.offsetHeight ?? vh;

            // 0 → 1 selama hero di-scroll: zoom masuk ke gedung.
            const masuk = batas(atas / (tinggiHero * 0.8), 0, 1);

            // Posisi kamera 0..5 = ruangan, diinterpolasi antar pusat artikel langkah.
            const pusat = langkahEl.map((a) =>
                a ? a.offsetTop + a.offsetHeight / 2 : 0,
            );
            let posisi = 0;

            for (let i = 0; i < pusat.length - 1; i++) {
                if (tengah >= pusat[i]) {
                    posisi =
                        i +
                        batas(
                            (tengah - pusat[i]) / (pusat[i + 1] - pusat[i]),
                            0,
                            1,
                        );
                }
            }

            const langkahAktif =
                masuk < 0.6
                    ? -1
                    : batas(Math.round(posisi), 0, LANGKAH.length - 1);
            frameDiminta = gerakDikurangi
                ? Math.max(langkahAktif, 0) * FRAME_PER_RUANG
                : Math.round(posisi * FRAME_PER_RUANG);
            gambar(frameDiminta);

            if (gedung.current && lapisanKanvas.current) {
                const z = gerakDikurangi ? 0 : masuk;
                gedung.current.style.opacity = String(
                    1 - batas(masuk * 1.4 - 0.2, 0, 1),
                );
                gedung.current.style.transform = `scale(${1 + z * z * 2.2})`;
                gedung.current.style.filter = `blur(${z * 6}px)`;
                lapisanKanvas.current.style.opacity = String(
                    batas(masuk * 1.6 - 0.4, 0, 1),
                );
                lapisanKanvas.current.style.transform = `scale(${1.25 - z * 0.25})`;
            }

            const akhirLangkah = pusat[pusat.length - 1] ?? 1;
            setProgres(
                batas(posisi / (LANGKAH.length - 1), 0, 1) *
                    (masuk >= 1 ? 1 : 0),
            );
            setAktif(langkahAktif);
            setTerlihat(tengah < akhirLangkah + vh * 0.5);
        };

        const saatScroll = () => {
            if (!bingkai) {
                bingkai = requestAnimationFrame(hitung);
            }
        };

        const saatResize = () => {
            ukurKanvas();
            saatScroll();
        };

        ukurKanvas();
        hitung();
        window.addEventListener('scroll', saatScroll, { passive: true });
        window.addEventListener('resize', saatResize);

        return () => {
            cancelAnimationFrame(bingkai);
            window.removeEventListener('scroll', saatScroll);
            window.removeEventListener('resize', saatResize);
        };
    }, []);

    const keLangkah = (i: number) => {
        document
            .getElementById(`langkah-${i + 1}`)
            ?.scrollIntoView({ block: 'center' });
    };

    return (
        <section
            id="cara-meminjam"
            ref={bagian}
            aria-label="Cara meminjam lab"
            className="relative overflow-clip"
        >
            {/* Latar 3D tetap: gedung (hero) lalu kanvas frame perjalanan */}
            <div
                aria-hidden
                className="sticky top-0 -mb-[100svh] h-svh overflow-hidden bg-krem"
            >
                <div
                    ref={lapisanKanvas}
                    className="absolute inset-0 opacity-0 will-change-transform"
                >
                    <canvas ref={kanvas} className="size-full" />
                </div>
                <img
                    ref={gedung}
                    src="/images/landing/gedung-hero.webp"
                    alt=""
                    fetchPriority="high"
                    className="absolute inset-0 size-full origin-[78%_84%] object-cover object-[72%_center] will-change-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-krem/95 via-krem/70 to-krem/20 lg:bg-gradient-to-r lg:from-krem lg:via-krem/75 lg:via-35% lg:to-transparent lg:to-60%" />
            </div>

            <div
                ref={(el) => {
                    artikel.current[0] = el;
                }}
                className="relative"
            >
                {hero}
            </div>

            {LANGKAH.map((l, i) => (
                <article
                    key={l.label}
                    id={`langkah-${i + 1}`}
                    ref={(el) => {
                        artikel.current[i + 1] = el;
                    }}
                    className="relative flex min-h-[115svh] items-center py-28"
                >
                    <div className="mx-auto w-full max-w-6xl px-6">
                        <div className="max-w-md">
                            <p className="mb-4 text-xs font-bold tracking-[0.2em] text-navy/70 uppercase">
                                Langkah {i + 1}
                                <span className="mx-2 text-biru">·</span>
                                <span className="text-biru">{l.label}</span>
                            </p>
                            <h2 className="text-4xl leading-[1.02] font-extrabold tracking-tight text-navy sm:text-[3.4rem]">
                                {l.judul[0]}
                                <br />
                                <span className="text-biru">{l.judul[1]}</span>
                            </h2>
                            <p className="mt-4 text-base leading-relaxed text-navy/75 sm:text-lg">
                                {l.kalimat}
                            </p>
                            <div className="mt-6">{l.kartu}</div>
                        </div>
                    </div>
                </article>
            ))}

            {/* Ruang agar panel berikutnya naik menutupi adegan 3D */}
            <div aria-hidden className="h-svh" />

            {/* Bar langkah, tetap di bawah selama perjalanan */}
            <nav
                aria-label="Langkah meminjam"
                className={cn(
                    'fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-krem via-krem/90 to-transparent pt-8 pb-4 transition-opacity duration-300 motion-reduce:transition-none',
                    terlihat ? 'opacity-100' : 'pointer-events-none opacity-0',
                )}
            >
                <div className="mx-auto flex max-w-6xl items-end gap-4 px-6">
                    <ol className="grid flex-1 grid-cols-6 gap-2 sm:gap-4">
                        {LANGKAH.map((l, i) => {
                            const isi = batas(
                                progres * (LANGKAH.length - 1) - i + 1,
                                0,
                                1,
                            );

                            return (
                                <li key={l.label}>
                                    <button
                                        type="button"
                                        tabIndex={terlihat ? 0 : -1}
                                        onClick={() => keLangkah(i)}
                                        aria-current={
                                            i === aktif ? 'step' : undefined
                                        }
                                        className="group block w-full text-left"
                                    >
                                        <span className="block h-0.5 overflow-hidden rounded-full bg-navy/10">
                                            <span
                                                className="block h-full origin-left bg-biru"
                                                style={{
                                                    transform: `scaleX(${aktif < 0 ? 0 : isi})`,
                                                }}
                                            />
                                        </span>
                                        <span
                                            className={cn(
                                                'mt-2 flex items-baseline gap-1.5 text-xs transition-colors',
                                                i === aktif
                                                    ? 'font-bold text-navy'
                                                    : 'text-navy/50 group-hover:text-navy',
                                            )}
                                        >
                                            <span className="tabular-nums">
                                                {String(i + 1).padStart(2, '0')}
                                            </span>
                                            <span className="hidden truncate md:inline">
                                                {l.label}
                                            </span>
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                    <a
                        href={lewatiKe}
                        tabIndex={terlihat ? 0 : -1}
                        className="mb-0.5 flex shrink-0 items-center gap-1 text-xs font-semibold text-navy/60 hover:text-navy"
                    >
                        Lewati <ArrowDown className="size-3.5" />
                    </a>
                </div>
            </nav>
        </section>
    );
}
