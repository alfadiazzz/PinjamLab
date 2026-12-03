import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import MahasiswaController from '@/actions/App/Http/Controllers/Admin/MahasiswaController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index, passwordAwal } from '@/routes/admin/mahasiswa';

type Mahasiswa = {
    id: number;
    nim: string;
    name: string;
    email: string;
    aktif: boolean;
    wajib_ganti_password: boolean;
};

type Halaman = {
    data: Mahasiswa[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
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

function HasilImporPanel({ hasil }: { hasil: HasilImpor }) {
    return (
        <Alert>
            <AlertTitle>
                Impor selesai: {hasil.dibuat} akun dibuat, {hasil.diperbarui}{' '}
                diperbarui, {hasil.gagal.length} baris gagal.
            </AlertTitle>
            <AlertDescription className="space-y-3">
                {hasil.tokenPasswordAcak && (
                    <p>
                        {hasil.jumlahPasswordAcak} akun mendapat password acak.{' '}
                        <a
                            href={passwordAwal(hasil.tokenPasswordAcak).url}
                            className="font-semibold underline"
                        >
                            Unduh daftar password awal (.csv)
                        </a>
                        . Tautan ini hanya bisa dipakai{' '}
                        <strong>satu kali</strong> dan berlaku 1 jam.
                    </p>
                )}
                {hasil.gagal.length > 0 && (
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b">
                                <th className="py-1 pr-4">Baris</th>
                                <th className="py-1 pr-4">NIM</th>
                                <th className="py-1">Alasan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {hasil.gagal.map((g) => (
                                <tr
                                    key={g.baris}
                                    className="border-b last:border-0"
                                >
                                    <td className="py-1 pr-4">{g.baris}</td>
                                    <td className="py-1 pr-4">
                                        {g.nim || '—'}
                                    </td>
                                    <td className="py-1">{g.alasan}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </AlertDescription>
        </Alert>
    );
}

export default function MahasiswaPage({ mahasiswa }: { mahasiswa: Halaman }) {
    const flash = usePage().flash as Flash;

    return (
        <>
            <Head title="Data Mahasiswa" />

            <div className="space-y-6 p-4">
                <Heading
                    title="Data Mahasiswa"
                    description="Akun mahasiswa dibuat dari file impor. Tidak ada pendaftaran mandiri."
                />

                <Form
                    {...MahasiswaController.impor.form()}
                    resetOnSuccess
                    className="flex flex-col gap-2 rounded-xl border p-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <label
                                htmlFor="file"
                                className="text-sm font-medium"
                            >
                                Impor file .csv atau .xlsx
                            </label>
                            <p className="text-sm text-muted-foreground">
                                Baris pertama:{' '}
                                <code>nim, nama, email, password</code>. Kolom
                                password boleh kosong; sistem membuat password
                                acak. Impor ulang memperbarui nama dan email
                                berdasarkan NIM.
                            </p>
                            <div className="flex flex-wrap items-center gap-3">
                                <Input
                                    id="file"
                                    name="file"
                                    type="file"
                                    accept=".csv,.xlsx"
                                    required
                                    className="max-w-sm"
                                />
                                <Button disabled={processing}>
                                    {processing ? 'Mengimpor…' : 'Impor'}
                                </Button>
                            </div>
                            <InputError message={errors.file} />
                        </>
                    )}
                </Form>

                {flash.hasilImpor && (
                    <HasilImporPanel hasil={flash.hasilImpor} />
                )}

                {flash.passwordBaru && (
                    <Alert>
                        <AlertTitle>
                            Password {flash.passwordBaru.nama} (
                            {flash.passwordBaru.nim}) direset
                        </AlertTitle>
                        <AlertDescription>
                            Password baru:{' '}
                            <code className="font-semibold">
                                {flash.passwordBaru.password}
                            </code>
                            . Catat sekarang, password ini tidak akan
                            ditampilkan lagi. Mahasiswa wajib menggantinya saat
                            login.
                        </AlertDescription>
                    </Alert>
                )}

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="px-4 py-2">NIM</th>
                                <th className="px-4 py-2">Nama</th>
                                <th className="px-4 py-2">Email</th>
                                <th className="px-4 py-2">Status</th>
                                <th className="px-4 py-2 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mahasiswa.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-6 text-center text-muted-foreground"
                                    >
                                        Belum ada mahasiswa. Impor file untuk
                                        membuat akun.
                                    </td>
                                </tr>
                            )}
                            {mahasiswa.data.map((m) => (
                                <tr
                                    key={m.id}
                                    className="border-b last:border-0"
                                >
                                    <td className="px-4 py-2 font-mono">
                                        {m.nim}
                                    </td>
                                    <td className="px-4 py-2">{m.name}</td>
                                    <td className="px-4 py-2">{m.email}</td>
                                    <td className="space-x-1 px-4 py-2">
                                        <Badge
                                            variant={
                                                m.aktif
                                                    ? 'secondary'
                                                    : 'destructive'
                                            }
                                        >
                                            {m.aktif ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                        {m.wajib_ganti_password && (
                                            <Badge variant="outline">
                                                Belum ganti password
                                            </Badge>
                                        )}
                                    </td>
                                    <td className="space-x-2 px-4 py-2 text-right whitespace-nowrap">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                router.patch(
                                                    MahasiswaController.status(
                                                        m.id,
                                                    ).url,
                                                    { aktif: !m.aktif },
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            {m.aktif
                                                ? 'Nonaktifkan'
                                                : 'Aktifkan'}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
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
                                            Reset password
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {mahasiswa.last_page > 1 && (
                    <nav
                        className="flex items-center justify-between text-sm"
                        aria-label="Halaman data mahasiswa"
                    >
                        <span className="text-muted-foreground">
                            Halaman {mahasiswa.current_page} dari{' '}
                            {mahasiswa.last_page} · {mahasiswa.total} mahasiswa
                        </span>
                        <span className="space-x-2">
                            {mahasiswa.prev_page_url && (
                                <Link
                                    href={mahasiswa.prev_page_url}
                                    preserveScroll
                                >
                                    ← Sebelumnya
                                </Link>
                            )}
                            {mahasiswa.next_page_url && (
                                <Link
                                    href={mahasiswa.next_page_url}
                                    preserveScroll
                                >
                                    Berikutnya →
                                </Link>
                            )}
                        </span>
                    </nav>
                )}
            </div>
        </>
    );
}

MahasiswaPage.layout = {
    breadcrumbs: [{ title: 'Data Mahasiswa', href: index() }],
};
