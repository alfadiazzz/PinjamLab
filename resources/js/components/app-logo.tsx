import { usePage } from '@inertiajs/react';
import type { Auth } from '@/types';

export default function AppLogo() {
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-sidebar-primary text-lg font-extrabold text-sidebar-primary-foreground shadow-sm">
                P<span className="text-langit">.</span>
            </div>
            <div className="ml-1 grid flex-1 text-left">
                <span className="truncate text-base leading-tight font-bold text-biru">
                    PinjamLab
                </span>
                <span className="truncate text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                    {auth.user?.peran === 'admin'
                        ? 'Admin Portal'
                        : 'Mahasiswa'}
                </span>
            </div>
        </>
    );
}
