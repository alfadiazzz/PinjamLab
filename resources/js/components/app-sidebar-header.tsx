import { CalendarDays } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { LoncengNotifikasi } from '@/components/lonceng-notifikasi';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

const hariIni = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 bg-background/85 px-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl md:px-8">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-biru-muda shadow-sm md:flex">
                    <CalendarDays className="size-4" />
                    <span>{hariIni}</span>
                </div>
                <LoncengNotifikasi />
            </div>
        </header>
    );
}
