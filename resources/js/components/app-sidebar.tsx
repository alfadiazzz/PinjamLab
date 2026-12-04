import { Link, usePage } from '@inertiajs/react';
import {
    CalendarCheck,
    CalendarDays,
    CalendarOff,
    ClipboardList,
    ClipboardX,
    Clock,
    LayoutGrid,
    Monitor,
    Settings2,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { index as jadwalRutin } from '@/routes/admin/jadwal-rutin';
import { hariIni } from '@/routes/admin';
import { index as kalender } from '@/routes/admin/kalender';
import { index as lab } from '@/routes/admin/lab';
import { index as mahasiswa } from '@/routes/admin/mahasiswa';
import { index as pembatalan } from '@/routes/admin/pembatalan';
import { index as pengajuan } from '@/routes/admin/pengajuan';
import { edit as pengaturan } from '@/routes/admin/pengaturan';
import { index as sesi } from '@/routes/admin/sesi';
import type { Auth, NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Beranda',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Hari Ini',
        href: hariIni(),
        icon: CalendarCheck,
    },
    {
        title: 'Pengajuan',
        href: pengajuan(),
        icon: ClipboardList,
    },
    {
        title: 'Pembatalan',
        href: pembatalan(),
        icon: ClipboardX,
    },
    {
        title: 'Mahasiswa',
        href: mahasiswa(),
        icon: Users,
    },
    {
        title: 'Lab',
        href: lab(),
        icon: Monitor,
    },
    {
        title: 'Sesi',
        href: sesi(),
        icon: Clock,
    },
    {
        title: 'Jadwal Rutin',
        href: jadwalRutin(),
        icon: CalendarDays,
    },
    {
        title: 'Penutupan & Libur',
        href: kalender(),
        icon: CalendarOff,
    },
];

const sistemNavItems: NavItem[] = [
    {
        title: 'Pengaturan',
        href: pengaturan(),
        icon: Settings2,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const admin = auth.user.peran === 'admin';

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain
                    label="Navigasi Utama"
                    items={
                        admin
                            ? [...mainNavItems, ...adminNavItems]
                            : mainNavItems
                    }
                />
                {admin && <NavMain label="Sistem" items={sistemNavItems} />}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
