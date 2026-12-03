import { Link } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

/** Kartu kaca (glassmorphism) di atas render 3D pintu masuk Gedung FILKOM. */
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-krem p-4 text-navy sm:p-6">
            <div aria-hidden className="absolute inset-0">
                <img
                    src="/images/auth/pintu-masuk.jpg"
                    alt=""
                    className="size-full object-cover"
                />
                <div className="absolute inset-0 bg-[#0d1d2c]/10 mix-blend-multiply" />
            </div>
            <div
                aria-hidden
                className="pointer-events-none absolute -top-24 -left-20 size-96 rounded-full bg-langit opacity-70 blur-3xl"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute top-1/2 -right-24 size-[30rem] -translate-y-1/2 rounded-full bg-krem opacity-75 blur-3xl"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -bottom-24 left-1/3 size-80 rounded-full bg-langit opacity-65 blur-3xl"
            />

            <div className="relative z-10 w-full max-w-md rounded-[28px] border border-white/50 bg-white/30 p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_20px_50px_rgba(27,42,58,0.25)] backdrop-blur-[24px] md:p-10">
                <Link href={home()} className="mb-6 flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-xl bg-biru text-xl font-extrabold text-white shadow-md shadow-biru/25">
                        <span>
                            P<span className="text-langit">.</span>
                        </span>
                    </span>
                    <span className="flex flex-col">
                        <span className="text-xl leading-tight font-bold tracking-tight">
                            PinjamLab
                        </span>
                        <span className="text-[11px] font-bold tracking-[0.14em] text-biru uppercase">
                            Fakultas Ilmu Komputer
                        </span>
                    </span>
                </Link>

                <div className="mb-6">
                    <h1 className="text-2xl font-bold tracking-tight">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1.5 text-sm leading-relaxed font-medium">
                            {description}
                        </p>
                    )}
                </div>

                {children}
            </div>
        </main>
    );
}
