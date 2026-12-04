import { Head, Link, router, usePage } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import type { SesiRingkas } from '@/lib/peminjaman';
import { jam, ringkasSesi, tanggalLengkap } from '@/lib/peminjaman';
import { hariIni as halaman } from '@/routes/admin';
import { selesai, tidakHadir } from '@/routes/admin/hari-ini';
import { show } from '@/routes/admin/pengajuan';

type Peminjaman = {
    id: number;
    tanggal: string;
    keperluan: string;
    anggota_count: number;
    pengaju: { nim: string; name: string };
    lab: { nama: string };
    sesi: SesiRingkas[];
};

/** Jam dinding WIB peminjaman, dibandingkan dengan jam browser (admin berada di lab, WIB). */
const pada = (tanggal: string, jamSesi: string) =>
    new Date(`${tanggal}T${jamSesi}`);

function Kartu({ p, lewat }: { p: Peminjaman; lewat?: boolean }) {
    const mulai = pada(p.tanggal, p.sesi.map((s) => s.jam_mulai).sort()[0]);
    const akhir = pada(
        p.tanggal,
        p.sesi
            .map((s) => s.jam_selesai)
            .sort()
            .at(-1)!,
    );
    const sekarang = new Date();
    const tandai = (url: string, pesan: string) => () =>
        confirm(pesan) && router.post(url, {}, { preserveScroll: true });

    return (
        <article className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="min-w-24 rounded-2xl bg-krem px-3 py-2 text-center">
                <p className="text-lg font-extrabold text-biru">
                    {jam(p.sesi[0].jam_mulai)}
                </p>
                <p className="text-xs text-navy/60">
                    s.d. {jam(p.sesi.at(-1)!.jam_selesai)}
                </p>
            </div>
            <div className="flex-1">
                <Link
                    href={show(p.id)}
                    className="text-xs font-semibold text-biru hover:underline"
                >
                    #{p.id}
                    {lewat && ` · ${tanggalLengkap(p.tanggal)}`}
                </Link>
                <h3 className="font-extrabold">
                    {p.lab.nama} · {ringkasSesi(p.sesi)}
                </h3>
                <p className="text-sm text-navy/70">
                    {p.pengaju.name} ({p.pengaju.nim}) · {p.anggota_count} orang
                    · {p.keperluan}
                </p>
            </div>
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    className="text-status-merah"
                    disabled={sekarang < akhir}
                    title={
                        sekarang < akhir
                            ? 'Bisa ditandai setelah sesi terakhir berakhir'
                            : undefined
                    }
                    onClick={tandai(
                        tidakHadir.url(p.id),
                        `Tandai #${p.id} Tidak Hadir? Pengaju dan ${p.anggota_count} anggota akan diblokir.`,
                    )}
                >
                    Tidak Hadir
                </Button>
                <Button
                    className="bg-navy hover:bg-navy/90"
                    disabled={sekarang < mulai}
                    onClick={tandai(
                        selesai.url(p.id),
                        `Kartu akses #${p.id} sudah dikembalikan?`,
                    )}
                >
                    <KeyRound /> Selesai
                </Button>
            </div>
        </article>
    );
}

export default function HariIniPage({
    tanggal,
    hariIni,
    belumDitandai,
}: {
    tanggal: string;
    hariIni: Peminjaman[];
    belumDitandai: Peminjaman[];
}) {
    const { errors } = usePage().props;

    return (
        <>
            <Head title="Peminjaman Hari Ini" />
            <div className="space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow={tanggalLengkap(tanggal)}
                    title="Peminjaman Hari Ini"
                    description="Tukar KTM dengan kartu akses di lab. Tandai Selesai saat kartu dikembalikan, atau Tidak Hadir setelah sesi terakhir berakhir."
                />

                {errors.status && (
                    <p className="rounded-2xl bg-status-merah/10 p-4 text-sm text-status-merah">
                        {errors.status}
                    </p>
                )}

                <section className="space-y-3">
                    {hariIni.length === 0 && (
                        <p className="rounded-3xl bg-white p-8 text-center text-sm text-muted-foreground shadow-sm">
                            Tidak ada peminjaman yang disetujui untuk hari ini.
                        </p>
                    )}
                    {hariIni.map((p) => (
                        <Kartu key={p.id} p={p} />
                    ))}
                </section>

                {belumDitandai.length > 0 && (
                    <section className="space-y-3">
                        <Heading
                            variant="small"
                            title={`Belum ditandai (${belumDitandai.length})`}
                            description="Peminjaman hari-hari sebelumnya yang belum ditandai Selesai atau Tidak Hadir."
                        />
                        {belumDitandai.map((p) => (
                            <Kartu key={p.id} p={p} lewat />
                        ))}
                    </section>
                )}
            </div>
        </>
    );
}

HariIniPage.layout = {
    breadcrumbs: [{ title: 'Hari Ini', href: halaman() }],
};
