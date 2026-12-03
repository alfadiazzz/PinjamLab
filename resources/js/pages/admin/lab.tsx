import { Form, Head, router } from '@inertiajs/react';
import { useState } from 'react';
import LabController from '@/actions/App/Http/Controllers/Admin/LabController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { StatusPil } from '@/components/status-pil';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NAMA_HARI } from '@/lib/hari-kerja';
import { index } from '@/routes/admin/lab';

type Lab = {
    id: number;
    nama: string;
    kapasitas: number;
    hari_operasional: number[];
    aktif: boolean;
};

type Props = {
    lab: Lab[];
    hariOperasionalDefault: number[];
};

export default function LabPage({ lab, hariOperasionalDefault }: Props) {
    const [diubah, setDiubah] = useState<Lab | null>(null);

    return (
        <>
            <Head title="Lab" />

            <div className="space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow="Fasilitas lab"
                    title="Lab"
                    description="Semua lab memakai sesi tetap. Lab nonaktif tidak bisa dipilih mahasiswa."
                />

                <Form
                    key={diubah?.id ?? 'baru'}
                    {...(diubah
                        ? LabController.update.form(diubah.id)
                        : LabController.store.form())}
                    resetOnSuccess
                    onSuccess={() => setDiubah(null)}
                    className="max-w-2xl space-y-4 rounded-3xl bg-white p-6 shadow-sm"
                >
                    {({ errors, processing }) => (
                        <>
                            <h2 className="font-medium">
                                {diubah ? `Ubah ${diubah.nama}` : 'Tambah lab'}
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                                <div className="grid gap-2">
                                    <Label htmlFor="nama">Nama lab</Label>
                                    <Input
                                        id="nama"
                                        name="nama"
                                        required
                                        defaultValue={diubah?.nama}
                                    />
                                    <InputError message={errors.nama} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="kapasitas">Kapasitas</Label>
                                    <Input
                                        id="kapasitas"
                                        name="kapasitas"
                                        type="number"
                                        min={1}
                                        max={1000}
                                        required
                                        defaultValue={diubah?.kapasitas}
                                    />
                                    <InputError message={errors.kapasitas} />
                                </div>
                            </div>
                            <fieldset className="grid gap-2">
                                <legend className="mb-1 text-sm font-medium">
                                    Hari operasional
                                </legend>
                                <div className="flex flex-wrap gap-4">
                                    {NAMA_HARI.map((nama, i) => (
                                        <div
                                            key={nama}
                                            className="flex items-center gap-2"
                                        >
                                            <Checkbox
                                                id={`hari-${i + 1}`}
                                                name="hari_operasional[]"
                                                value={String(i + 1)}
                                                defaultChecked={(
                                                    diubah?.hari_operasional ??
                                                    hariOperasionalDefault
                                                ).includes(i + 1)}
                                            />
                                            <Label htmlFor={`hari-${i + 1}`}>
                                                {nama}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                                <InputError
                                    message={
                                        errors.hari_operasional ??
                                        Object.entries(errors).find(([k]) =>
                                            k.startsWith('hari_operasional.'),
                                        )?.[1]
                                    }
                                />
                            </fieldset>
                            <div className="flex gap-2">
                                <Button disabled={processing}>
                                    {diubah ? 'Simpan' : 'Tambah lab'}
                                </Button>
                                {diubah && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setDiubah(null)}
                                    >
                                        Batal
                                    </Button>
                                )}
                            </div>
                        </>
                    )}
                </Form>

                <div className="overflow-x-auto rounded-3xl bg-white shadow-[0_12px_30px_-8px_rgba(70,130,169,0.12)]">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-krem/60 text-[11px] tracking-wider text-muted-foreground uppercase">
                            <tr>
                                <th className="px-5 py-3.5 font-bold">Nama</th>
                                <th className="px-5 py-3.5 font-bold">
                                    Kapasitas
                                </th>
                                <th className="px-5 py-3.5 font-bold">
                                    Hari operasional
                                </th>
                                <th className="px-5 py-3.5 font-bold">
                                    Status
                                </th>
                                <th className="px-5 py-3.5 text-right font-bold">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {lab.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-6 text-center text-muted-foreground"
                                    >
                                        Belum ada lab.
                                    </td>
                                </tr>
                            )}
                            {lab.map((l) => (
                                <tr
                                    key={l.id}
                                    className="border-t border-border transition-colors hover:bg-krem/40"
                                >
                                    <td className="px-5 py-3 font-medium">
                                        {l.nama}
                                    </td>
                                    <td className="px-5 py-3.5 font-bold">
                                        {l.kapasitas} orang
                                    </td>
                                    <td className="px-5 py-3.5 font-bold">
                                        {l.hari_operasional
                                            .map((h) =>
                                                NAMA_HARI[h - 1].slice(0, 3),
                                            )
                                            .join(', ')}
                                    </td>
                                    <td className="px-5 py-3.5 font-bold">
                                        <StatusPil
                                            warna={l.aktif ? 'hijau' : 'merah'}
                                        >
                                            {l.aktif ? 'Aktif' : 'Nonaktif'}
                                        </StatusPil>
                                    </td>
                                    <td className="space-x-2 px-4 py-2 text-right whitespace-nowrap">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setDiubah(l)}
                                        >
                                            Ubah
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                router.patch(
                                                    LabController.update(l.id)
                                                        .url,
                                                    { aktif: !l.aktif },
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            {l.aktif
                                                ? 'Nonaktifkan'
                                                : 'Aktifkan'}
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

LabPage.layout = {
    breadcrumbs: [{ title: 'Lab', href: index() }],
};
