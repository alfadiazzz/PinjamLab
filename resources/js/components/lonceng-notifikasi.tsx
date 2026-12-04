import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { index as notifikasi } from '@/routes/notifikasi';

/** Tombol lonceng dengan jumlah notifikasi belum dibaca. */
export function LoncengNotifikasi({ className }: { className?: string }) {
    const jumlah = usePage().props.notifikasiBelumDibaca;

    return (
        <Link
            href={notifikasi()}
            aria-label={`Notifikasi, ${jumlah} belum dibaca`}
            className={cn(
                'relative grid size-10 place-items-center rounded-full bg-white text-biru shadow-sm transition-colors hover:bg-langit/30',
                className,
            )}
        >
            <Bell className="size-5" />
            {jumlah > 0 && <Badge jumlah={jumlah} />}
        </Link>
    );
}

export function Badge({ jumlah }: { jumlah: number }) {
    return (
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-status-merah px-1 text-[10px] font-bold text-white">
            {jumlah > 9 ? '9+' : jumlah}
        </span>
    );
}
