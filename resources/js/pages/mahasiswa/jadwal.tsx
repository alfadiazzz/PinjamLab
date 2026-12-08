import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Info,
    ArrowRight,
    Lock,
    ShieldCheck,
} from 'lucide-react';
import { BannerBlokir, type InfoBlokir } from '@/components/banner-blokir';
import { StatusPil } from '@/components/status-pil';
import { dariInputTanggal, keInputTanggal } from '@/lib/hari-kerja';
import { cn } from '@/lib/utils';
import { jadwal as rute } from '@/routes';
import { create as buatPengajuan } from '@/routes/pengajuan';

type StatusSesi = 'kosong' | 'diajukan' | 'dipinjam' | 'terpakai' | 'ditutup';
type Lab = { id: number; nama: string; kapasitas: number };
type Sesi = {
    id: number;
    nama: string;
    jam_mulai: string;
    jam_selesai: string;
};

type Props = {
    lab: Lab[];
    labDipilih: (Lab & { hari_operasional: number[] }) | null;
    senin: string;
    jadwal: Record<string, Record<number, StatusSesi>>;
    sesi: Sesi[];
    palingCepat: string;
    palingJauh: string;
    maksSesi: number;
    blokir: InfoBlokir | null;
};

const STATUS: Record<
    StatusSesi,
    { label: string; warna: 'hijau' | 'kuning' | 'oranye' | 'abu'; sel: string }
> = {
    kosong: { label: 'Kosong', warna: 'hijau', sel: 'bg-status-hijau/10' },
    diajukan: {
        label: 'Diajukan',
        warna: 'kuning',
        sel: 'bg-status-kuning/12',
    },
    dipinjam: {
        label: 'Dipinjam',
        warna: 'oranye',
        sel: 'bg-status-oranye/10',
    },
    terpakai: { label: 'Terpakai', warna: 'abu', sel: 'bg-status-abu/15' },
    ditutup: {
        label: 'Ditutup',
        warna: 'abu',
        sel: 'bg-status-abu/10 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(154,165,177,0.12)_10px,rgba(154,165,177,0.12)_20px)]',
    },
};

const jam = (j: string) => j.slice(0, 5).replace(':', '.');
const hariPendek = (t: string) =>
    dariInputTanggal(t).toLocaleDateString('id-ID', {
        weekday: 'short',
    });
const angkaTanggal = (t: string) =>
    dariInputTanggal(t).toLocaleDateString('id-ID', {
        day: 'numeric',
    });
const tanggalPendek = (t: string) =>
    dariInputTanggal(t).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
    });
const tanggalPanjang = (t: string) =>
    dariInputTanggal(t).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
const geserMinggu = (senin: string, minggu: number) => {
    const d = dariInputTanggal(senin);
    d.setDate(d.getDate() + minggu * 7);

    return keInputTanggal(d);
};

export default function JadwalPage({
    lab,
    labDipilih,
    senin,
    jadwal,
    sesi,
    palingCepat,
    palingJauh,
    maksSesi,
    blokir,
}: Props) {
    const [pilihan, setPilihan] = useState<{
        lab: number;
        tanggal: string;
        sesi: number[];
    } | null>(null);
    const [hariHp, setHariHp] = useState<string | null>(null);
    // Pilihan dari lab atau minggu lain tidak berlaku lagi.
    const aktif =
        pilihan && pilihan.lab === labDipilih?.id && pilihan.tanggal in jadwal
            ? pilihan
            : null;
    const urutanDipilih = sesi
        .map((s, i) => (aktif?.sesi.includes(s.id) ? i : -1))
        .filter((i) => i >= 0);
    const berurutan =
        urutanDipilih.length > 0 &&
        urutanDipilih.at(-1)! - urutanDipilih[0] === urutanDipilih.length - 1;
    const pesanPilihan = !aktif
        ? null
        : !berurutan
          ? 'Sesi harus berurutan.'
          : urutanDipilih.length > maksSesi
            ? `Maksimal ${maksSesi} sesi.`
            : null;

    const pilih = (tanggal: string, sesiId: number) => {
        if (!labDipilih || blokir) {
            return;
        }

        if (!aktif || aktif.tanggal !== tanggal) {
            setPilihan({ lab: labDipilih.id, tanggal, sesi: [sesiId] });

            return;
        }

        const sesiBaru = aktif.sesi.includes(sesiId)
            ? aktif.sesi.filter((x) => x !== sesiId)
            : [...aktif.sesi, sesiId];
        setPilihan(sesiBaru.length ? { ...aktif, sesi: sesiBaru } : null);
    };

    const hariTampil = Object.keys(jadwal).filter((t) => {
        const iso = dariInputTanggal(t).getDay() || 7;

        return labDipilih?.hari_operasional.includes(iso);
    });
    const hariHpDefault =
        hariTampil.find((t) => t >= palingCepat && t <= palingJauh) ??
        hariTampil[0] ??
        null;
    const hariHpAktif =
        hariHp && hariTampil.includes(hariHp) ? hariHp : hariHpDefault;
    const ke = (minggu: string) =>
        rute({ query: { lab: labDipilih?.id, minggu } });

    // Satu sumber aturan pemilihan sesi untuk tampilan HP dan desktop.
    const keadaanSesi = (tanggal: string, sesiId: number) => {
        const status = jadwal[tanggal][sesiId];
        const diLuarRentang = tanggal < palingCepat || tanggal > palingJauh;
        const terkunci = diLuarRentang || Boolean(blokir);
        const bisaDipilih = status === 'kosong' && !terkunci;
        const dipilih =
            aktif?.tanggal === tanggal && aktif.sesi.includes(sesiId);
        const tampilGembok = terkunci && status === 'kosong';
        const labelGembok = blokir
            ? 'Akun sedang diblokir'
            : 'Di luar rentang pengajuan';

        return {
            status,
            bisaDipilih,
            dipilih,
            tampilGembok,
            labelGembok,
        };
    };

    const labelSesi = (tanggal: string, itemSesi: Sesi) => {
        const { status, dipilih, tampilGembok, labelGembok } = keadaanSesi(
            tanggal,
            itemSesi.id,
        );

        return `${itemSesi.nama} ${jam(itemSesi.jam_mulai)}–${jam(itemSesi.jam_selesai)} WIB, ${tanggalPanjang(tanggal)}, ${STATUS[status].label}${tampilGembok ? `, ${labelGembok}` : ''}${dipilih ? ', dipilih' : ''}`;
    };

    return (
        <>
            <Head title="Jadwal Lab" />

            <header className="flex flex-col gap-2 pb-6">
                <p className="text-[11px] font-bold tracking-[0.14em] text-biru-muda uppercase">
                    Jadwal Lab
                </p>
                <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight">
                    Cek Sesi Kosong,
                    <br />
                    <span className="text-biru">Sebelum Mengajukan.</span>
                </h1>
                <p className="max-w-2xl text-navy/70">
                    Lihat status setiap sesi dalam seminggu. Nama peminjam lain
                    tidak pernah ditampilkan.
                </p>
            </header>

            {blokir && <BannerBlokir blokir={blokir} className="mb-6" />}

            {!labDipilih ? (
                <p className="rounded-3xl bg-white p-8 text-center text-navy/70 shadow-card">
                    Belum ada lab yang dibuka untuk peminjaman.
                </p>
            ) : (
                <>
                    <div className="flex flex-col justify-between gap-4 py-2 lg:flex-row lg:items-center">
                        <nav
                            aria-label="Pilih lab"
                            className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-soft"
                        >
                            {lab.map((l) => (
                                <Link
                                    key={l.id}
                                    href={rute({
                                        query: { lab: l.id, minggu: senin },
                                    })}
                                    preserveScroll
                                    aria-current={
                                        l.id === labDipilih.id
                                            ? 'page'
                                            : undefined
                                    }
                                    className={cn(
                                        'rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors',
                                        l.id === labDipilih.id
                                            ? 'bg-biru text-white shadow-sm'
                                            : 'text-navy/70 hover:bg-krem',
                                    )}
                                >
                                    {l.nama}
                                </Link>
                            ))}
                        </nav>

                        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start lg:self-auto">
                            <div className="flex items-center rounded-full bg-white p-1 shadow-soft">
                                <Link
                                    href={ke(geserMinggu(senin, -1))}
                                    preserveScroll
                                    aria-label="Minggu sebelumnya"
                                    className="flex size-9 items-center justify-center rounded-full hover:bg-krem"
                                >
                                    <ChevronLeft className="size-5" />
                                </Link>
                                <span className="px-2.5 text-sm font-semibold whitespace-nowrap select-none sm:px-3">
                                    {tanggalPendek(senin)} –{' '}
                                    {tanggalPendek(hariTampil.at(-1) ?? senin)}
                                </span>
                                <Link
                                    href={ke(geserMinggu(senin, 1))}
                                    preserveScroll
                                    aria-label="Minggu berikutnya"
                                    className="flex size-9 items-center justify-center rounded-full hover:bg-krem"
                                >
                                    <ChevronRight className="size-5" />
                                </Link>
                            </div>
                            <Link
                                href={rute({ query: { lab: labDipilih.id } })}
                                preserveScroll
                                className="rounded-full bg-white px-4 py-2 text-sm font-semibold whitespace-nowrap text-biru shadow-soft hover:bg-langit/30"
                            >
                                Minggu Ini
                            </Link>
                        </div>
                    </div>

                    <div className="my-4 flex items-start gap-3 rounded-3xl bg-white p-4 shadow-soft">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-langit/30 text-biru">
                            <Info className="size-4" />
                        </span>
                        <p className="text-sm leading-relaxed">
                            Jika mengajukan hari ini, tanggal pemakaian bisa
                            dipilih mulai{' '}
                            <strong>{tanggalPanjang(palingCepat)}</strong>{' '}
                            sampai <strong>{tanggalPanjang(palingJauh)}</strong>
                            . Sesi di luar rentang itu ditandai gembok.
                        </p>
                    </div>

                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        {(Object.keys(STATUS) as StatusSesi[]).map((s) => (
                            <StatusPil key={s} warna={STATUS[s].warna}>
                                {STATUS[s].label}
                            </StatusPil>
                        ))}
                    </div>

                    {/* Tata letak khusus HP: pilih hari lalu daftar sesi vertikal */}
                    {hariHpAktif && (
                        <div className="space-y-4 md:hidden">
                            <div
                                role="group"
                                aria-label="Pilih hari"
                                className="flex gap-2 overflow-x-auto pb-1"
                            >
                                {hariTampil.map((t) => {
                                    const terpilih = t === hariHpAktif;
                                    const diRentang =
                                        t >= palingCepat && t <= palingJauh;
                                    const adaKosong = sesi.some(
                                        (s) => keadaanSesi(t, s.id).bisaDipilih,
                                    );
                                    const adaPilihan = aktif?.tanggal === t;

                                    return (
                                        <button
                                            key={t}
                                            type="button"
                                            aria-pressed={terpilih}
                                            aria-label={tanggalPanjang(t)}
                                            onClick={() => setHariHp(t)}
                                            className={cn(
                                                'flex min-w-16 flex-1 flex-col items-center gap-0.5 rounded-2xl px-3 py-2.5 text-center transition',
                                                terpilih
                                                    ? 'bg-biru text-white shadow-sm'
                                                    : 'bg-white text-navy shadow-soft hover:bg-langit/20',
                                                !diRentang &&
                                                    !terpilih &&
                                                    'opacity-65',
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'text-[11px] font-bold uppercase',
                                                    terpilih
                                                        ? 'text-white/80'
                                                        : 'text-navy/50',
                                                )}
                                            >
                                                {hariPendek(t)}
                                            </span>
                                            <span className="text-lg leading-tight font-extrabold">
                                                {angkaTanggal(t)}
                                            </span>
                                            <span
                                                aria-hidden
                                                className={cn(
                                                    'mt-0.5 size-1.5 rounded-full',
                                                    adaPilihan
                                                        ? terpilih
                                                            ? 'bg-white'
                                                            : 'bg-biru'
                                                        : adaKosong
                                                          ? terpilih
                                                              ? 'bg-langit'
                                                              : 'bg-status-hijau'
                                                          : 'bg-transparent',
                                                )}
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="space-y-3 rounded-3xl bg-white p-4 shadow-card">
                                <div className="flex items-center justify-between gap-2 border-b border-navy/10 pb-3">
                                    <h2 className="font-extrabold">
                                        {tanggalPanjang(hariHpAktif)}
                                    </h2>
                                    <span className="text-xs font-semibold text-navy/60">
                                        {
                                            sesi.filter(
                                                (s) =>
                                                    keadaanSesi(
                                                        hariHpAktif,
                                                        s.id,
                                                    ).bisaDipilih,
                                            ).length
                                        }{' '}
                                        bisa dipilih
                                    </span>
                                </div>

                                <div className="space-y-2.5">
                                    {sesi.map((s) => {
                                        const {
                                            status,
                                            bisaDipilih,
                                            dipilih,
                                            tampilGembok,
                                            labelGembok,
                                        } = keadaanSesi(hariHpAktif, s.id);

                                        return (
                                            <button
                                                type="button"
                                                key={s.id}
                                                disabled={!bisaDipilih}
                                                aria-pressed={dipilih}
                                                aria-label={labelSesi(
                                                    hariHpAktif,
                                                    s,
                                                )}
                                                onClick={() =>
                                                    pilih(hariHpAktif, s.id)
                                                }
                                                className={cn(
                                                    'flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition',
                                                    STATUS[status].sel,
                                                    bisaDipilih &&
                                                        'cursor-pointer active:scale-[0.99]',
                                                    dipilih &&
                                                        'bg-biru text-white ring-4 ring-biru/20',
                                                    tampilGembok &&
                                                        'opacity-55',
                                                )}
                                            >
                                                <div>
                                                    <p
                                                        className={cn(
                                                            'font-extrabold',
                                                            dipilih
                                                                ? 'text-white'
                                                                : 'text-navy',
                                                        )}
                                                    >
                                                        {s.nama}
                                                    </p>
                                                    <p
                                                        className={cn(
                                                            'text-xs font-medium',
                                                            dipilih
                                                                ? 'text-white/80'
                                                                : 'text-navy/70',
                                                        )}
                                                    >
                                                        {jam(s.jam_mulai)} –{' '}
                                                        {jam(s.jam_selesai)} WIB
                                                    </p>
                                                </div>

                                                <div className="flex flex-col items-end gap-1">
                                                    {!dipilih && (
                                                        <div className="flex items-center gap-1.5">
                                                            {tampilGembok && (
                                                                <Lock
                                                                    className="size-3.5 text-navy/50"
                                                                    aria-label={
                                                                        labelGembok
                                                                    }
                                                                />
                                                            )}
                                                            <StatusPil
                                                                warna={
                                                                    STATUS[
                                                                        status
                                                                    ].warna
                                                                }
                                                            >
                                                                {
                                                                    STATUS[
                                                                        status
                                                                    ].label
                                                                }
                                                            </StatusPil>
                                                        </div>
                                                    )}
                                                    {bisaDipilih && (
                                                        <span
                                                            className={cn(
                                                                'text-xs font-semibold',
                                                                dipilih
                                                                    ? 'rounded-full bg-white/20 px-3 py-1 text-white'
                                                                    : 'text-status-hijau',
                                                            )}
                                                        >
                                                            {dipilih
                                                                ? '✓ Dipilih'
                                                                : 'Pilih sesi →'}
                                                        </span>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tata letak tablet & desktop: matriks mingguan */}
                    <div className="hidden overflow-x-auto rounded-3xl bg-white p-4 shadow-card md:block lg:p-6">
                        <div
                            className="grid min-w-[760px] gap-3"
                            style={{
                                gridTemplateColumns: `140px repeat(${hariTampil.length}, minmax(0, 1fr))`,
                            }}
                        >
                            <div className="flex items-center justify-center rounded-2xl bg-krem p-3 text-[11px] font-bold tracking-[0.12em] text-navy/60 uppercase">
                                Sesi
                            </div>
                            {hariTampil.map((t) => (
                                <div
                                    key={t}
                                    className="flex flex-col items-center rounded-2xl bg-krem p-3"
                                >
                                    <span className="text-xs font-semibold tracking-wider text-navy/60 uppercase">
                                        {dariInputTanggal(t).toLocaleDateString(
                                            'id-ID',
                                            { weekday: 'long' },
                                        )}
                                    </span>
                                    <span className="text-lg font-bold">
                                        {tanggalPendek(t)}
                                    </span>
                                </div>
                            ))}

                            {sesi.map((s) => (
                                <div key={s.id} className="contents">
                                    <div className="flex flex-col justify-center rounded-2xl bg-krem p-3 text-center">
                                        <span className="text-sm font-bold text-biru">
                                            {s.nama}
                                        </span>
                                        <span className="text-xs text-navy/70">
                                            {jam(s.jam_mulai)} –{' '}
                                            {jam(s.jam_selesai)}
                                        </span>
                                    </div>
                                    {hariTampil.map((t) => {
                                        const {
                                            status,
                                            bisaDipilih,
                                            dipilih,
                                            tampilGembok,
                                            labelGembok,
                                        } = keadaanSesi(t, s.id);

                                        return (
                                            <button
                                                type="button"
                                                key={t}
                                                disabled={!bisaDipilih}
                                                aria-pressed={dipilih}
                                                aria-label={labelSesi(t, s)}
                                                onClick={() => pilih(t, s.id)}
                                                className={cn(
                                                    'flex min-h-20 flex-col justify-between rounded-2xl p-3 text-left transition',
                                                    STATUS[status].sel,
                                                    bisaDipilih &&
                                                        'cursor-pointer hover:ring-2 hover:ring-status-hijau/40',
                                                    dipilih &&
                                                        'bg-biru text-white ring-4 ring-biru/20 hover:ring-biru/20',
                                                    tampilGembok &&
                                                        'opacity-55',
                                                )}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <StatusPil
                                                        warna={
                                                            STATUS[status].warna
                                                        }
                                                    >
                                                        {STATUS[status].label}
                                                    </StatusPil>
                                                    {tampilGembok && (
                                                        <Lock
                                                            className="size-3.5 text-navy/50"
                                                            aria-label={
                                                                labelGembok
                                                            }
                                                        />
                                                    )}
                                                </div>
                                                {bisaDipilih && (
                                                    <span
                                                        className={cn(
                                                            'text-xs font-semibold',
                                                            dipilih
                                                                ? 'text-white'
                                                                : 'text-status-hijau',
                                                        )}
                                                    >
                                                        {dipilih
                                                            ? '✓ Dipilih'
                                                            : 'Pilih sesi →'}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div
                        className={cn(
                            'mt-6 flex items-start gap-3 rounded-3xl bg-white p-5 shadow-soft',
                            aktif && 'mb-28 sm:mb-20',
                        )}
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-langit/30 text-biru">
                            <ShieldCheck className="size-5" />
                        </span>
                        <div>
                            <h2 className="font-bold">Privasi Peminjam</h2>
                            <p className="text-sm text-navy/70">
                                {labDipilih.nama} berkapasitas{' '}
                                {labDipilih.kapasitas} orang. Kamu hanya melihat
                                status sesi, bukan siapa yang meminjam.
                            </p>
                        </div>
                    </div>

                    {aktif && (
                        <div className="fixed inset-x-3 bottom-20 z-40 md:bottom-6">
                            <div className="mx-auto flex max-w-[1080px] flex-col gap-3 rounded-3xl bg-white/95 p-3 pl-5 shadow-float backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:rounded-full">
                                <div className="text-sm">
                                    <p className="font-bold">
                                        {aktif.sesi.length} sesi dipilih ·{' '}
                                        {tanggalPanjang(aktif.tanggal)} ·{' '}
                                        {labDipilih.nama}
                                    </p>
                                    <p
                                        role="status"
                                        aria-live="polite"
                                        className={cn(
                                            'text-navy/70',
                                            pesanPilihan &&
                                                'font-semibold text-[#B32D2D]',
                                        )}
                                    >
                                        {pesanPilihan ??
                                            sesi
                                                .filter((s) =>
                                                    aktif.sesi.includes(s.id),
                                                )
                                                .map(
                                                    (s) =>
                                                        `${s.nama} (${jam(s.jam_mulai)}–${jam(s.jam_selesai)})`,
                                                )
                                                .join(', ')}
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                                    <button
                                        type="button"
                                        onClick={() => setPilihan(null)}
                                        className="rounded-full px-4 py-2.5 text-sm font-semibold text-navy/70 hover:bg-krem"
                                    >
                                        Batal
                                    </button>
                                    {pesanPilihan ? (
                                        <span className="inline-flex items-center gap-2 rounded-full bg-biru/40 px-6 py-2.5 text-sm font-bold text-white">
                                            Lanjut Ajukan{' '}
                                            <ArrowRight className="size-4" />
                                        </span>
                                    ) : (
                                        <Link
                                            href={buatPengajuan({
                                                query: {
                                                    lab: labDipilih.id,
                                                    tanggal: aktif.tanggal,
                                                    sesi: aktif.sesi,
                                                },
                                            })}
                                            className="inline-flex items-center gap-2 rounded-full bg-biru px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-biru/90"
                                        >
                                            Lanjut Ajukan{' '}
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </>
    );
}
