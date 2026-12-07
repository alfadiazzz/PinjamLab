import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarCheck,
    ClipboardList,
    ClipboardX,
} from 'lucide-react';
import { StatusPil } from '@/components/status-pil';
import type { SesiRingkas, StatusPeminjaman } from '@/lib/peminjaman';
import {
    jam,
    ringkasSesi,
    STATUS_PEMINJAMAN,
    tanggalLengkap,
    waktu,
} from '@/lib/peminjaman';
import { dashboard } from '@/routes';
import { hariIni as halamanHariIni } from '@/routes/admin';
import { index as pembatalan } from '@/routes/admin/pembatalan';
import { index as pengajuan, show } from '@/routes/admin/pengajuan';

type Peminjaman = {
    id: number;
    tanggal: string;
    keperluan: string;
    status: StatusPeminjaman;
    created_at: string;
    anggota_count: number;
    pengaju: { nim: string; name: string };
    lab: { nama: string };
    sesi: SesiRingkas[];
};

type Props = {
    jumlah: {
        menunggu: number;
        ditinjau: number;
        pembatalan: number;
        hariIni: number;
    };
    perluTindakan: Peminjaman[];
    hariIni: Peminjaman[];
};

const tanggalHariIni = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

function Angka({
    label,
    nilai,
    keterangan,
    ikon: Ikon,
    aksi,
    href,
    merah,
}: {
    label: string;
    nilai: number;
    keterangan: string;
    ikon: typeof ClipboardList;
    aksi: string;
    href: ReturnType<typeof dashboard>;
    merah?: boolean;
}) {
    return (
        <div className="flex flex-col gap-3 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
                    {label}
                </p>
                <span
                    className={`grid size-11 shrink-0 place-items-center rounded-2xl ${merah ? 'bg-status-merah/10 text-status-merah' : 'bg-langit/25 text-biru'}`}
                >
                    <Ikon className="size-5" />
                </span>
            </div>
            <p
                className={`text-5xl font-extrabold tracking-tight ${merah && nilai > 0 ? 'text-status-merah' : 'text-navy'}`}
            >
                {nilai}
            </p>
            <p className="text-sm text-muted-foreground">{keterangan}</p>
            <Link
                href={href}
                className="mt-auto inline-flex items-center gap-1 border-t border-border pt-3 text-sm font-bold whitespace-nowrap text-biru hover:underline"
            >
                {aksi} <ArrowRight className="size-4 shrink-0" />
            </Link>
        </div>
    );
}

export default function BerandaAdmin({
    jumlah,
    perluTindakan,
    hariIni,
}: Props) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Beranda" />
            <div className="space-y-6 p-6 md:p-8">
                <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
                    <p className="text-xs font-bold tracking-widest text-biru uppercase">
                        {tanggalHariIni}
                    </p>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
                        Selamat bertugas,{' '}
                        <span className="text-biru">{auth.user.name}</span>
                    </h1>
                    <p className="mt-1 text-muted-foreground">
                        Tinjau pengajuan, konfirmasi pembatalan, dan tandai
                        peminjaman hari ini.
                    </p>
                </section>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <Angka
                        label="Antrean verifikasi"
                        nilai={jumlah.menunggu}
                        keterangan={`Pengajuan Menunggu · ${jumlah.ditinjau} sedang ditinjau`}
                        ikon={ClipboardList}
                        aksi="Tinjau sekarang"
                        href={pengajuan({ query: { status: 'menunggu' } })}
                    />
                    <Angka
                        label="Pembatalan masuk"
                        nilai={jumlah.pembatalan}
                        keterangan="Menunggu konfirmasi dengan atau tanpa sanksi"
                        ikon={ClipboardX}
                        aksi="Konfirmasi pembatalan"
                        href={pembatalan()}
                        merah
                    />
                    <Angka
                        label="Peminjaman hari ini"
                        nilai={jumlah.hariIni}
                        keterangan="Disetujui untuk hari ini"
                        ikon={CalendarCheck}
                        aksi="Buka Hari Ini"
                        href={halamanHariIni()}
                    />
                </section>

                <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
                    <section className="space-y-3">
                        <div className="flex items-end justify-between">
                            <div>
                                <h2 className="text-xl font-extrabold">
                                    Perlu Tindakan
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Pengajuan terlama lebih dulu.
                                </p>
                            </div>
                            <Link
                                href={pengajuan()}
                                className="shrink-0 text-sm font-bold whitespace-nowrap text-biru hover:underline"
                            >
                                Semua pengajuan →
                            </Link>
                        </div>
                        {perluTindakan.length === 0 && (
                            <p className="rounded-3xl bg-white p-8 text-center text-sm text-muted-foreground shadow-sm">
                                Semua pengajuan sudah diproses.
                            </p>
                        )}
                        {perluTindakan.map((p) => (
                            <Link
                                key={p.id}
                                href={show(p.id)}
                                className="block space-y-2 rounded-3xl bg-white p-5 shadow-sm transition-colors hover:bg-white/70 hover:ring-2 hover:ring-langit/50"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <StatusPil
                                        warna={
                                            STATUS_PEMINJAMAN[p.status].warna
                                        }
                                    >
                                        {STATUS_PEMINJAMAN[p.status].label}
                                    </StatusPil>
                                    <span className="text-xs text-muted-foreground">
                                        #{p.id} · masuk {waktu(p.created_at)}
                                    </span>
                                </div>
                                <h3 className="font-extrabold">
                                    {p.lab.nama} · {tanggalLengkap(p.tanggal)}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {ringkasSesi(p.sesi)} · {p.pengaju.name} (
                                    {p.pengaju.nim}) · {p.anggota_count} orang ·{' '}
                                    {p.keperluan}
                                </p>
                            </Link>
                        ))}
                    </section>

                    <section className="h-fit space-y-3 rounded-3xl bg-white p-5 shadow-sm">
                        <h2 className="text-xl font-extrabold">
                            Jadwal Hari Ini
                        </h2>
                        {hariIni.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                Tidak ada peminjaman yang disetujui untuk hari
                                ini.
                            </p>
                        )}
                        <ul className="divide-y divide-border">
                            {hariIni.map((p) => (
                                <li key={p.id} className="flex gap-3 py-3">
                                    <span className="w-14 shrink-0 font-extrabold text-biru">
                                        {jam(p.sesi[0].jam_mulai)}
                                    </span>
                                    <span className="text-sm">
                                        <span className="block font-semibold">
                                            {p.lab.nama}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {p.pengaju.name} · {p.anggota_count}{' '}
                                            orang · s.d.{' '}
                                            {jam(p.sesi.at(-1)!.jam_selesai)}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </>
    );
}

BerandaAdmin.layout = {
    breadcrumbs: [{ title: 'Beranda', href: dashboard() }],
};
