import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Ban,
    Bell,
    ClipboardList,
    ClipboardX,
    Inbox,
    ShieldCheck,
} from 'lucide-react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { waktu } from '@/lib/peminjaman';
import { cn } from '@/lib/utils';
import { baca, bacaSemua, index } from '@/routes/notifikasi';

type Notifikasi = {
    id: string;
    type: string;
    data: { judul: string; pesan: string; url?: string };
    read_at: string | null;
    created_at: string;
};

type Halaman = {
    data: Notifikasi[];
    prev_page_url: string | null;
    next_page_url: string | null;
};

const IKON: Record<string, { ikon: typeof Bell; warna: string }> = {
    StatusPengajuanBerubah: {
        ikon: ClipboardList,
        warna: 'bg-langit/30 text-biru',
    },
    AkunDiblokir: { ikon: Ban, warna: 'bg-status-merah/10 text-status-merah' },
    BlokirDicabut: {
        ikon: ShieldCheck,
        warna: 'bg-status-hijau/15 text-status-hijau',
    },
    PengajuanBaru: {
        ikon: Inbox,
        warna: 'bg-status-kuning/15 text-status-kuning',
    },
    PembatalanBaru: {
        ikon: ClipboardX,
        warna: 'bg-status-oranye/15 text-status-oranye',
    },
};

export default function NotifikasiPage({
    notifikasi,
}: {
    notifikasi: Halaman;
}) {
    const { auth, notifikasiBelumDibaca } = usePage().props;

    return (
        <>
            <Head title="Notifikasi" />
            <div
                className={cn(
                    'mx-auto max-w-3xl space-y-5',
                    auth.user.peran === 'admin' && 'p-6 md:p-8',
                )}
            >
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <Heading
                        eyebrow={`${notifikasiBelumDibaca} belum dibaca`}
                        title="Notifikasi"
                    />
                    {notifikasiBelumDibaca > 0 && (
                        <Button
                            variant="outline"
                            onClick={() =>
                                router.post(
                                    bacaSemua.url(),
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                        >
                            Tandai semua dibaca
                        </Button>
                    )}
                </div>

                {notifikasi.data.length === 0 && (
                    <p className="rounded-3xl bg-white p-10 text-center text-sm text-navy/60 shadow-sm">
                        Belum ada notifikasi.
                    </p>
                )}

                <ul className="space-y-2">
                    {notifikasi.data.map((n) => {
                        const jenis =
                            IKON[n.type.split('\\').pop() ?? ''] ??
                            IKON.StatusPengajuanBerubah;

                        return (
                            <li key={n.id}>
                                <button
                                    type="button"
                                    onClick={() => router.post(baca.url(n.id))}
                                    className={cn(
                                        'flex w-full items-start gap-3 rounded-3xl p-4 text-left shadow-sm transition-colors',
                                        n.read_at
                                            ? 'bg-white/60 hover:bg-white'
                                            : 'bg-white ring-2 ring-langit/60 hover:bg-langit/10',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'grid size-10 shrink-0 place-items-center rounded-2xl',
                                            jenis.warna,
                                        )}
                                    >
                                        <jenis.ikon className="size-5" />
                                    </span>
                                    <span className="flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="font-bold">
                                                {n.data.judul}
                                            </span>
                                            <span className="shrink-0 text-xs text-navy/50">
                                                {waktu(n.created_at)}
                                            </span>
                                        </span>
                                        <span className="mt-0.5 block text-sm text-navy/70">
                                            {n.data.pesan}
                                        </span>
                                    </span>
                                    {!n.read_at && (
                                        <>
                                            <span className="sr-only">
                                                Belum dibaca
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className="mt-1.5 size-2.5 shrink-0 rounded-full bg-biru"
                                            />
                                        </>
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>

                {(notifikasi.prev_page_url || notifikasi.next_page_url) && (
                    <nav
                        aria-label="Paginasi notifikasi"
                        className="flex justify-between"
                    >
                        {notifikasi.prev_page_url ? (
                            <Button asChild variant="outline" size="sm">
                                <Link href={notifikasi.prev_page_url}>
                                    ← Lebih baru
                                </Link>
                            </Button>
                        ) : (
                            <span />
                        )}
                        {notifikasi.next_page_url && (
                            <Button asChild variant="outline" size="sm">
                                <Link href={notifikasi.next_page_url}>
                                    Lebih lama →
                                </Link>
                            </Button>
                        )}
                    </nav>
                )}
            </div>
        </>
    );
}

NotifikasiPage.layout = {
    breadcrumbs: [{ title: 'Notifikasi', href: index() }],
};
