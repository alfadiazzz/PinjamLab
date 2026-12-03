import { Form, Head, router } from '@inertiajs/react';
import JadwalRutinController from '@/actions/App/Http/Controllers/Admin/JadwalRutinController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Pilihan } from '@/components/pilihan';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NAMA_HARI } from '@/lib/hari-kerja';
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
    new Date(t).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

export default function JadwalRutinPage({ jadwal, lab, sesi }: Props) {
    return (
        <>
            <Head title="Jadwal Rutin" />

            <div className="space-y-6 p-4">
                <Heading
                    title="Jadwal Rutin"
                    description="Jadwal mingguan per semester. Sesinya tampil Terpakai dan tidak bisa diajukan mahasiswa."
                />

                <Form
                    {...JadwalRutinController.store.form()}
                    resetOnSuccess
                    className="max-w-3xl space-y-4 rounded-xl border p-4"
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

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="px-4 py-2">Lab</th>
                                <th className="px-4 py-2">Hari</th>
                                <th className="px-4 py-2">Sesi</th>
                                <th className="px-4 py-2">Keterangan</th>
                                <th className="px-4 py-2">Berlaku</th>
                                <th className="px-4 py-2 text-right">Aksi</th>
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
                                    className="border-b last:border-0"
                                >
                                    <td className="px-4 py-2 font-medium">
                                        {j.lab.nama}
                                    </td>
                                    <td className="px-4 py-2">
                                        {NAMA_HARI[j.hari - 1]}
                                    </td>
                                    <td className="px-4 py-2">
                                        {j.sesi.nama} · {jam(j.sesi)}
                                    </td>
                                    <td className="px-4 py-2">
                                        {j.keterangan}
                                    </td>
                                    <td className="px-4 py-2 whitespace-nowrap">
                                        {tanggal(j.berlaku_mulai)} –{' '}
                                        {tanggal(j.berlaku_sampai)}
                                    </td>
                                    <td className="px-4 py-2 text-right">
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
