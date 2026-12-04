import { Form, Head, router } from '@inertiajs/react';
import KalenderController from '@/actions/App/Http/Controllers/Admin/KalenderController';
import Heading from '@/components/heading';
import { PeringatanBentrok } from '@/components/peringatan-bentrok';
import { dariInputTanggal } from '@/lib/hari-kerja';
import InputError from '@/components/input-error';
import { Pilihan } from '@/components/pilihan';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index } from '@/routes/admin/kalender';

type Penutupan = {
    id: number;
    tanggal: string;
    alasan: string;
    lab: { id: number; nama: string };
};
type Libur = { id: number; tanggal: string; keterangan: string };

type Props = {
    penutupan: Penutupan[];
    libur: Libur[];
    lab: { id: number; nama: string }[];
};

const tanggal = (t: string) =>
    dariInputTanggal(t).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

function Daftar({
    kosong,
    baris,
}: {
    kosong: string;
    baris: { id: number; judul: string; ket: string; hapus: () => void }[];
}) {
    if (baris.length === 0) {
        return <p className="text-sm text-muted-foreground">{kosong}</p>;
    }

    return (
        <ul className="divide-y divide-border overflow-hidden rounded-3xl bg-white shadow-sm">
            {baris.map((b) => (
                <li
                    key={b.id}
                    className="flex items-center justify-between gap-4 px-4 py-2 text-sm"
                >
                    <span>
                        <span className="block font-medium">{b.judul}</span>
                        <span className="text-muted-foreground">{b.ket}</span>
                    </span>
                    <Button size="sm" variant="outline" onClick={b.hapus}>
                        Hapus
                    </Button>
                </li>
            ))}
        </ul>
    );
}

export default function KalenderPage({ penutupan, libur, lab }: Props) {
    const hapus = (url: string, apa: string) => () =>
        confirm(`Hapus ${apa}?`) &&
        router.delete(url, { preserveScroll: true });

    return (
        <>
            <Head title="Penutupan & Hari Libur" />

            <div className="space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow="Kalender akademik"
                    title="Penutupan & Hari Libur"
                    description="Pada tanggal-tanggal ini lab tampil Ditutup bagi mahasiswa."
                />
                <PeringatanBentrok />
                <div className="grid gap-8 lg:grid-cols-2">
                    <section className="space-y-4">
                        <Heading
                            variant="small"
                            title="Penutupan Lab"
                            description="Semua sesi lab ini tampil Ditutup pada tanggal tersebut (perbaikan, ujian, dan sebagainya)."
                        />
                        <Form
                            {...KalenderController.storePenutupan.form()}
                            resetOnSuccess
                            className="space-y-4 rounded-3xl bg-white p-6 shadow-sm"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Pilihan
                                            id="lab_id"
                                            label="Lab"
                                            opsi={lab.map((l) => ({
                                                nilai: l.id,
                                                label: l.nama,
                                            }))}
                                            error={errors.lab_id}
                                        />
                                        <div className="grid gap-2">
                                            <Label htmlFor="tanggal-penutupan">
                                                Tanggal
                                            </Label>
                                            <Input
                                                id="tanggal-penutupan"
                                                name="tanggal"
                                                type="date"
                                                required
                                            />
                                            <InputError
                                                message={errors.tanggal}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="alasan">Alasan</Label>
                                        <Input
                                            id="alasan"
                                            name="alasan"
                                            required
                                            maxLength={255}
                                            placeholder="Perbaikan AC"
                                        />
                                        <InputError message={errors.alasan} />
                                    </div>
                                    <Button disabled={processing}>
                                        Tutup lab
                                    </Button>
                                </>
                            )}
                        </Form>
                        <Daftar
                            kosong="Belum ada penutupan lab."
                            baris={penutupan.map((p) => ({
                                id: p.id,
                                judul: `${p.lab.nama} · ${tanggal(p.tanggal)}`,
                                ket: p.alasan,
                                hapus: hapus(
                                    KalenderController.destroyPenutupan(p.id)
                                        .url,
                                    `penutupan ${p.lab.nama}`,
                                ),
                            }))}
                        />
                    </section>

                    <section className="space-y-4">
                        <Heading
                            variant="small"
                            title="Hari Libur"
                            description="Menutup semua lab dan tidak dihitung sebagai hari kerja untuk batas pengajuan."
                        />
                        <Form
                            {...KalenderController.storeLibur.form()}
                            resetOnSuccess
                            className="space-y-4 rounded-3xl bg-white p-6 shadow-sm"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="tanggal-libur">
                                                Tanggal
                                            </Label>
                                            <Input
                                                id="tanggal-libur"
                                                name="tanggal"
                                                type="date"
                                                required
                                            />
                                            <InputError
                                                message={errors.tanggal}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="keterangan">
                                                Keterangan
                                            </Label>
                                            <Input
                                                id="keterangan"
                                                name="keterangan"
                                                required
                                                maxLength={255}
                                                placeholder="Hari Natal"
                                            />
                                            <InputError
                                                message={errors.keterangan}
                                            />
                                        </div>
                                    </div>
                                    <Button disabled={processing}>
                                        Catat hari libur
                                    </Button>
                                </>
                            )}
                        </Form>
                        <Daftar
                            kosong="Belum ada hari libur."
                            baris={libur.map((l) => ({
                                id: l.id,
                                judul: tanggal(l.tanggal),
                                ket: l.keterangan,
                                hapus: hapus(
                                    KalenderController.destroyLibur(l.id).url,
                                    `libur ${l.keterangan}`,
                                ),
                            }))}
                        />
                    </section>
                </div>
            </div>
        </>
    );
}

KalenderPage.layout = {
    breadcrumbs: [{ title: 'Penutupan & Hari Libur', href: index() }],
};
