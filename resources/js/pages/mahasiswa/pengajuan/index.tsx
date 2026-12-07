import { Head, Link } from '@inertiajs/react';
import { CalendarDays, ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { StatusPil } from '@/components/status-pil';
import type { SesiRingkas, StatusPeminjaman } from '@/lib/peminjaman';
import {
    ringkasSesi,
    STATUS_PEMINJAMAN,
    tanggalLengkap,
} from '@/lib/peminjaman';
import { cn } from '@/lib/utils';
import { jadwal } from '@/routes';
import { show } from '@/routes/pengajuan';

type Item = {
    id: number;
    pengaju_id: number;
    tanggal: string;
    status: StatusPeminjaman;
    lab: { nama: string };
    sesi: SesiRingkas[];
};

const KELOMPOK: Record<
    string,
    { label: string; status: StatusPeminjaman[] | null }
> = {
    semua: { label: 'Semua', status: null },
    aktif: {
        label: 'Aktif',
        status: ['menunggu', 'ditinjau', 'disetujui', 'pembatalan_diajukan'],
    },
    selesai: { label: 'Selesai', status: ['selesai', 'tidak_hadir'] },
    berhenti: {
        label: 'Dibatalkan / Ditolak',
        status: ['ditolak', 'dibatalkan', 'kedaluwarsa'],
    },
};

export default function PengajuanSaya({ pengajuan }: { pengajuan: Item[] }) {
    const [kelompok, setKelompok] = useState('semua');
    const daftar = pengajuan.filter(
        (p) => KELOMPOK[kelompok].status?.includes(p.status) ?? true,
    );

    return (
        <>
            <Head title="Pengajuan Saya" />

            <header className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
                <div>
                    <p className="text-[11px] font-bold tracking-[0.14em] text-biru-muda uppercase">
                        Pengajuan Saya
                    </p>
                    <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight">
                        Pantau Pengajuan,
                        <br />
                        <span className="text-biru">Dari Mana Saja.</span>
                    </h1>
                </div>
                <Link
                    href={jadwal()}
                    className="inline-flex items-center gap-2 self-start rounded-full bg-biru px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-biru/90 md:self-auto"
                >
                    <Plus className="size-4" /> Ajukan Baru
                </Link>
            </header>

            <div className="mb-5 flex flex-wrap gap-1 rounded-3xl bg-white p-1.5 shadow-soft sm:inline-flex sm:rounded-full sm:p-1">
                {Object.entries(KELOMPOK).map(([kunci, k]) => {
                    const jumlah = pengajuan.filter(
                        (p) => k.status?.includes(p.status) ?? true,
                    ).length;

                    return (
                        <button
                            key={kunci}
                            type="button"
                            onClick={() => setKelompok(kunci)}
                            className={cn(
                                'rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap',
                                kelompok === kunci
                                    ? 'bg-biru text-white'
                                    : 'text-navy/70 hover:bg-krem',
                            )}
                        >
                            {k.label}{' '}
                            <span className="ml-1 rounded-full bg-black/10 px-1.5 text-xs">
                                {jumlah}
                            </span>
                        </button>
                    );
                })}
            </div>

            {daftar.length === 0 ? (
                <div className="rounded-3xl bg-white p-10 text-center shadow-soft">
                    <CalendarDays className="mx-auto mb-3 size-10 text-biru-muda" />
                    <p className="font-bold">Belum ada pengajuan di sini.</p>
                    <p className="text-sm text-navy/60">
                        Pilih sesi kosong di Jadwal Lab untuk mulai mengajukan.
                    </p>
                </div>
            ) : (
                <ul className="grid gap-3 md:grid-cols-2">
                    {daftar.map((p) => (
                        <li key={p.id}>
                            <Link
                                href={show(p.id)}
                                className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-soft transition hover:shadow-card"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-navy/60">
                                            #{p.id} · {p.lab.nama}
                                        </span>
                                        <StatusPil
                                            warna={
                                                STATUS_PEMINJAMAN[p.status]
                                                    .warna
                                            }
                                        >
                                            {STATUS_PEMINJAMAN[p.status].label}
                                        </StatusPil>
                                    </div>
                                    <p className="font-bold">
                                        {tanggalLengkap(p.tanggal)}
                                    </p>
                                    <p className="text-sm text-navy/70">
                                        {ringkasSesi(p.sesi)}
                                    </p>
                                </div>
                                <ChevronRight className="size-5 shrink-0 text-navy/40" />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
