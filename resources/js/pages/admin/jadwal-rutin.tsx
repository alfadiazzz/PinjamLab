import { Form, Head, router } from '@inertiajs/react';
import JadwalRutinController from '@/actions/App/Http/Controllers/Admin/JadwalRutinController';
import Heading from '@/components/heading';
import { PeringatanBentrok } from '@/components/peringatan-bentrok';
import InputError from '@/components/input-error';
import { Pilihan } from '@/components/pilihan';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dariInputTanggal, NAMA_HARI } from '@/lib/hari-kerja';
import { index } from '@/routes/admin/jadwal-rutin';

type Sesi = {
    id: number;
    nama: string;
    jam_mulai: string;
    jam_selesai: string;
};

type Jadwal = {
    id: number;
    hari: number;
    keterangan: string;
    berlaku_mulai: string;
    berlaku_sampai: string;
    lab: { id: number; nama: string };
    sesi: Sesi;
};

type Props = {
    jadwal: Jadwal[];
    lab: { id: number; nama: string }[];
    sesi: Sesi[];
};

const jam = (s: Sesi) =>
    `${s.jam_mulai.slice(0, 5)}–${s.jam_selesai.slice(0, 5)}`;
const tanggal = (t: string) =>
    dariInputTanggal(t).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

export default function JadwalRutinPage({ jadwal, lab, sesi }: Props) {
    return (
        <>
            <Head title="Jadwal Rutin" />

            <div className="space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow="Kalender akademik"
                    title="Jadwal Rutin"
                    description="Jadwal mingguan per semester. Sesinya tampil Terpakai dan tidak bisa diajukan mahasiswa."
                />
                <PeringatanBentrok />

                <Form
                    {...JadwalRutinController.store.form()}
                    resetOnSuccess
                    className="max-w-3xl space-y-4 rounded-3xl bg-white p-6 shadow-sm"
                >
                    {({ errors, processing }) => (
                        <>
                            <h2 className="font-medium">Tambah jadwal rutin</h2>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <Pilihan
                                    id="lab_id"
                                    label="Lab"
                                    opsi={lab.map((l) => ({
                                        nilai: l.id,
                                        label: l.nama,
                                    }))}
                                    error={errors.lab_id}
                                />
                                <Pilihan
                                    id="hari"
                                    label="Hari"
                                    opsi={NAMA_HARI.map((nama, i) => ({
                                        nilai: i + 1,
                                        label: nama,
                                    }))}
                                    error={errors.hari}
                                />
                                <Pilihan
                                    id="sesi_id"
                                    label="Sesi"
                                    opsi={sesi.map((s) => ({
                                        nilai: s.id,
                                        label: `${s.nama} · ${jam(s)}`,
                                    }))}
                                    error={errors.sesi_id}
                                />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="grid gap-2">
                                    <Label htmlFor="keterangan">
                                        Keterangan
                                    </Label>
                                    <Input
                                        id="keterangan"
                                        name="keterangan"
                                        required
                                        maxLength={100}
                                        placeholder="Praktikum Basis Data"
                                    />
                                    <InputError message={errors.keterangan} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="berlaku_mulai">
                                        Berlaku mulai
                                    </Label>
                                    <Input
                                        id="berlaku_mulai"
                                        name="berlaku_mulai"
                                        type="date"
                                        required
                                    />
                                    <InputError
                                        message={errors.berlaku_mulai}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="berlaku_sampai">
                                        Berlaku sampai
                                    </Label>
                                    <Input
                                        id="berlaku_sampai"
                                        name="berlaku_sampai"
                                        type="date"
                                        required
                                    />
                                    <InputError
                                        message={errors.berlaku_sampai}
                                    />
                                </div>
                            </div>
                            <Button disabled={processing}>Tambah jadwal</Button>
                        </>
                    )}
                </Form>

                <div className="overflow-x-auto rounded-3xl bg-white shadow-[0_12px_30px_-8px_rgba(70,130,169,0.12)]">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-krem/60 text-[11px] tracking-wider text-muted-foreground uppercase">
                            <tr>
                                <th className="px-5 py-3.5 font-bold">Lab</th>
                                <th className="px-5 py-3.5 font-bold">Hari</th>
                                <th className="px-5 py-3.5 font-bold">Sesi</th>
                                <th className="px-5 py-3.5 font-bold">
                                    Keterangan
                                </th>
                                <th className="px-5 py-3.5 font-bold">
                                    Berlaku
                                </th>
                                <th className="px-5 py-3.5 text-right font-bold">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {jadwal.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-6 text-center text-muted-foreground"
                                    >
                                        Belum ada jadwal rutin.
                                    </td>
                                </tr>
                            )}
                            {jadwal.map((j) => (
                                <tr
                                    key={j.id}
                                    className="border-t border-border transition-colors hover:bg-krem/40"
                                >
                                    <td className="px-5 py-3 font-medium">
                                        {j.lab.nama}
                                    </td>
                                    <td className="px-5 py-3.5 font-bold">
                                        {NAMA_HARI[j.hari - 1]}
                                    </td>
                                    <td className="px-5 py-3.5 font-bold">
                                        {j.sesi.nama} · {jam(j.sesi)}
                                    </td>
                                    <td className="px-5 py-3.5 font-bold">
                                        {j.keterangan}
                                    </td>
                                    <td className="px-5 py-3 whitespace-nowrap">
                                        {tanggal(j.berlaku_mulai)} –{' '}
                                        {tanggal(j.berlaku_sampai)}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                confirm(
                                                    `Hapus jadwal ${j.keterangan}?`,
                                                ) &&
                                                router.delete(
                                                    JadwalRutinController.destroy(
                                                        j.id,
                                                    ).url,
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                )
                                            }
                                        >
                                            Hapus
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}

JadwalRutinPage.layout = {
    breadcrumbs: [{ title: 'Jadwal Rutin', href: index() }],
};
