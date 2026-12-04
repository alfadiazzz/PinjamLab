import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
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
import {
    batalkan,
    index,
    setujui,
    show,
    tinjau,
    tolak,
} from '@/routes/admin/pengajuan';
import { surat } from '@/routes/pengajuan';

type Pengajuan = {
    id: number;
    tanggal: string;
    keperluan: string;
    status: StatusPeminjaman;
    alasan_tolak: string | null;
    alasan_batal: string | null;
    surat_path: string | null;
    created_at: string;
    pengaju: { nim: string; name: string; email: string };
    lab: { nama: string; kapasitas: number };
    sesi: SesiRingkas[];
    anggota: { id: number; nim: string; name: string }[];
};

const ALASAN_CEPAT = [
    'Surat BEM tidak lengkap atau tidak terbaca.',
    'Anggota tidak sesuai dengan surat BEM.',
    'Keperluan tidak jelas.',
    'Lab dipakai untuk kegiatan lain.',
];

const ALASAN_BATAL = [
    'Lab sedang rusak atau dalam perbaikan.',
    'Lab dipakai untuk kegiatan fakultas.',
];

export default function DetailPengajuanAdmin({
    pengajuan: p,
}: {
    pengajuan: Pengajuan;
}) {
    // Satu dialog beralasan untuk Tolak dan Batalkan (oleh admin, tanpa sanksi).
    const [buka, setBuka] = useState(false);
    // Mode disimpan terpisah agar isi dialog tidak berganti saat animasi tutup.
    const [mode, setMode] = useState<'tolak' | 'batal'>('tolak');
    const bukaDialog = (m: 'tolak' | 'batal') => {
        setMode(m);
        setBuka(true);
    };
    const [alasan, setAlasan] = useState('');
    const batal = mode === 'batal';
    const bisaDibatalkan = [
        'menunggu',
        'ditinjau',
        'disetujui',
        'pembatalan_diajukan',
    ].includes(p.status);

    return (
        <>
            <Head title={`Pengajuan #${p.id}`} />

            <div className="space-y-6 p-6 md:p-8">
                <Link
                    href={index()}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-biru hover:underline"
                >
                    <ArrowLeft className="size-4" /> Daftar pengajuan
                </Link>

                <div className="grid gap-6 xl:grid-cols-[1fr_480px]">
                    <div className="space-y-5 rounded-3xl bg-white p-6 shadow-card">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="text-[11px] font-bold tracking-[0.14em] text-biru-muda uppercase">
                                    Pengajuan #{p.id} · masuk{' '}
                                    {waktu(p.created_at)}
                                </p>
                                <h1 className="text-2xl font-extrabold tracking-tight">
                                    {p.pengaju.name}
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    {p.pengaju.nim} · {p.pengaju.email}
                                </p>
                            </div>
                            <StatusPil
                                warna={STATUS_PEMINJAMAN[p.status].warna}
                            >
                                {STATUS_PEMINJAMAN[p.status].label}
                            </StatusPil>
                        </div>

                        <dl className="grid gap-4 rounded-2xl bg-krem/60 p-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-bold tracking-wider text-navy/50 uppercase">
                                    Lab
                                </dt>
                                <dd className="font-semibold">{p.lab.nama}</dd>
                            </div>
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
                            <div>
                                <dt className="text-xs font-bold tracking-wider text-navy/50 uppercase">
                                    Keperluan
                                </dt>
                                <dd>{p.keperluan}</dd>
                            </div>
                        </dl>

                        {p.alasan_tolak && (
                            <p className="rounded-2xl bg-status-merah/10 p-4 text-sm text-status-merah">
                                <strong>Alasan penolakan:</strong>{' '}
                                {p.alasan_tolak}
                            </p>
                        )}

                        <div>
                            <h2 className="mb-2 text-xs font-bold tracking-wider text-navy/50 uppercase">
                                Anggota ({p.anggota.length} / {p.lab.kapasitas}{' '}
                                orang) — cocokkan dengan surat BEM
                            </h2>
                            <ol className="divide-y divide-border rounded-2xl border border-border text-sm">
                                {p.anggota.map((a, i) => (
                                    <li
                                        key={a.id}
                                        className="flex justify-between px-4 py-2.5"
                                    >
                                        <span>
                                            {i + 1}. {a.name}
                                        </span>
                                        <span className="font-mono text-xs text-navy/70">
                                            {a.nim}
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </div>

                        {p.alasan_batal && (
                            <p className="rounded-2xl bg-status-kuning/10 p-4 text-sm">
                                <strong>Alasan pembatalan:</strong>{' '}
                                {p.alasan_batal}
                            </p>
                        )}

                        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
                            {bisaDibatalkan && (
                                <Button
                                    variant="ghost"
                                    className="mr-auto text-status-merah"
                                    onClick={() => bukaDialog('batal')}
                                >
                                    Batalkan (tanpa sanksi)
                                </Button>
                            )}
                            {p.status === 'menunggu' && (
                                <Form {...tinjau.form(p.id)}>
                                    {({ processing }) => (
                                        <Button disabled={processing}>
                                            Tinjau Pengajuan
                                        </Button>
                                    )}
                                </Form>
                            )}
                            {p.status === 'ditinjau' && (
                                <>
                                    <Button
                                        variant="outline"
                                        className="text-status-merah"
                                        onClick={() => bukaDialog('tolak')}
                                    >
                                        Tolak
                                    </Button>
                                    <Form {...setujui.form(p.id)}>
                                        {({ processing }) => (
                                            <Button
                                                disabled={processing}
                                                className="bg-status-hijau hover:bg-status-hijau/90"
                                            >
                                                Setujui
                                            </Button>
                                        )}
                                    </Form>
                                </>
                            )}
                            {!bisaDibatalkan && (
                                <p className="text-sm text-muted-foreground">
                                    Pengajuan ini sudah diputuskan.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-3xl bg-navy shadow-card">
                        <div className="flex items-center justify-between px-5 py-3 text-sm font-semibold text-white">
                            Surat BEM
                            {p.surat_path && (
                                <a
                                    href={surat.url(p.id)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-langit hover:underline"
                                >
                                    Buka <ExternalLink className="size-3.5" />
                                </a>
                            )}
                        </div>
                        {p.surat_path ? (
                            <iframe
                                title="Surat BEM"
                                src={surat.url(p.id)}
                                className="h-[560px] w-full bg-white"
                            />
                        ) : (
                            <p className="bg-white p-6 text-sm text-muted-foreground">
                                Tidak ada surat.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <Dialog open={buka} onOpenChange={setBuka}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {batal ? 'Batalkan peminjaman' : 'Tolak pengajuan'}
                        </DialogTitle>
                        <DialogDescription>
                            {batal
                                ? `Untuk lab rusak atau bentrok kegiatan. Sesinya dibuka kembali dan ${p.pengaju.name} tidak terkena sanksi.`
                                : `Alasan ini ditampilkan ke ${p.pengaju.name} agar bisa memperbaiki lalu mengajukan ulang.`}
                        </DialogDescription>
                    </DialogHeader>
                    <Form
                        {...(batal ? batalkan.form(p.id) : tolak.form(p.id))}
                        onSuccess={() => setBuka(false)}
                        className="space-y-3"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="flex flex-wrap gap-2">
                                    {(batal ? ALASAN_BATAL : ALASAN_CEPAT).map(
                                        (a) => (
                                            <button
                                                key={a}
                                                type="button"
                                                onClick={() => setAlasan(a)}
                                                className="rounded-full bg-langit/25 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-langit/50"
                                            >
                                                {a}
                                            </button>
                                        ),
                                    )}
                                </div>
                                <textarea
                                    name="alasan"
                                    value={alasan}
                                    onChange={(e) => setAlasan(e.target.value)}
                                    rows={3}
                                    maxLength={1000}
                                    aria-label="Alasan"
                                    placeholder="Tulis alasannya"
                                    className="w-full rounded-2xl border border-input px-4 py-3 text-sm outline-none focus-visible:border-biru focus-visible:ring-[3px] focus-visible:ring-biru/30"
                                />
                                <InputError
                                    message={errors.alasan ?? errors.status}
                                />
                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setBuka(false)}
                                    >
                                        Kembali
                                    </Button>
                                    <Button
                                        disabled={processing}
                                        className="bg-status-merah hover:bg-status-merah/90"
                                    >
                                        {batal
                                            ? 'Konfirmasi Batalkan'
                                            : 'Konfirmasi Tolak'}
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

DetailPengajuanAdmin.layout = (props: { pengajuan: Pengajuan }) => ({
    breadcrumbs: [
        { title: 'Pengajuan', href: index() },
        { title: `#${props.pengajuan.id}`, href: show(props.pengajuan.id) },
    ],
});
