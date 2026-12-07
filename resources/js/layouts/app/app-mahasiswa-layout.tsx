import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    CalendarDays,
    ChevronDown,
    ClipboardList,
    Home,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge, LoncengNotifikasi } from '@/components/lonceng-notifikasi';
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard, jadwal } from '@/routes';
import { index as notifikasi } from '@/routes/notifikasi';
import { index as pengajuan } from '@/routes/pengajuan';
import type { Auth } from '@/types';

const MENU = [
    { judul: 'Beranda', href: dashboard(), ikon: Home },
    { judul: 'Jadwal Lab', href: jadwal(), ikon: CalendarDays },
    { judul: 'Pengajuan', href: pengajuan(), ikon: ClipboardList },
];
// Di HP notifikasi menjadi menu keempat; di layar lebar berupa lonceng.
const MENU_HP = [
    ...MENU,
    { judul: 'Notifikasi', href: notifikasi(), ikon: Bell },
];

/** Kerangka halaman mahasiswa: navbar pil mengambang, adegan 3D samar di header, bottom nav di HP. */
export default function AppMahasiswaLayout({
    children,
}: {
    children: ReactNode;
}) {
    const { auth, notifikasiBelumDibaca } = usePage<{ auth: Auth }>().props;
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="relative min-h-svh bg-krem text-navy">
            <a
                href="#konten-utama"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                Lewati ke konten utama
            </a>
            <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)] bg-cover bg-center opacity-15"
                style={{
                    backgroundImage:
                        "url('/images/landing/filkom-gedung-a-blender-kiri.jpg')",
                }}
            />

            <header className="sticky top-0 z-40 px-4 pt-4 lg:px-10">
                <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 rounded-full bg-white/95 px-3 shadow-float backdrop-blur-md sm:px-5">
                    <Link
                        href={dashboard()}
                        className="flex items-center gap-2 text-lg font-extrabold tracking-tight"
                    >
                        <span className="flex size-9 items-center justify-center rounded-xl bg-biru text-white">
                            P<span className="text-langit">.</span>
                        </span>
                        Pinjam<span className="-ml-2 text-biru">Lab</span>
                    </Link>

                    <nav
                        aria-label="Navigasi utama"
                        className="hidden items-center gap-1 rounded-full bg-krem p-1 md:flex"
                    >
                        {MENU.map((m) => {
                            const aktif = isCurrentOrParentUrl(m.href);

                            return (
                                <Link
                                    key={m.judul}
                                    href={m.href}
                                    aria-current={aktif ? 'page' : undefined}
                                    className={cn(
                                        'rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors',
                                        aktif
                                            ? 'bg-biru text-white shadow-sm'
                                            : 'text-navy/70 hover:bg-white hover:text-navy',
                                    )}
                                >
                                    {m.judul}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2">
                        <LoncengNotifikasi className="hidden bg-krem md:grid" />
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                aria-label={`Menu akun ${auth.user.name}`}
                                className="flex items-center gap-2 rounded-full bg-krem py-1 pr-3 pl-1 text-left transition-colors hover:bg-langit/30"
                            >
                                <span
                                    aria-hidden="true"
                                    className="flex size-8 items-center justify-center rounded-full bg-biru text-sm font-bold text-white"
                                >
                                    {auth.user.name.charAt(0)}
                                </span>
                                <span className="hidden flex-col leading-tight lg:flex">
                                    <span className="text-sm font-semibold">
                                        {auth.user.name}
                                    </span>
                                    <span className="text-xs text-navy/70">
                                        {auth.user.nim}
                                    </span>
                                </span>
                                <ChevronDown
                                    aria-hidden="true"
                                    className="size-4 text-navy/70"
                                />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            <main
                id="konten-utama"
                className="relative mx-auto max-w-[1280px] px-4 pt-8 pb-28 md:pb-16 lg:px-10"
            >
                {children}
            </main>

            <nav
                aria-label="Navigasi bawah"
                className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-full bg-white/95 p-1.5 shadow-float backdrop-blur-md md:hidden"
            >
                {MENU_HP.map((m) => {
                    const aktif = isCurrentOrParentUrl(m.href);

                    return (
                        <Link
                            key={m.judul}
                            href={m.href}
                            aria-current={aktif ? 'page' : undefined}
                            className={cn(
                                'relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold',
                                aktif ? 'bg-biru text-white' : 'text-navy/70',
                            )}
                        >
                            <m.ikon aria-hidden="true" className="size-5" />
                            {m.judul}
                            {m.judul === 'Notifikasi' &&
                                notifikasiBelumDibaca > 0 && (
                                    <span className="absolute top-0 right-1/4">
                                        <Badge jumlah={notifikasiBelumDibaca} />
                                    </span>
                                )}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
