import { Form, Head } from '@inertiajs/react';
import PengaturanController from '@/actions/App/Http/Controllers/Admin/PengaturanController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NAMA_HARI } from '@/lib/hari-kerja';
import { edit } from '@/routes/admin/pengaturan';

type Pengaturan = {
    batas_hari_kerja: number;
    batas_hari_kalender: number;
    maks_pengajuan_aktif: number;
    maks_sesi_berurutan: number;
    blokir_pembatalan_hari: number;
    blokir_tidak_hadir_hari: number;
    maks_ukuran_surat_mb: number;
    hari_operasional_default: number[];
};

const ANGKA: [
    keyof Omit<Pengaturan, 'hari_operasional_default'>,
    string,
    string,
][] = [
    [
        'batas_hari_kerja',
        'Batas pengajuan paling cepat',
        'hari kerja sebelum pemakaian',
    ],
    [
        'batas_hari_kalender',
        'Batas pengajuan paling jauh',
        'hari kalender ke depan',
    ],
    ['maks_pengajuan_aktif', 'Pengajuan aktif per pengaju', 'pengajuan'],
    ['maks_sesi_berurutan', 'Sesi berurutan per pengajuan', 'sesi'],
    ['blokir_pembatalan_hari', 'Blokir karena batal setelah disetujui', 'hari'],
    ['blokir_tidak_hadir_hari', 'Blokir karena tidak hadir', 'hari'],
    ['maks_ukuran_surat_mb', 'Ukuran maksimal surat BEM', 'MB'],
];

export default function PengaturanPage({
    pengaturan,
}: {
    pengaturan: Pengaturan;
}) {
    return (
        <>
            <Head title="Pengaturan" />

            <div className="max-w-3xl space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow="Sistem"
                    title="Pengaturan Peminjaman"
                    description="Perubahan hanya berlaku untuk pengajuan dan sanksi berikutnya, bukan yang sudah berjalan."
                />

                <Form
                    {...PengaturanController.update.form()}
                    options={{ preserveScroll: true }}
                    className="space-y-6 rounded-3xl bg-white p-6 shadow-sm"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-5 sm:grid-cols-2">
                                {ANGKA.map(([kunci, label, satuan]) => (
                                    <div key={kunci} className="grid gap-2">
                                        <Label htmlFor={kunci}>{label}</Label>
                                        <div className="flex items-center gap-2">
                                            <Input
                                                id={kunci}
                                                name={kunci}
                                                type="number"
                                                min={1}
                                                max={365}
                                                step={1}
                                                required
                                                defaultValue={pengaturan[kunci]}
                                                className="w-28"
                                            />
                                            <span className="text-sm text-muted-foreground">
                                                {satuan}
                                            </span>
                                        </div>
                                        <InputError message={errors[kunci]} />
                                    </div>
                                ))}
                            </div>

                            <fieldset className="grid gap-3">
                                <legend className="mb-1 text-sm font-medium">
                                    Hari operasional untuk lab baru
                                </legend>
                                <div className="flex flex-wrap gap-4">
                                    {NAMA_HARI.map((nama, i) => (
                                        <div
                                            key={nama}
                                            className="flex items-center gap-2"
                                        >
                                            <Checkbox
                                                id={`hari-${i + 1}`}
                                                name="hari_operasional_default[]"
                                                value={String(i + 1)}
                                                defaultChecked={pengaturan.hari_operasional_default.includes(
                                                    i + 1,
                                                )}
                                            />
                                            <Label htmlFor={`hari-${i + 1}`}>
                                                {nama}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                                <InputError
                                    message={
                                        errors.hari_operasional_default ??
                                        Object.entries(errors).find(([k]) =>
                                            k.startsWith(
                                                'hari_operasional_default.',
                                            ),
                                        )?.[1]
                                    }
                                />
                            </fieldset>

                            <Button disabled={processing}>
                                Simpan Pengaturan
                            </Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

PengaturanPage.layout = {
    breadcrumbs: [{ title: 'Pengaturan', href: edit() }],
};
