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

/** Kolom waktu yang dibutuhkan untuk menggambar tahapan pengajuan. */
export type JejakPengajuan = {
    status: StatusPeminjaman;
    created_at: string;
    ditinjau_pada: string | null;
    disetujui_pada: string | null;
    ditolak_pada: string | null;
    dibatalkan_pada: string | null;
    kedaluwarsa_pada: string | null;
    selesai_pada: string | null;
    tidak_hadir_pada: string | null;
};

/** Tahapan normal; status lain menggantikan langkah terakhir yang dicapai. */
export function tahapanPengajuan(p: JejakPengajuan) {
    const langkah = [
        { label: 'Menunggu', waktu: waktu(p.created_at) },
        { label: 'Ditinjau', waktu: waktu(p.ditinjau_pada) },
        { label: 'Disetujui', waktu: waktu(p.disetujui_pada) },
        {
            label: p.status === 'tidak_hadir' ? 'Tidak Hadir' : 'Selesai',
            waktu: waktu(p.selesai_pada ?? p.tidak_hadir_pada),
        },
    ];
    const berhenti: Partial<Record<StatusPeminjaman, [number, string | null]>> =
        {
            ditolak: [2, p.ditolak_pada],
            dibatalkan: [
                p.disetujui_pada ? 3 : p.ditinjau_pada ? 2 : 1,
                p.dibatalkan_pada,
            ],
            kedaluwarsa: [p.ditinjau_pada ? 2 : 1, p.kedaluwarsa_pada],
        };
    const capai: Record<string, number> = {
        menunggu: 0,
        ditinjau: 1,
        disetujui: 2,
        pembatalan_diajukan: 2,
        selesai: 3,
        tidak_hadir: 3,
    };
    const henti = berhenti[p.status];

    if (henti) {
        langkah[henti[0]] = {
            label: STATUS_PEMINJAMAN[p.status].label,
            waktu: waktu(henti[1]),
        };

        return {
            langkah: langkah.slice(0, henti[0] + 1),
            sampai: henti[0],
            gagal: true,
        };
    }

    return {
        langkah,
        sampai: capai[p.status],
        gagal: p.status === 'tidak_hadir',
    };
}
