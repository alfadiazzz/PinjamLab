import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Heading from '@/components/heading';
import { StatusPil } from '@/components/status-pil';
import { Tabel, td } from '@/components/tabel';
import type { SesiRingkas, StatusPeminjaman } from '@/lib/peminjaman';
import {
    ringkasSesi,
    STATUS_PEMINJAMAN,
    tanggalLengkap,
} from '@/lib/peminjaman';
import { cn } from '@/lib/utils';
import { index, show } from '@/routes/admin/pengajuan';

type Baris = {
    id: number;
    tanggal: string;
    status: StatusPeminjaman;
    anggota_count: number;
    pengaju: { nim: string; name: string };
    lab: { nama: string };
    sesi: SesiRingkas[];
};

type Props = {
    filter: StatusPeminjaman | null;
    jumlah: Partial<Record<StatusPeminjaman, number>>;
    pengajuan: {
        data: Baris[];
        from: number | null;
        to: number | null;
        total: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
};

const FILTER: (StatusPeminjaman | null)[] = [
    null,
    'menunggu',
    'ditinjau',
    'disetujui',
    'ditolak',
    'kedaluwarsa',
    'dibatalkan',
];

export default function DaftarPengajuan({ filter, jumlah, pengajuan }: Props) {
    const total = Object.values(jumlah).reduce((a, b) => a + (b ?? 0), 0);

    return (
        <>
            <Head title="Pengajuan" />

            <div className="space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow="Pengajuan peminjaman"
                    title="Daftar Pengajuan"
                    description="Klik Tinjau dulu, periksa surat BEM, lalu setujui atau tolak. Pengajuan yang belum diputuskan saat sesinya dimulai otomatis Kedaluwarsa."
                />

                <div className="flex flex-wrap gap-2">
                    {FILTER.map((s) => (
                        <Link
                            key={s ?? 'semua'}
                            href={index({ query: s ? { status: s } : {} })}
                            preserveScroll
                            className={cn(
                                'rounded-full px-4 py-2 text-sm font-semibold shadow-soft',
                                filter === s
                                    ? 'bg-biru text-white'
                                    : 'bg-white text-navy/70 hover:bg-langit/20',
                            )}
                        >
                            {s ? STATUS_PEMINJAMAN[s].label : 'Semua'}
                            <span className="ml-2 rounded-full bg-black/10 px-1.5 text-xs">
                                {s ? (jumlah[s] ?? 0) : total}
                            </span>
                        </Link>
                    ))}
                </div>

                <Tabel
                    kepala={[
                        'Pengaju',
                        'Lab',
                        'Tanggal & sesi',
                        'Anggota',
                        'Status',
                        { teks: '', kanan: true },
                    ]}
                    kosong="Tidak ada pengajuan dengan status ini."
                    jumlah={pengajuan.data.length}
                    kaki={
                        pengajuan.total > 0 && (
                            <div className="flex items-center justify-between text-sm text-navy/70">
                                <span>
                                    Menampilkan {pengajuan.from}–{pengajuan.to}{' '}
                                    dari {pengajuan.total} pengajuan
                                </span>
                                <span className="flex gap-1">
                                    {[
                                        {
                                            url: pengajuan.prev_page_url,
                                            ikon: ChevronLeft,
                                            label: 'Sebelumnya',
                                        },
                                        {
                                            url: pengajuan.next_page_url,
                                            ikon: ChevronRight,
                                            label: 'Berikutnya',
                                        },
                                    ].map(({ url, ikon: Ikon, label }) =>
                                        url ? (
                                            <Link
                                                key={label}
                                                href={url}
                                                aria-label={label}
                                                className="rounded-full bg-white p-1.5 shadow-soft hover:bg-langit/20"
                                            >
                                                <Ikon className="size-4" />
                                            </Link>
                                        ) : (
                                            <span
                                                key={label}
                                                className="rounded-full p-1.5 opacity-30"
                                            >
                                                <Ikon className="size-4" />
                                            </span>
                                        ),
                                    )}
                                </span>
                            </div>
                        )
                    }
                >
                    {pengajuan.data.map((p) => (
                        <tr key={p.id} className="hover:bg-krem/40">
                            <td className={td}>
                                <p className="font-semibold">
                                    {p.pengaju.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {p.pengaju.nim}
                                </p>
                            </td>
                            <td className={td}>{p.lab.nama}</td>
                            <td className={td}>
                                <p className="font-semibold">
                                    {tanggalLengkap(p.tanggal)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {ringkasSesi(p.sesi)}
                                </p>
                            </td>
                            <td className={td}>{p.anggota_count} orang</td>
                            <td className={td}>
                                <StatusPil
                                    warna={STATUS_PEMINJAMAN[p.status].warna}
                                >
                                    {STATUS_PEMINJAMAN[p.status].label}
                                </StatusPil>
                            </td>
                            <td className={cn(td, 'text-right')}>
                                <Link
                                    href={show(p.id)}
                                    className="font-semibold text-biru hover:underline"
                                >
                                    {['menunggu', 'ditinjau'].includes(p.status)
                                        ? 'Proses'
                                        : 'Detail'}
                                </Link>
                            </td>
                        </tr>
                    ))}
                </Tabel>
            </div>
        </>
    );
}

DaftarPengajuan.layout = {
    breadcrumbs: [{ title: 'Pengajuan', href: index() }],
};
