import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

export type InfoBlokir = {
    sampai: string;
    alasan: string | null;
};

export function BannerBlokir({
    blokir,
    className,
}: {
    blokir: InfoBlokir;
    className?: string;
}) {
    const sampai = new Date(blokir.sampai.replace(' ', 'T'));

    return (
        <section
            role="alert"
            className={cn(
                'flex gap-4 rounded-3xl bg-status-merah/10 p-6 ring-1 ring-status-merah/20 sm:p-8',
                className,
            )}
        >
            <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-2xl bg-status-merah text-white"
            >
                <Lock className="size-6" />
            </span>
            <div className="space-y-2">
                <p className="text-xs font-bold tracking-widest text-[#B32D2D] uppercase">
                    Sanksi aktif
                </p>
                <p className="text-2xl font-extrabold tracking-tight">
                    Akunmu diblokir sampai{' '}
                    {sampai.toLocaleDateString('id-ID', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                    })}
                    , pukul{' '}
                    {sampai
                        .toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                        })
                        .replace(':', '.')}
                </p>
                {blokir.alasan && (
                    <p className="text-sm">
                        <strong>Alasan:</strong> {blokir.alasan}
                    </p>
                )}
                <p className="text-sm text-navy/70">
                    Selama diblokir kamu tidak bisa mengajukan peminjaman atau
                    dicantumkan sebagai anggota. Peminjaman yang sudah berjalan
                    tetap berlaku. Ada alasan darurat? Hubungi admin lab.
                </p>
            </div>
        </section>
    );
}
