import { Head, Link, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import type { SesiRingkas } from '@/lib/peminjaman';
import { ringkasSesi, tanggalLengkap, waktu } from '@/lib/peminjaman';
import { index, konfirmasi } from '@/routes/admin/pembatalan';
import { show } from '@/routes/admin/pengajuan';

type Pembatalan = {
    id: number;
    tanggal: string;
    alasan_batal: string | null;
    pembatalan_diajukan_pada: string | null;
    pengaju: { id: number; nim: string; name: string };
    lab: { nama: string };
    sesi: SesiRingkas[];
    anggota: { id: number; nim: string; name: string }[];
};

export default function HalamanPembatalan({
    pembatalan,
    blokirHari,
}: {
    pembatalan: Pembatalan[];
    blokirHari: number;
}) {
    const kirim = (p: Pembatalan, sanksi: boolean) => {
        const pesan = sanksi
            ? `Konfirmasi pembatalan #${p.id}? ${p.anggota.length} orang akan diblokir ${blokirHari} hari.`
            : `Konfirmasi pembatalan #${p.id} TANPA sanksi (alasan darurat)?`;

        if (confirm(pesan)) {
            router.post(
                konfirmasi.url(p.id),
                { sanksi: sanksi ? 1 : 0 },
                { preserveScroll: true },
            );
        }
    };

    return (
        <>
            <Head title="Pembatalan" />
            <div className="space-y-6 p-4 lg:p-8">
                <Heading
                    title="Pembatalan Peminjaman"
                    description={`Pembatalan atas peminjaman yang sudah disetujui. Konfirmasi dengan sanksi memblokir pengaju dan semua anggota ${blokirHari} hari.`}
                />

                {pembatalan.length === 0 && (
                    <p className="rounded-3xl bg-white p-8 text-center text-sm text-muted-foreground shadow-sm">
                        Tidak ada pembatalan yang menunggu konfirmasi.
                    </p>
                )}

                <div className="grid gap-4 lg:grid-cols-2">
                    {pembatalan.map((p) => (
                        <article
                            key={p.id}
                            className="space-y-3 rounded-3xl bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <Link
                                        href={show(p.id)}
                                        className="text-xs font-semibold text-biru hover:underline"
                                    >
                                        #{p.id}
                                    </Link>
                                    <h2 className="font-extrabold">
                                        {p.lab.nama}
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        {tanggalLengkap(p.tanggal)} ·{' '}
                                        {ringkasSesi(p.sesi)}
                                    </p>
                                </div>
                                <span className="text-right text-xs text-muted-foreground">
                                    diajukan
                                    <br />
                                    {waktu(p.pembatalan_diajukan_pada)}
                                </span>
                            </div>
                            <p className="rounded-2xl bg-status-kuning/10 p-3 text-sm">
                                <strong>Alasan:</strong> {p.alasan_batal}
                            </p>
                            <div>
                                <p className="mb-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                    Penanggung jawab ({p.anggota.length})
                                </p>
                                <ul className="flex flex-wrap gap-1.5 text-xs">
                                    {p.anggota.map((a) => (
                                        <li
                                            key={a.id}
                                            className="rounded-full bg-krem px-2.5 py-1"
                                        >
                                            {a.name} · {a.nim}
                                            {a.id === p.pengaju.id &&
                                                ' (pengaju)'}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex flex-wrap justify-end gap-2 pt-1">
                                <Button
                                    variant="outline"
                                    onClick={() => kirim(p, false)}
                                >
                                    Bebaskan Sanksi
                                </Button>
                                <Button
                                    className="bg-status-merah hover:bg-status-merah/90"
                                    onClick={() => kirim(p, true)}
                                >
                                    Konfirmasi + Blokir {blokirHari} Hari
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </>
    );
}

HalamanPembatalan.layout = {
    breadcrumbs: [{ title: 'Pembatalan', href: index() }],
};
