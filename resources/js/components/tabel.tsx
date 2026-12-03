import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Tabel data admin: kartu putih, kepala kolom huruf kapital kecil (sesuai desain Stitch). */
export function Tabel({
    kepala,
    kosong,
    jumlah,
    kaki,
    children,
}: {
    kepala: (string | { teks: string; kanan?: boolean })[];
    kosong: string;
    jumlah: number;
    kaki?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="overflow-hidden rounded-3xl bg-white shadow-[0_12px_30px_-8px_rgba(70,130,169,0.12)]">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                    <thead>
                        <tr className="bg-krem/60 text-[11px] tracking-wider text-muted-foreground uppercase">
                            {kepala.map((k) => {
                                const { teks, kanan } =
                                    typeof k === 'string'
                                        ? { teks: k, kanan: false }
                                        : k;

                                return (
                                    <th
                                        key={teks}
                                        className={cn(
                                            'px-5 py-3.5 font-bold',
                                            kanan && 'text-right',
                                        )}
                                    >
                                        {teks}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {jumlah === 0 ? (
                            <tr>
                                <td
                                    colSpan={kepala.length}
                                    className="px-5 py-10 text-center text-muted-foreground"
                                >
                                    {kosong}
                                </td>
                            </tr>
                        ) : (
                            children
                        )}
                    </tbody>
                </table>
            </div>
            {kaki && (
                <div className="border-t border-border bg-krem/40 px-5 py-4">
                    {kaki}
                </div>
            )}
        </div>
    );
}

export const td = 'px-5 py-3';
