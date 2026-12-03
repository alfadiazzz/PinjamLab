import type { ReactNode } from 'react';

export default function Heading({
    title,
    description,
    eyebrow,
    aksi,
    variant = 'default',
}: {
    title: string;
    description?: string;
    eyebrow?: string;
    /** Tombol di kanan judul (mis. "Impor Data"). */
    aksi?: ReactNode;
    variant?: 'default' | 'small';
}) {
    if (variant === 'small') {
        return (
            <header>
                <h2 className="mb-0.5 text-base font-semibold">{title}</h2>
                {description && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </header>
        );
    }

    return (
        <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
                {eyebrow && (
                    <p className="mb-1 text-[11px] font-bold tracking-[0.14em] text-biru-muda uppercase">
                        {eyebrow}
                    </p>
                )}
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 max-w-3xl text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {aksi && (
                <div className="flex flex-wrap items-center gap-2">{aksi}</div>
            )}
        </header>
    );
}
