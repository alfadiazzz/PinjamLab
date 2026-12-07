import { Form, Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, FileUp, Plus, Send, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import PengajuanController from '@/actions/App/Http/Controllers/Mahasiswa/PengajuanController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { dariInputTanggal } from '@/lib/hari-kerja';
import { jadwal } from '@/routes';
import type { Auth } from '@/types';

type Sesi = {
    id: number;
    nama: string;
    jam_mulai: string;
    jam_selesai: string;
};

type Props = {
    lab: { id: number; nama: string; kapasitas: number };
    tanggal: string;
    sesi: Sesi[];
    maksSuratMb: number;
};

const jam = (j: string) => j.slice(0, 5).replace(':', '.');

function Bagian({
    nomor,
    judul,
    keterangan,
    children,
}: {
    nomor: number;
    judul: string;
    keterangan: string;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
            <p className="text-[11px] font-bold tracking-[0.14em] text-biru-muda uppercase">
                Langkah {nomor}
            </p>
            <h2 className="text-xl font-bold">{judul}</h2>
            <p className="mb-4 text-sm text-navy/70">{keterangan}</p>
            {children}
        </section>
    );
}

export default function BuatPengajuan({
    lab,
    tanggal,
    sesi,
    maksSuratMb,
}: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const [anggota, setAnggota] = useState<string[]>([]);
    const [nim, setNim] = useState('');
    const [namaSurat, setNamaSurat] = useState<string | null>(null);

    const tambah = () => {
        const baru = nim.trim();

        if (baru && baru !== auth.user.nim && !anggota.includes(baru)) {
            setAnggota([...anggota, baru]);
        }

        setNim('');
    };

    const tanggalTeks = dariInputTanggal(tanggal).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    const jumlah = anggota.length + 1;

    return (
        <>
            <Head title="Ajukan Peminjaman" />

            <Link
                href={jadwal({ query: { lab: lab.id, minggu: tanggal } })}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-biru hover:underline"
            >
                <ArrowLeft className="size-4" /> Kembali ke jadwal
            </Link>

            <header className="pb-6">
                <p className="text-[11px] font-bold tracking-[0.14em] text-biru-muda uppercase">
                    Ajukan Peminjaman
                </p>
                <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight">
                    Lengkapi Pengajuan,
                    <br />
                    <span className="text-biru">Sesi Langsung Terkunci.</span>
                </h1>
            </header>

            <Form
                {...PengajuanController.store.form()}
                className="grid gap-6 lg:grid-cols-[320px_1fr]"
            >
                {({ errors, processing }) => (
                    <>
                        <aside className="h-fit rounded-3xl bg-navy p-6 text-white shadow-card lg:sticky lg:top-28">
                            <p className="text-[11px] font-bold tracking-[0.14em] text-langit uppercase">
                                Ringkasan Sesi
                            </p>
                            <dl className="mt-4 space-y-3 text-sm">
                                <div>
                                    <dt className="text-white/60">Lab</dt>
                                    <dd className="text-base font-bold">
                                        {lab.nama}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-white/60">Tanggal</dt>
                                    <dd className="font-semibold">
                                        {tanggalTeks}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-white/60">Sesi</dt>
                                    {sesi.map((s) => (
                                        <dd
                                            key={s.id}
                                            className="font-semibold"
                                        >
                                            {s.nama} · {jam(s.jam_mulai)}–
                                            {jam(s.jam_selesai)}
                                        </dd>
                                    ))}
                                </div>
                                <div>
                                    <dt className="text-white/60">Anggota</dt>
                                    <dd className="font-semibold">
                                        {jumlah} / {lab.kapasitas} orang
                                    </dd>
                                </div>
                            </dl>
                            <InputError
                                message={errors.sesi ?? errors.tanggal}
                                className="mt-4 rounded-xl bg-white p-3"
                            />
                            <input type="hidden" name="lab_id" value={lab.id} />
                            <input
                                type="hidden"
                                name="tanggal"
                                value={tanggal}
                            />
                            {sesi.map((s) => (
                                <input
                                    key={s.id}
                                    type="hidden"
                                    name="sesi[]"
                                    value={s.id}
                                />
                            ))}
                        </aside>

                        <div className="space-y-5">
                            {errors.pengaju && (
                                <p className="rounded-2xl bg-status-merah/10 p-4 text-sm font-semibold text-status-merah">
                                    {errors.pengaju}
                                </p>
                            )}

                            <Bagian
                                nomor={1}
                                judul="Keperluan"
                                keterangan="Jelaskan singkat untuk apa lab dipakai."
                            >
                                <label htmlFor="keperluan" className="sr-only">
                                    Keperluan peminjaman
                                </label>
                                <textarea
                                    id="keperluan"
                                    name="keperluan"
                                    required
                                    maxLength={1000}
                                    rows={3}
                                    aria-invalid={Boolean(errors.keperluan)}
                                    aria-describedby={
                                        errors.keperluan
                                            ? 'error-keperluan'
                                            : undefined
                                    }
                                    placeholder="Contoh: latihan lomba pemrograman tim HMIF"
                                    className="w-full rounded-2xl border border-input bg-white px-4 py-3 text-sm shadow-xs outline-none focus-visible:border-biru focus-visible:ring-[3px] focus-visible:ring-biru/30"
                                />
                                <InputError
                                    id="error-keperluan"
                                    message={errors.keperluan}
                                />
                            </Bagian>

                            <Bagian
                                nomor={2}
                                judul="Anggota"
                                keterangan={`Kamu otomatis ikut sebagai penanggung jawab. Tambahkan NIM anggota lain (maksimal ${lab.kapasitas} orang termasuk kamu).`}
                            >
                                <div className="mb-3 flex items-center gap-3 rounded-2xl border border-langit/60 bg-langit/15 p-3">
                                    <span className="flex size-10 items-center justify-center rounded-full bg-biru text-white">
                                        <UserRound className="size-5" />
                                    </span>
                                    <div>
                                        <p className="font-bold">
                                            {auth.user.name}{' '}
                                            <span className="ml-1 rounded-full bg-biru px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                                Pengaju
                                            </span>
                                        </p>
                                        <p className="text-xs text-navy/60">
                                            NIM {auth.user.nim}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <Input
                                        value={nim}
                                        onChange={(e) => setNim(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                tambah();
                                            }
                                        }}
                                        inputMode="numeric"
                                        placeholder="NIM anggota, contoh: 235150200111001"
                                        aria-label="NIM anggota"
                                    />
                                    <Button
                                        type="button"
                                        onClick={tambah}
                                        disabled={jumlah >= lab.kapasitas}
                                    >
                                        <Plus /> Tambah
                                    </Button>
                                </div>

                                {anggota.length > 0 && (
                                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                                        {anggota.map((n) => (
                                            <li
                                                key={n}
                                                className="flex items-center justify-between rounded-2xl border border-border bg-white px-4 py-2.5 text-sm font-semibold"
                                            >
                                                NIM {n}
                                                <input
                                                    type="hidden"
                                                    name="anggota[]"
                                                    value={n}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setAnggota(
                                                            anggota.filter(
                                                                (x) => x !== n,
                                                            ),
                                                        )
                                                    }
                                                    aria-label={`Hapus ${n}`}
                                                    className="rounded-full p-1 text-navy/50 hover:bg-krem hover:text-navy"
                                                >
                                                    <X className="size-4" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <InputError
                                    message={errors.anggota}
                                    className="mt-2"
                                />
                            </Bagian>

                            <Bagian
                                nomor={3}
                                judul="Surat BEM"
                                keterangan="Wajib untuk semua keperluan dan harus mencakup semua anggota."
                            >
                                <label
                                    htmlFor="surat"
                                    className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-biru-muda/50 bg-krem/50 px-4 py-8 text-center text-sm focus-within:border-biru focus-within:ring-[3px] focus-within:ring-biru/30"
                                >
                                    <FileUp className="size-8 text-biru" />
                                    <span className="font-semibold">
                                        {namaSurat ?? 'Pilih file surat BEM'}
                                    </span>
                                    <span className="text-navy/60">
                                        PDF, JPG, atau PNG · maksimal{' '}
                                        {maksSuratMb} MB
                                    </span>
                                    <input
                                        id="surat"
                                        name="surat"
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        required
                                        className="sr-only"
                                        onChange={(e) =>
                                            setNamaSurat(
                                                e.target.files?.[0]?.name ??
                                                    null,
                                            )
                                        }
                                    />
                                </label>
                                <InputError
                                    message={errors.surat}
                                    className="mt-2"
                                />
                            </Bagian>

                            <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
                                <p className="text-sm text-navy/60">
                                    Sesi dikunci untukmu begitu pengajuan
                                    terkirim.
                                </p>
                                <Button size="lg" disabled={processing}>
                                    <Send />{' '}
                                    {processing
                                        ? 'Mengirim…'
                                        : 'Kirim Pengajuan'}
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}
