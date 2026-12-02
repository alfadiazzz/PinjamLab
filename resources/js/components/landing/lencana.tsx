const WARNA = {
    Kosong: 'bg-status-hijau',
    Disetujui: 'bg-status-hijau',
    Diajukan: 'bg-status-kuning',
    Menunggu: 'bg-status-kuning',
    Ditinjau: 'bg-langit',
    Dipinjam: 'bg-status-oranye',
    Terpakai: 'bg-status-abu',
    Selesai: 'bg-navy',
} as const;

/** Lencana status: titik berwarna + teks navy, supaya tetap terbaca di semua warna status. */
export function Lencana({ status }: { status: keyof typeof WARNA }) {
    return (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-navy ring-1 ring-navy/10">
            <span className={`size-2 rounded-full ${WARNA[status]}`} />
            {status}
        </span>
    );
}
