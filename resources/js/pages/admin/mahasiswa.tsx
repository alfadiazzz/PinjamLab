import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import {
    FileUp,
    KeyRound,
    ShieldAlert,
    ShieldCheck,
    UserCheck,
    UserX,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import MahasiswaController from '@/actions/App/Http/Controllers/Admin/MahasiswaController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { StatusPil } from '@/components/status-pil';
import { Tabel, td } from '@/components/tabel';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { index, passwordAwal } from '@/routes/admin/mahasiswa';

type Mahasiswa = {
    id: number;
    nim: string;
    name: string;
    email: string;
    aktif: boolean;
    wajib_ganti_password: boolean;
    diblokir_sampai: string | null;
};

type Halaman = {
    data: Mahasiswa[];
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

type Ringkasan = {
    total: number;
    aktif: number;
    nonaktif: number;
    belumGantiPassword: number;
};

type HasilImpor = {
    dibuat: number;
    diperbarui: number;
    gagal: { baris: number; nim: string; alasan: string }[];
    jumlahPasswordAcak: number;
    tokenPasswordAcak: string | null;
};

type Flash = {
    hasilImpor?: HasilImpor;
    passwordBaru?: { nim: string; nama: string; password: string };
};

const inisial = (nama: string) =>
    nama
        .split(' ')
        .slice(0, 2)
        .map((k) => k[0])
        .join('')
        .toUpperCase();

function KartuAngka({
    label,
    nilai,
    ikon: Ikon,
    merah,
}: {
    label: string;
    nilai: number;
    ikon: typeof Users;
    merah?: boolean;
}) {
    return (
        <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <div>
                <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    {label}
                </p>
                <p
                    className={`mt-0.5 text-2xl font-extrabold ${merah ? 'text-status-merah' : 'text-navy'}`}
                >
                    {nilai.toLocaleString('id-ID')}
                </p>
            </div>
            <span
                className={`grid size-11 place-items-center rounded-xl ${merah ? 'bg-status-merah/10 text-status-merah' : 'bg-langit/25 text-biru'}`}
            >
                <Ikon className="size-5" />
            </span>
        </div>
    );
}

function DialogImpor() {
    const [buka, setBuka] = useState(false);

    return (
        <Dialog open={buka} onOpenChange={setBuka}>
            <DialogTrigger asChild>
                <Button>
                    <FileUp /> Impor Data Mahasiswa
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Impor Data Mahasiswa</DialogTitle>
                    <DialogDescription>
                        File .csv atau .xlsx dengan baris pertama{' '}
                        <code>nim, nama, email, password</code>. Kolom password
                        boleh kosong; sistem membuat password acak. Impor ulang
                        memperbarui nama dan email berdasarkan NIM.
                    </DialogDescription>
                </DialogHeader>
                <Form
                    {...MahasiswaController.impor.form()}
                    resetOnSuccess
                    onSuccess={() => setBuka(false)}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <label
                                htmlFor="file"
                                className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-biru-muda/50 bg-krem/50 px-4 py-8 text-center text-sm"
                            >
                                <FileUp className="size-8 text-biru" />
                                <span className="font-semibold">
                                    Pilih file .csv atau .xlsx
                                </span>
                                <span className="text-muted-foreground">
                                    Maksimal 2 MB
                                </span>
                                <Input
                                    id="file"
                                    name="file"
                                    type="file"
                                    accept=".csv,.xlsx"
                                    required
                                    className="mt-2 max-w-xs"
                                />
                            </label>
                            <InputError message={errors.file} />
                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => setBuka(false)}
                                >
                                    Batal
                                </Button>
                                <Button disabled={processing}>
                                    {processing
                                        ? 'Mengimpor…'
                                        : 'Impor Sekarang'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function HasilImporPanel({ hasil }: { hasil: HasilImpor }) {
    return (
        <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold">Hasil Impor Data Mahasiswa</h2>
            <div className="grid gap-3 sm:grid-cols-3">
                {(
                    [
                        ['Akun dibuat', hasil.dibuat, 'text-status-hijau'],
                        ['Diperbarui', hasil.diperbarui, 'text-biru'],
                        [
                            'Baris gagal',
                            hasil.gagal.length,
                            'text-status-merah',
                        ],
                    ] as const
                ).map(([label, nilai, warna]) => (
                    <div key={label} className="rounded-2xl bg-krem/60 p-4">
                        <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                            {label}
                        </p>
                        <p className={`text-2xl font-extrabold ${warna}`}>
                            {nilai}
                        </p>
                    </div>
                ))}
            </div>
            {hasil.gagal.length > 0 && (
                <Tabel
                    kepala={['Baris', 'NIM', 'Alasan']}
                    kosong=""
                    jumlah={hasil.gagal.length}
                >
                    {hasil.gagal.map((g) => (
                        <tr key={g.baris}>
                            <td className={td}>{g.baris}</td>
                            <td className={`${td} font-mono`}>
                                {g.nim || '—'}
                            </td>
                            <td className={`${td} text-status-merah`}>
                                {g.alasan}
                            </td>
                        </tr>
                    ))}
                </Tabel>
            )}
            {hasil.tokenPasswordAcak && (
                <div className="flex items-start gap-3 rounded-2xl border border-status-kuning/40 bg-status-kuning/10 p-4 text-sm">
                    <ShieldAlert className="mt-0.5 size-5 shrink-0 text-status-kuning" />
                    <p>
                        {hasil.jumlahPasswordAcak} akun mendapat password acak.{' '}
                        <a
                            href={passwordAwal(hasil.tokenPasswordAcak).url}
                            className="font-semibold text-biru underline"
                        >
                            Unduh daftar password awal (.csv)
                        </a>
                        . Tautan ini hanya bisa dipakai{' '}
                        <strong>satu kali</strong> dan berlaku 1 jam.
                    </p>
                </div>
            )}
        </section>
    );
}

export default function MahasiswaPage({
    mahasiswa,
    ringkasan,
}: {
    mahasiswa: Halaman;
    ringkasan: Ringkasan;
}) {
    const flash = usePage().flash as Flash;

    return (
        <>
            <Head title="Kelola Data Mahasiswa" />

            <div className="space-y-6 p-6 md:p-8">
                <Heading
                    eyebrow="Direktori mahasiswa"
                    title="Kelola Data Mahasiswa"
                    description="Akun mahasiswa dibuat dari file impor. Admin bisa menonaktifkan akun dan mereset password."
                    aksi={<DialogImpor />}
                />

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <KartuAngka
                        label="Total mahasiswa"
                        nilai={ringkasan.total}
                        ikon={Users}
                    />
                    <KartuAngka
                        label="Akun aktif"
                        nilai={ringkasan.aktif}
                        ikon={UserCheck}
                    />
                    <KartuAngka
                        label="Nonaktif"
                        nilai={ringkasan.nonaktif}
                        ikon={UserX}
                        merah
                    />
                    <KartuAngka
                        label="Belum ganti password"
                        nilai={ringkasan.belumGantiPassword}
                        ikon={ShieldCheck}
                    />
                </div>

                {flash.hasilImpor && (
                    <HasilImporPanel hasil={flash.hasilImpor} />
                )}

                {flash.passwordBaru && (
                    <div className="flex items-start gap-3 rounded-3xl border border-status-kuning/40 bg-white p-5 text-sm shadow-sm">
                        <KeyRound className="mt-0.5 size-5 shrink-0 text-status-kuning" />
                        <p>
                            Password <strong>{flash.passwordBaru.nama}</strong>{' '}
                            ({flash.passwordBaru.nim}) direset. Password baru:{' '}
                            <code className="rounded bg-krem px-1.5 py-0.5 font-semibold">
                                {flash.passwordBaru.password}
                            </code>
                            . Catat sekarang, password ini tidak ditampilkan
                            lagi. Mahasiswa wajib menggantinya saat login.
                        </p>
                    </div>
                )}

                <Tabel
                    kepala={[
                        'NIM',
                        'Nama mahasiswa',
                        'Email',
                        'Status akun',
                        { teks: 'Aksi', kanan: true },
                    ]}
                    kosong="Belum ada mahasiswa. Impor file untuk membuat akun."
                    jumlah={mahasiswa.data.length}
                    kaki={
                        mahasiswa.total > 0 && (
                            <nav
                                aria-label="Halaman data mahasiswa"
                                className="flex items-center justify-between text-sm"
                            >
                                <span className="text-muted-foreground">
                                    Menampilkan{' '}
                                    <strong className="text-navy">
                                        {mahasiswa.from}–{mahasiswa.to}
                                    </strong>{' '}
                                    dari{' '}
                                    <strong className="text-navy">
                                        {mahasiswa.total.toLocaleString(
                                            'id-ID',
                                        )}
                                    </strong>{' '}
                                    mahasiswa
                                </span>
                                <span className="flex gap-2">
                                    {mahasiswa.prev_page_url && (
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                        >
                                            <Link
                                                href={mahasiswa.prev_page_url}
                                                preserveScroll
                                            >
                                                ← Sebelumnya
                                            </Link>
                                        </Button>
                                    )}
                                    {mahasiswa.next_page_url && (
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                        >
                                            <Link
                                                href={mahasiswa.next_page_url}
                                                preserveScroll
                                            >
                                                Berikutnya →
                                            </Link>
                                        </Button>
                                    )}
                                </span>
                            </nav>
                        )
                    }
                >
                    {mahasiswa.data.map((m) => (
                        <tr
                            key={m.id}
                            className="transition-colors hover:bg-krem/40"
                        >
                            <td className={td}>
                                <span className="rounded-md bg-langit/20 px-2 py-0.5 font-mono text-xs font-bold text-biru">
                                    {m.nim}
                                </span>
                            </td>
                            <td className={td}>
                                <div className="flex items-center gap-3">
                                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-langit/30 text-xs font-bold text-biru">
                                        {inisial(m.name)}
                                    </span>
                                    <span className="font-semibold">
                                        {m.name}
                                    </span>
                                </div>
                            </td>
                            <td className={`${td} text-muted-foreground`}>
                                {m.email}
                            </td>
                            <td className={`${td} space-x-1`}>
                                <StatusPil warna={m.aktif ? 'hijau' : 'merah'}>
                                    {m.aktif ? 'Aktif' : 'Nonaktif'}
                                </StatusPil>
                                {m.diblokir_sampai &&
                                    new Date(m.diblokir_sampai) >
                                        new Date() && (
                                        <StatusPil warna="merah">
                                            Diblokir s.d.{' '}
                                            {new Date(
                                                m.diblokir_sampai,
                                            ).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'short',
                                            })}
                                        </StatusPil>
                                    )}
                                {m.wajib_ganti_password && (
                                    <StatusPil warna="kuning">
                                        Belum ganti password
                                    </StatusPil>
                                )}
                            </td>
                            <td
                                className={`${td} text-right whitespace-nowrap`}
                            >
                                <div className="inline-flex gap-1.5">
                                    <Button
                                        size="sm"
                                        variant={
                                            m.aktif ? 'outline' : 'default'
                                        }
                                        onClick={() =>
                                            router.patch(
                                                MahasiswaController.status(m.id)
                                                    .url,
                                                { aktif: !m.aktif },
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        {m.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                                    </Button>
                                    {m.diblokir_sampai &&
                                        new Date(m.diblokir_sampai) >
                                            new Date() && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => {
                                                    const catatan = prompt(
                                                        `Catatan pencabutan blokir ${m.name} (${m.nim}):`,
                                                    );

                                                    if (catatan?.trim()) {
                                                        router.post(
                                                            MahasiswaController.cabutBlokir(
                                                                m.id,
                                                            ).url,
                                                            { catatan },
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        );
                                                    }
                                                }}
                                            >
                                                Cabut Blokir
                                            </Button>
                                        )}
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        title="Reset password"
                                        onClick={() =>
                                            confirm(
                                                `Reset password ${m.name} (${m.nim})?`,
                                            ) &&
                                            router.post(
                                                MahasiswaController.resetPassword(
                                                    m.id,
                                                ).url,
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        <KeyRound /> Reset
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </Tabel>
            </div>
        </>
    );
}

MahasiswaPage.layout = {
    breadcrumbs: [{ title: 'Mahasiswa', href: index() }],
};
