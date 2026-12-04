import { Link, usePage } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import type { SesiRingkas, StatusPeminjaman } from '@/lib/peminjaman';
import {
    ringkasSesi,
    STATUS_PEMINJAMAN,
    tanggalLengkap,
} from '@/lib/peminjaman';
import { show } from '@/routes/admin/pengajuan';

type Bentrok = {
    id: number;
    tanggal: string;
    status: StatusPeminjaman;
    pengaju: { nim: string; name: string };
    lab: { nama: string };
    sesi: SesiRingkas[];
};

/** Peminjaman aktif yang tertimpa jadwal/penutupan/libur yang baru disimpan (flash `bentrok`). */
export function PeringatanBentrok() {
    const bentrok = (usePage().flash as { bentrok?: Bentrok[] }).bentrok;

    if (!bentrok?.length) {
        return null;
    }

    return (
        <div className="space-y-3 rounded-3xl border border-status-oranye/40 bg-status-oranye/10 p-5">
            <p className="flex items-center gap-2 font-bold text-navy">
                <AlertTriangle className="size-5 text-status-oranye" />
                {bentrok.length} peminjaman aktif tertimpa perubahan ini
            </p>
            <p className="text-sm text-navy/70">
                Tersimpan, tetapi peminjaman di bawah masih berjalan. Buka
                masing-masing lalu batalkan tanpa sanksi bila perlu.
            </p>
            <ul className="space-y-1.5 text-sm">
                {bentrok.map((b) => (
                    <li key={b.id}>
                        <Link
                            href={show(b.id)}
                            className="font-semibold text-biru hover:underline"
                        >
                            #{b.id} · {b.lab.nama} · {tanggalLengkap(b.tanggal)}{' '}
                            · {ringkasSesi(b.sesi)}
                        </Link>{' '}
                        <span className="text-navy/60">
                            — {b.pengaju.name} (
                            {STATUS_PEMINJAMAN[b.status].label})
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
