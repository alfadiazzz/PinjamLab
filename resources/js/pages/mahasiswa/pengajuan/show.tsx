import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, Check, FileText, XCircle } from 'lucide-react';
import { useState } from 'react';
import { StatusPil } from '@/components/status-pil';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { SesiRingkas, StatusPeminjaman } from '@/lib/peminjaman';
import {
    jam,
    STATUS_PEMINJAMAN,
    tanggalLengkap,
    waktu,
} from '@/lib/peminjaman';
import { cn } from '@/lib/utils';
import { batal, index, surat } from '@/routes/pengajuan';

type Pengajuan = {
    id: number;
    tanggal: string;
    keperluan: string;
    status: StatusPeminjaman;
    alasan_tolak: string | null;
    created_at: string;
    ditinjau_pada: string | null;
    disetujui_pada: string | null;
    ditolak_pada: string | null;
    dibatalkan_pada: string | null;
    kedaluwarsa_pada: string | null;
    surat_path: string | null;
    pengaju_id: number;
    lab: { nama: string };
    sesi: SesiRingkas[];
    anggota: { id: number; nim: string; name: string }[];
};

/** Tahapan normal; status lain menggantikan langkah terakhir yang dicapai. */
function tahapan(p: Pengajuan) {
    const langkah = [
        { label: 'Menunggu', waktu: waktu(p.created_at) },
        { label: 'Ditinjau', waktu: waktu(p.ditinjau_pada) },
        { label: 'Disetujui', waktu: waktu(p.disetujui_pada) },
        { label: 'Selesai', waktu: null },
    ];
    const berhenti: Partial<Record<StatusPeminjaman, [number, string | null]>> =
        {
            ditolak: [2, p.ditolak_pada],
            dibatalkan: [p.ditinjau_pada ? 2 : 1, p.dibatalkan_pada],
            kedaluwarsa: [p.ditinjau_pada ? 2 : 1, p.kedaluwarsa_pada],
        };
    const capai: Record<string, number> = {
        menunggu: 0,
        ditinjau: 1,
        disetujui: 2,
        pembatalan_diajukan: 2,
        selesai: 3,
        tidak_hadir: 3,
    };
    const henti = berhenti[p.status];

    if (henti) {
        langkah[henti[0]] = {
            label: STATUS_PEMINJAMAN[p.status].label,
            waktu: waktu(henti[1]),
        };

        return {
            langkah: langkah.slice(0, henti[0] + 1),
            sampai: henti[0],
            gagal: true,
        };
    }

    return {
        langkah,
        sampai: capai[p.status],
        gagal: p.status === 'tidak_hadir',
    };
}

export default function DetailPengajuan({
    pengajuan: p,
    sayaPengaju,
}: {
    pengajuan: Pengajuan;
    sayaPengaju: boolean;
}) {
    const [konfirmasi, setKonfirmasi] = useState(false);
    const t = tahapan(p);

    return (
        <>
            <Head title={`Pengajuan #${p.id}`} />

            <Link
                href={index()}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-biru hover:underline"
            >
                <ArrowLeft className="size-4" /> Semua pengajuan
            </Link>

            <div className="space-y-5 rounded-3xl bg-white p-5 shadow-card sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold text-navy/60">
                            #{p.id} · diajukan {waktu(p.created_at)}
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight">
                            {p.lab.nama}
                        </h1>
                    </div>
                    <StatusPil warna={STATUS_PEMINJAMAN[p.status].warna}>
                        {STATUS_PEMINJAMAN[p.status].label}
                    </StatusPil>
                </div>

                <ol className="flex rounded-2xl bg-krem/60 p-4">
                    {t.langkah.map((l, i) => {
                        const lewat = i <= t.sampai;
                        const merah = t.gagal && i === t.sampai;

                        return (
                            <li
                                key={l.label}
                                className="relative flex flex-1 flex-col items-center text-center"
                            >
                                {i > 0 && (
                                    <span
                                        className={cn(
                                            'absolute top-3.5 right-1/2 h-0.5 w-full',
                                            lewat ? 'bg-biru' : 'bg-navy/15',
                                        )}
                                    />
                                )}
                                <span
                                    className={cn(
                                        'relative z-10 flex size-7 items-center justify-center rounded-full text-white',
                                        merah
                                            ? 'bg-status-merah'
                                            : lewat
                                              ? 'bg-biru'
                                              : 'bg-navy/20',
                                    )}
                                >
                                    {merah ? (
                                        <XCircle className="size-4" />
                                    ) : (
                                        <Check className="size-4" />
                                    )}
                                </span>
                                <span className="mt-1.5 text-xs font-bold">
                                    {l.label}
                                </span>
                                {l.waktu && (
                                    <span className="text-[10px] text-navy/60">
                                        {l.waktu}
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ol>

                {p.alasan_tolak && (
                    <p className="rounded-2xl bg-status-merah/10 p-4 text-sm text-status-merah">
                        <strong>Alasan penolakan:</strong> {p.alasan_tolak}
                    </p>
                )}

                <dl className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <dt className="text-xs font-bold tracking-wider text-navy/50 uppercase">
                            Tanggal
                        </dt>
                        <dd className="font-semibold">
                            {tanggalLengkap(p.tanggal)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs font-bold tracking-wider text-navy/50 uppercase">
                            Sesi
                        </dt>
                        {p.sesi.map((s) => (
                            <dd key={s.id} className="font-semibold">
                                {s.nama} · {jam(s.jam_mulai)}–
                                {jam(s.jam_selesai)}
                            </dd>
                        ))}
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-xs font-bold tracking-wider text-navy/50 uppercase">
                            Keperluan
                        </dt>
                        <dd>{p.keperluan}</dd>
                    </div>
                </dl>

                <div>
                    <h2 className="mb-2 text-xs font-bold tracking-wider text-navy/50 uppercase">
                        Anggota ({p.anggota.length} orang)
                    </h2>
                    <ul className="grid gap-2 sm:grid-cols-2">
                        {p.anggota.map((a) => (
                            <li
                                key={a.id}
                                className="flex items-center justify-between rounded-2xl border border-border px-4 py-2.5 text-sm"
                            >
                                <span>
                                    <span className="font-semibold">
                                        {a.name}
                                    </span>
                                    <span className="block text-xs text-navy/60">
                                        NIM {a.nim}
                                    </span>
                                </span>
                                {a.id === p.pengaju_id && (
                                    <span className="rounded-full bg-biru px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                        Pengaju
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>

                {sayaPengaju && p.surat_path && (
                    <a
                        href={surat.url(p.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm font-semibold text-biru hover:bg-krem"
                    >
                        <FileText className="size-4" /> Lihat surat BEM
                    </a>
                )}

                {sayaPengaju && p.status === 'menunggu' && (
                    <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-navy/60">
                            Selama masih Menunggu, kamu bisa membatalkan tanpa
                            sanksi.
                        </p>
                        <Button
                            variant="outline"
                            className="text-status-merah"
                            onClick={() => setKonfirmasi(true)}
                        >
                            Batalkan Pengajuan
                        </Button>
                    </div>
                )}
                {sayaPengaju && p.status === 'ditinjau' && (
                    <p className="border-t border-border pt-5 text-sm text-navy/60">
                        Pengajuan sedang ditinjau admin, jadi belum bisa
                        dibatalkan.
                    </p>
                )}
            </div>

            <Dialog open={konfirmasi} onOpenChange={setKonfirmasi}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Batalkan pengajuan ini?</DialogTitle>
                        <DialogDescription>
                            Sesinya langsung dibuka kembali untuk orang lain.
                            Tidak ada sanksi karena pengajuan belum ditinjau.
                        </DialogDescription>
                    </DialogHeader>
                    <Form
                        {...batal.form(p.id)}
                        onSuccess={() => setKonfirmasi(false)}
                    >
                        {({ processing, errors }) => (
                            <>
                                {errors.status && (
                                    <p className="mb-3 text-sm text-status-merah">
                                        {errors.status}
                                    </p>
                                )}
                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setKonfirmasi(false)}
                                    >
                                        Kembali
                                    </Button>
                                    <Button
                                        disabled={processing}
                                        className="bg-status-merah hover:bg-status-merah/90"
                                    >
                                        Ya, Batalkan
                                    </Button>
                                </DialogFooter>
                            </>
                        )}
                    </Form>
                </DialogContent>
            </Dialog>
        </>
    );
}
