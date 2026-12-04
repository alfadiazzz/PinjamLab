import { dariInputTanggal } from '@/lib/hari-kerja';

export type StatusPeminjaman =
    | 'menunggu'
    | 'ditinjau'
    | 'disetujui'
    | 'ditolak'
    | 'kedaluwarsa'
    | 'pembatalan_diajukan'
    | 'dibatalkan'
    | 'selesai'
    | 'tidak_hadir';

export type SesiRingkas = {
    id: number;
    nama: string;
    jam_mulai: string;
    jam_selesai: string;
};

type Warna =
    | 'hijau'
    | 'kuning'
    | 'langit'
    | 'oranye'
    | 'merah'
    | 'abu'
    | 'navy';

/** Label dan warna status sesuai sistem desain. */
export const STATUS_PEMINJAMAN: Record<
    StatusPeminjaman,
    { label: string; warna: Warna }
> = {
    menunggu: { label: 'Menunggu', warna: 'kuning' },
    ditinjau: { label: 'Ditinjau', warna: 'langit' },
    disetujui: { label: 'Disetujui', warna: 'hijau' },
    ditolak: { label: 'Ditolak', warna: 'merah' },
    kedaluwarsa: { label: 'Kedaluwarsa', warna: 'abu' },
    pembatalan_diajukan: { label: 'Pembatalan diajukan', warna: 'kuning' },
    dibatalkan: { label: 'Dibatalkan', warna: 'abu' },
    selesai: { label: 'Selesai', warna: 'navy' },
    tidak_hadir: { label: 'Tidak Hadir', warna: 'merah' },
};

export const jam = (j: string) => j.slice(0, 5).replace(':', '.');

/** "Sesi 1–2 · 07.00–12.00" */
export function ringkasSesi(sesi: SesiRingkas[]): string {
    if (sesi.length === 0) {
        return '-';
    }

    const urut = [...sesi].sort((a, b) =>
        a.jam_mulai.localeCompare(b.jam_mulai),
    );
    const nama =
        urut.length === 1
            ? urut[0].nama
            : `${urut[0].nama}–${urut.at(-1)!.nama.replace(/\D+/g, '')}`;

    return `${nama} · ${jam(urut[0].jam_mulai)}–${jam(urut.at(-1)!.jam_selesai)}`;
}

/** Tanggal "Y-m-d" dari server. */
export function tanggalLengkap(t: string): string {
    return dariInputTanggal(t).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export function waktu(t: string | null): string | null {
    return t
        ? new Date(t).toLocaleString('id-ID', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
          })
        : null;
}
