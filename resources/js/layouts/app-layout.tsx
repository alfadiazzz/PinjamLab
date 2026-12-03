import { usePage } from '@inertiajs/react';
import AppMahasiswaLayout from '@/layouts/app/app-mahasiswa-layout';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { Auth, BreadcrumbItem } from '@/types';

/** Admin memakai sidebar; mahasiswa memakai navbar atas + bottom nav. */
export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const { auth } = usePage<{ auth: Auth }>().props;

    if (auth.user?.peran === 'mahasiswa') {
        return <AppMahasiswaLayout>{children}</AppMahasiswaLayout>;
    }

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            {children}
        </AppLayoutTemplate>
    );
}
