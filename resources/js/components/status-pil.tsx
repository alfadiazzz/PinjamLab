import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const WARNA = {
    hijau: 'bg-status-hijau/12 text-status-hijau [&>i]:bg-status-hijau',
    kuning: 'bg-status-kuning/15 text-[#9a6b12] [&>i]:bg-status-kuning',
    langit: 'bg-langit/30 text-navy [&>i]:bg-biru',
    oranye: 'bg-status-oranye/12 text-status-oranye [&>i]:bg-status-oranye',
    merah: 'bg-status-merah/12 text-status-merah [&>i]:bg-status-merah',
    abu: 'bg-status-abu/20 text-navy/70 [&>i]:bg-status-abu',
    navy: 'bg-navy text-white [&>i]:bg-white',
} as const;

/** Pil status bertitik; warna mengikuti tabel warna status di CLAUDE.md. */
export function StatusPil({
    warna,
    children,
}: {
    warna: keyof typeof WARNA;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
                WARNA[warna],
            )}
        >
            <i className="size-1.5 rounded-full" />
            {children}
        </span>
    );
}
