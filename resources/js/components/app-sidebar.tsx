import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    CalendarDays,
    CalendarOff,
    Clock,
    FolderGit2,
    LayoutGrid,
    Monitor,
    Settings2,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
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
import { index as kalender } from '@/routes/admin/kalender';
import { index as lab } from '@/routes/admin/lab';
import { index as mahasiswa } from '@/routes/admin/mahasiswa';
import { edit as pengaturan } from '@/routes/admin/pengaturan';
import { index as sesi } from '@/routes/admin/sesi';
import type { Auth, NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Data Mahasiswa',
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
    {
        title: 'Pengaturan',
        href: pengaturan(),
        icon: Settings2,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const items =
        auth.user.peran === 'admin'
            ? [...mainNavItems, ...adminNavItems]
            : mainNavItems;

    return (
        <Sidebar collapsible="icon" variant="inset">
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
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
