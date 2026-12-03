import { Form, Head } from '@inertiajs/react';
import SesiController from '@/actions/App/Http/Controllers/Admin/SesiController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index } from '@/routes/admin/sesi';

type Sesi = {
    id: number;
    nama: string;
    jam_mulai: string;
    jam_selesai: string;
};

export default function SesiPage({ sesi }: { sesi: Sesi[] }) {
    return (
        <>
            <Head title="Sesi" />

            <div className="max-w-3xl space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow="Fasilitas lab"
                    title="Sesi"
                    description="Empat sesi tetap berlaku untuk semua lab. Jam boleh diubah, tapi sesi tidak boleh tumpang tindih."
                />

                <div className="space-y-3">
                    {sesi.map((s) => (
                        <Form
                            key={s.id}
                            {...SesiController.update.form(s.id)}
                            options={{ preserveScroll: true }}
                            className="flex flex-wrap items-end gap-4 rounded-3xl bg-white p-6 shadow-sm"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="w-20 font-medium">
                                        {s.nama}
                                    </div>
                                    <div className="grid gap-1">
                                        <Label htmlFor={`mulai-${s.id}`}>
                                            Mulai
                                        </Label>
                                        <Input
                                            id={`mulai-${s.id}`}
                                            name="jam_mulai"
                                            type="time"
                                            required
                                            defaultValue={s.jam_mulai.slice(
                                                0,
                                                5,
                                            )}
                                        />
                                    </div>
                                    <div className="grid gap-1">
                                        <Label htmlFor={`selesai-${s.id}`}>
                                            Selesai
                                        </Label>
                                        <Input
                                            id={`selesai-${s.id}`}
                                            name="jam_selesai"
                                            type="time"
                                            required
                                            defaultValue={s.jam_selesai.slice(
                                                0,
                                                5,
                                            )}
                                        />
                                    </div>
                                    <Button
                                        variant="outline"
                                        disabled={processing}
                                    >
                                        Simpan
                                    </Button>
                                    <InputError
                                        className="basis-full"
                                        message={
                                            errors.jam_mulai ??
                                            errors.jam_selesai
                                        }
                                    />
                                </>
                            )}
                        </Form>
                    ))}
                </div>
            </div>
        </>
    );
}

SesiPage.layout = {
    breadcrumbs: [{ title: 'Sesi', href: index() }],
};
