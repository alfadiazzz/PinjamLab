import { Head, Link } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Info,
    Lock,
    ShieldCheck,
} from 'lucide-react';
import { StatusPil } from '@/components/status-pil';
import { dariInputTanggal, keInputTanggal } from '@/lib/hari-kerja';
import { cn } from '@/lib/utils';
import { jadwal as rute } from '@/routes';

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
}: Props) {
    const hariTampil = Object.keys(jadwal).filter((t) => {
        const iso = dariInputTanggal(t).getDay() || 7;

        return labDipilih?.hari_operasional.includes(iso);
    });
    const ke = (minggu: string) =>
        rute({ query: { lab: labDipilih?.id, minggu } });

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

            {!labDipilih ? (
                <p className="rounded-3xl bg-white p-8 text-center text-navy/70 shadow-card">
                    Belum ada lab yang dibuka untuk peminjaman.
                </p>
            ) : (
                <>
                    <div className="flex flex-col justify-between gap-4 py-2 lg:flex-row lg:items-center">
                        <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-soft">
                            {lab.map((l) => (
                                <Link
                                    key={l.id}
                                    href={rute({
                                        query: { lab: l.id, minggu: senin },
                                    })}
                                    preserveScroll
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
                        </div>

                        <div className="flex items-center gap-2 self-start lg:self-auto">
                            <div className="flex items-center rounded-full bg-white p-1 shadow-soft">
                                <Link
                                    href={ke(geserMinggu(senin, -1))}
                                    preserveScroll
                                    aria-label="Minggu sebelumnya"
                                    className="flex size-9 items-center justify-center rounded-full hover:bg-krem"
                                >
                                    <ChevronLeft className="size-5" />
                                </Link>
                                <span className="px-3 text-sm font-semibold select-none">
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
                                className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-biru shadow-soft hover:bg-langit/30"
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

                    <div className="overflow-x-auto rounded-3xl bg-white p-4 shadow-card lg:p-6">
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
                                        const status = jadwal[t][s.id];
                                        const terkunci =
                                            t < palingCepat || t > palingJauh;

                                        return (
                                            <div
                                                key={t}
                                                className={cn(
                                                    'flex min-h-20 flex-col justify-between rounded-2xl p-3',
                                                    STATUS[status].sel,
                                                    terkunci &&
                                                        status === 'kosong' &&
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
                                                    {terkunci &&
                                                        status === 'kosong' && (
                                                            <Lock
                                                                className="size-3.5 text-navy/50"
                                                                aria-label="Di luar rentang pengajuan"
                                                            />
                                                        )}
                                                </div>
                                                {status === 'kosong' &&
                                                    !terkunci && (
                                                        <span className="text-xs font-semibold text-status-hijau">
                                                            Bisa diajukan
                                                        </span>
                                                    )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-6 flex items-start gap-3 rounded-3xl bg-white p-5 shadow-soft">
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
                </>
            )}
        </>
    );
}
