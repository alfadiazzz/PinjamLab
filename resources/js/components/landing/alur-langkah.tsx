import { Bell, Check, KeyRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Aturan } from '@/hooks/use-aturan';
import { cn } from '@/lib/utils';

type Langkah = {
    label: string;
    tema: string;
    judul: [string, string];
    kalimat: string;
    poin: string;
    kartu: ReactNode;
};

function KartuUi({ children }: { children: ReactNode }) {
    return (
        <div className="relative z-10 mx-auto max-w-md rounded-2xl border border-navy/5 bg-white p-5 shadow-card">
            {children}
        </div>
    );
}

function BarisSesi({
    nama,
    jam,
    ket,
    kosong,
}: {
    nama: string;
    jam: string;
    ket: string;
    kosong?: boolean;
}) {
    return (
        <div
            className={cn(
                'flex items-center justify-between rounded-xl border p-2.5',
                kosong
                    ? 'border-langit/60 bg-langit/20'
                    : 'border-navy/5 bg-navy/[0.03]',
            )}
        >
            <div className="flex items-center gap-2">
                <span
                    className={cn(
                        'font-bold',
                        kosong ? 'text-biru' : 'text-navy',
                    )}
                >
                    {nama}
                </span>
                <span
                    className={
                        kosong ? 'font-medium text-navy' : 'text-navy/55'
                    }
                >
                    {jam}
                </span>
            </div>
            {kosong ? (
                <span className="rounded-full bg-status-hijau px-3 py-1 text-[10px] font-extrabold tracking-wider text-white uppercase">
                    Kosong
                </span>
            ) : (
                <span className="rounded-full bg-status-abu/25 px-2.5 py-1 text-[10px] font-semibold text-navy/70">
                    {ket}
                </span>
            )}
        </div>
    );
}

const LANGKAH: Langkah[] = [
    {
        label: 'Cek Jadwal',
        tema: 'Cek Jadwal',
        judul: ['Cek Jadwal,', 'Dari Mana Saja.'],
        kalimat:
            'Lihat status setiap sesi di semua lab komputer FILKOM secara terbuka, tanpa perlu datang ke lab atau bertanya ke laboran.',
        poin: 'Mahasiswa lain hanya melihat status, bukan nama peminjam',
        kartu: (
            <KartuUi>
                <div className="mb-4 flex items-center justify-between border-b border-navy/5 pb-3">
                    <div className="flex items-center gap-2.5">
                        <span className="size-3 rounded-full bg-biru" />
                        <span className="text-xs font-bold tracking-wide text-navy uppercase">
                            Lab Komputer 1
                        </span>
                    </div>
                    <span className="text-[11px] font-semibold text-biru-muda">
                        Rabu, 9 Des 2026
                    </span>
                </div>
                <div className="space-y-2.5 text-xs">
                    <BarisSesi
                        nama="Sesi 1"
                        jam="07.00 - 09.30"
                        ket="Terpakai"
                    />
                    <BarisSesi
                        nama="Sesi 2"
                        jam="09.30 - 12.00"
                        ket="Diajukan"
                    />
                    <BarisSesi
                        nama="Sesi 3"
                        jam="12.30 - 15.00"
                        ket=""
                        kosong
                    />
                    <BarisSesi
                        nama="Sesi 4"
                        jam="15.00 - 17.30"
                        ket=""
                        kosong
                    />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-navy/5 pt-3">
                    <span className="text-[11px] text-biru-muda">
                        Pilih 1–
                        <Aturan nama="sesiBerurutan" /> sesi berurutan
                    </span>
                    <span className="text-xs font-bold text-biru">
                        Pilih Sesi Ini →
                    </span>
                </div>
            </KartuUi>
        ),
    },
    {
        label: 'Ajukan',
        tema: 'Form Pengajuan',
        judul: ['Ajukan Online,', 'Lengkap Surat BEM.'],
        kalimat:
            'Tulis keperluan, pilih anggota dari NIM yang terdaftar, lalu unggah surat bertanda tangan BEM. Begitu terkirim, sesimu langsung terkunci.',
        poin: 'Siapa cepat dia dapat, tidak bisa diserobot',
        kartu: (
            <KartuUi>
                <div className="mb-4 flex items-center justify-between border-b border-navy/5 pb-3">
                    <div className="text-xs font-bold tracking-wide text-navy uppercase">
                        Checklist Berkas Pengajuan
                    </div>
                    <span className="rounded-md bg-status-hijau/15 px-2 py-0.5 text-[10px] font-bold text-status-hijau">
                        3 dari 3 Siap
                    </span>
                </div>
                <div className="space-y-3">
                    {(
                        [
                            ['Keperluan Kegiatan', 'Latihan lomba pemrograman'],
                            ['Daftar Anggota', '4 mahasiswa, termasuk kamu'],
                            [
                                'surat-bem.pdf',
                                <>
                                    PDF · 1,2 MB (maks.{' '}
                                    <Aturan nama="suratMb" /> MB)
                                </>,
                            ],
                        ] as const
                    ).map(([judul, isi]) => (
                        <div
                            key={judul}
                            className="flex items-start gap-3 rounded-xl border border-langit/30 bg-krem/40 p-3"
                        >
                            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-status-hijau text-white">
                                <Check className="size-3" strokeWidth={3} />
                            </span>
                            <div className="text-xs">
                                <div className="font-bold text-navy">
                                    {judul}
                                </div>
                                <div className="text-[11px] text-navy/60">
                                    {isi}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-4 w-full rounded-xl bg-biru py-2.5 text-center text-sm font-bold text-white">
                    Kirim Pengajuan
                </div>
            </KartuUi>
        ),
    },
    {
        label: 'Ditinjau',
        tema: 'Review Admin',
        judul: ['Ditinjau Admin,', 'Tanpa Bolak-balik.'],
        kalimat:
            'Admin lab memeriksa jadwal, daftar anggota, dan surat BEM langsung dari web. Kamu tidak perlu mengantar berkas ke mana pun.',
        poin: 'Status berubah otomatis di akunmu',
        kartu: (
            <KartuUi>
                <div className="flex items-center justify-between border-b border-navy/5 pb-3">
                    <div>
                        <span className="text-xs font-bold text-navy">
                            Status Pengajuan
                        </span>
                        <p className="text-[10px] text-biru-muda">
                            Lab Komputer 1 · Rabu, 9 Des 2026
                        </p>
                    </div>
                    <span className="rounded-full bg-langit/35 px-3 py-1 text-[10px] font-bold text-navy">
                        Ditinjau
                    </span>
                </div>
                <div className="mt-4 space-y-4">
                    <div className="flex items-start gap-3">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-biru text-white">
                            <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        <div>
                            <div className="text-xs font-bold text-navy">
                                Menunggu
                            </div>
                            <p className="text-[11px] text-navy/55">
                                Pengajuan terkirim, sesi terkunci untukmu
                            </p>
                        </div>
                    </div>
                    <div className="-my-2 ml-3 h-4 w-0.5 bg-biru" />
                    <div className="flex items-start gap-3">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-langit ring-4 ring-langit/30">
                            <span className="size-2 rounded-full bg-navy" />
                        </span>
                        <div>
                            <div className="text-xs font-bold text-navy">
                                Ditinjau admin lab
                            </div>
                            <p className="text-[11px] font-medium text-biru">
                                Sedang memeriksa jadwal dan surat BEM…
                            </p>
                        </div>
                    </div>
                    <div className="-my-2 ml-3 h-4 w-0.5 bg-navy/10" />
                    <div className="flex items-start gap-3 opacity-50">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy/10 text-xs font-bold text-navy/60">
                            3
                        </span>
                        <div>
                            <div className="text-xs font-bold text-navy">
                                Disetujui / Ditolak
                            </div>
                            <p className="text-[11px] text-navy/50">
                                Penolakan selalu disertai alasan
                            </p>
                        </div>
                    </div>
                </div>
            </KartuUi>
        ),
    },
    {
        label: 'Disetujui',
        tema: 'Notifikasi',
        judul: ['Disetujui,', 'Langsung Tahu.'],
        kalimat:
            'Begitu admin menyetujui, notifikasi muncul di lonceng PinjamLab. Tidak perlu menunggu kabar dari mulut ke mulut.',
        poin: 'Semua perubahan status tercatat di riwayatmu',
        kartu: (
            <KartuUi>
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="grid size-9 place-items-center rounded-2xl bg-status-hijau text-white">
                            <Check className="size-5" strokeWidth={2.5} />
                        </span>
                        <div>
                            <span className="block text-xs font-bold text-navy">
                                Peminjaman Disetujui!
                            </span>
                            <span className="text-[10px] text-biru-muda">
                                Notifikasi di dalam PinjamLab
                            </span>
                        </div>
                    </div>
                    <div className="space-y-1.5 rounded-xl border border-langit/40 bg-krem/70 p-3.5 text-xs">
                        <div className="flex justify-between">
                            <span className="text-navy/55">Ruangan:</span>
                            <span className="font-bold text-navy">
                                Lab Komputer 1
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-navy/55">Waktu:</span>
                            <span className="font-bold text-biru">
                                Rabu, 9 Des · 12.30 - 17.30
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-navy/55">Anggota:</span>
                            <span className="font-bold text-navy">
                                4 mahasiswa
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-navy text-white">
                            <Bell className="size-4" />
                        </span>
                        <span className="text-[11px] text-navy/60">
                            Datang ke loket lab pada hari-H dan bawa KTM
                        </span>
                    </div>
                </div>
            </KartuUi>
        ),
    },
    {
        label: 'Hari-H',
        tema: 'Di Loket Lab',
        judul: ['Tukar KTM,', 'Ambil Kartu Akses.'],
        kalimat:
            'Datang ke loket lab dan serahkan KTM. Admin mencocokkan namamu di daftar peminjaman hari ini, lalu memberikan kartu akses ruangan.',
        poin: 'Cukup sebut namamu, tanpa formulir kertas',
        kartu: (
            <KartuUi>
                <div className="flex items-center justify-between border-b border-navy/5 pb-3">
                    <span className="text-xs font-bold text-navy">
                        Peminjaman Hari Ini
                    </span>
                    <span className="rounded-full bg-langit/30 px-2.5 py-0.5 text-[10px] font-bold text-biru">
                        Loket Lab
                    </span>
                </div>
                <div className="mt-4 flex items-center gap-4 rounded-xl border border-langit/30 bg-krem/40 p-3">
                    <span className="grid h-14 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-biru to-navy text-white shadow-sm">
                        <KeyRound className="size-5" />
                    </span>
                    <div className="text-xs">
                        <div className="font-bold text-navy">
                            Kartu Akses Lab Komputer 1
                        </div>
                        <div className="mt-0.5 text-[11px] text-navy/55">
                            Sesi 3–4 · 4 anggota cocok
                        </div>
                        <div className="mt-1 text-[10px] font-semibold text-status-hijau">
                            ● KTM diterima admin
                        </div>
                    </div>
                </div>
                <div className="mt-4 pt-2">
                    <div className="mb-1 flex justify-between text-[11px] font-bold text-navy">
                        <span>Sesi berjalan</span>
                        <span className="text-biru">12.30 - 17.30</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-navy/5">
                        <div className="h-full w-[45%] rounded-full bg-status-oranye" />
                    </div>
                </div>
            </KartuUi>
        ),
    },
    {
        label: 'Selesai',
        tema: 'Selesai',
        judul: ['Kembalikan Kartu,', 'Selesai.'],
        kalimat:
            'Setelah kegiatan, kembalikan kartu akses ke loket dan ambil lagi KTM-mu. Admin menandai peminjamanmu Selesai.',
        poin: 'Riwayat peminjaman tersimpan di akunmu',
        kartu: (
            <KartuUi>
                <div className="space-y-4">
                    <div className="py-2 text-center">
                        <span className="mx-auto mb-2 grid size-12 place-items-center rounded-full bg-navy text-white">
                            <Check className="size-6" strokeWidth={2.5} />
                        </span>
                        <h3 className="text-sm font-extrabold text-navy">
                            Peminjaman Selesai
                        </h3>
                        <p className="text-xs text-navy/55">
                            Kartu akses kembali &amp; KTM sudah diambil
                        </p>
                    </div>
                    <div className="rounded-xl border border-langit/40 bg-krem/70 p-4 text-center">
                        <span className="text-[11px] font-bold tracking-wide text-navy uppercase">
                            Lab Komputer 1 · Rabu, 9 Des 2026
                        </span>
                        <p className="mt-1 text-xs font-medium text-navy/70">
                            Sesi 3–4 · 12.30 - 17.30
                        </p>
                    </div>
                    <div className="text-center">
                        <span className="text-[10px] font-semibold text-biru-muda">
                            Tidak hadir tanpa membatalkan = blokir{' '}
                            <Aturan nama="blokirTidakHadir" /> hari
                        </span>
                    </div>
                </div>
            </KartuUi>
        ),
    },
];

export function AlurLangkah() {
    return (
        <section
            id="cara-meminjam"
            className="mx-auto max-w-6xl scroll-mt-28 space-y-24 px-6 py-14"
        >
            {LANGKAH.map((l, i) => {
                const kartuKiri = i % 2 === 1;

                return (
                    <article
                        key={l.label}
                        id={`langkah-${i + 1}`}
                        className="grid scroll-mt-28 grid-cols-1 items-center gap-10 lg:grid-cols-12"
                    >
                        <div
                            className={cn(
                                'space-y-4 lg:col-span-5',
                                kartuKiri && 'lg:order-2',
                            )}
                        >
                            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest text-biru uppercase">
                                <span className="rounded-md bg-langit/30 px-2.5 py-1">
                                    Langkah {i + 1}
                                </span>
                                <span>·</span>
                                <span>{l.tema}</span>
                            </div>
                            <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-navy sm:text-4xl">
                                {l.judul[0]}
                                <br />
                                <span className="text-biru">{l.judul[1]}</span>
                            </h2>
                            <p className="text-base leading-relaxed text-navy/75">
                                {l.kalimat}
                            </p>
                            <div className="flex items-center gap-3 pt-2 text-xs font-bold text-navy/80">
                                <span className="grid size-6 place-items-center rounded-full bg-langit/40 text-biru">
                                    <Check
                                        className="size-3.5"
                                        strokeWidth={3}
                                    />
                                </span>
                                {l.poin}
                            </div>
                        </div>
                        <div
                            className={cn(
                                'relative lg:col-span-7',
                                kartuKiri && 'lg:order-1',
                            )}
                        >
                            <div className="relative overflow-hidden rounded-3xl border border-langit/40 bg-white/80 p-6 shadow-soft sm:p-8">
                                {/* Adegan 3D ruangan langkah ini, samar di belakang kartu */}
                                <img
                                    src={`/images/landing/filkom-langkah-${i + 1}.jpg`}
                                    alt=""
                                    loading="lazy"
                                    className="pointer-events-none absolute inset-0 size-full object-cover opacity-30"
                                />
                                <div className="pointer-events-none absolute -right-12 -bottom-12 size-64 rounded-full bg-langit/20 blur-2xl" />
                                {l.kartu}
                            </div>
                        </div>
                    </article>
                );
            })}
        </section>
    );
}

/** Pil langkah melayang di bawah layar, menandai langkah yang sedang dibaca. */
export function StepperBawah() {
    const [aktif, setAktif] = useState(0);

    useEffect(() => {
        const perbarui = () => {
            const posisi = window.scrollY + 300;
            LANGKAH.forEach((_, i) => {
                const el = document.getElementById(`langkah-${i + 1}`);

                if (
                    el &&
                    posisi >= el.offsetTop &&
                    posisi < el.offsetTop + el.offsetHeight
                ) {
                    setAktif(i);
                }
            });
        };

        perbarui();
        window.addEventListener('scroll', perbarui, { passive: true });

        return () => window.removeEventListener('scroll', perbarui);
    }, []);

    return (
        <nav
            aria-label="Alur peminjaman"
            className="fixed bottom-5 left-1/2 z-50 flex max-w-[96vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-langit/50 bg-white/95 px-3 py-2 shadow-float backdrop-blur-md sm:gap-2 sm:px-6 sm:py-2.5"
        >
            {LANGKAH.map((l, i) => (
                <a
                    key={l.label}
                    href={`#langkah-${i + 1}`}
                    aria-current={i === aktif ? 'step' : undefined}
                    className={cn(
                        'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition',
                        i === aktif
                            ? 'bg-biru font-bold text-white shadow-sm'
                            : 'font-semibold text-navy/70 hover:bg-krem hover:text-biru',
                    )}
                >
                    <span
                        className={cn(
                            'grid size-4 place-items-center rounded-full text-[10px]',
                            i === aktif
                                ? 'bg-white text-biru'
                                : 'bg-langit/40 text-navy',
                        )}
                    >
                        {i + 1}
                    </span>
                    <span className={cn(i !== aktif && 'hidden sm:inline')}>
                        {l.label}
                    </span>
                </a>
            ))}
        </nav>
    );
}
