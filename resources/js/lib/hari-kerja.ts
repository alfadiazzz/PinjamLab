// Perkiraan untuk kalkulator landing page. Aturan resminya ditegakkan di server (App\Services\HariKerja).
export function tanggalPalingCepat(
    diajukan: Date,
    hariKerja: number,
    hariLibur: readonly string[] = [],
): Date {
    const liburSet = new Set(hariLibur);
    const tanggal = new Date(diajukan);
    let terhitung = 0;

    while (terhitung < hariKerja) {
        tanggal.setDate(tanggal.getDate() + 1);
        const hari = tanggal.getDay();

        if (
            hari !== 0 &&
            hari !== 6 &&
            !liburSet.has(keInputTanggal(tanggal))
        ) {
            terhitung++;
        }
    }

    return tanggal;
}

export function formatTanggal(tanggal: Date): string {
    return tanggal.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

/** "2026-11-30" → Date lokal (tanpa geser zona waktu). */
export function dariInputTanggal(nilai: string): Date {
    const [tahun, bulan, hari] = nilai.split('-').map(Number);

    return new Date(tahun, bulan - 1, hari);
}

export function keInputTanggal(tanggal: Date): string {
    const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
    const hari = String(tanggal.getDate()).padStart(2, '0');

    return `${tanggal.getFullYear()}-${bulan}-${hari}`;
}

/** Indeks + 1 = hari ISO (1 = Senin … 7 = Minggu), sama dengan yang disimpan di server. */
export const NAMA_HARI = [
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
    'Minggu',
];

/** Ringkas daftar hari ISO: [1,2,3,4,5] → "Senin – Jumat", [1,3,5] → "Senin, Rabu, Jumat". */
export function ringkasHariOperasional(hari: number[]): string {
    const urut = [...new Set(hari)]
        .filter((h) => h >= 1 && h <= 7)
        .sort((a, b) => a - b);

    if (urut.length === 0) {
        return 'Tutup';
    }

    if (urut.length === 1) {
        return NAMA_HARI[urut[0] - 1];
    }

    const berurutan = urut.every((h, i) => i === 0 || h === urut[i - 1] + 1);

    if (berurutan) {
        return `${NAMA_HARI[urut[0] - 1]} – ${NAMA_HARI[urut.at(-1)! - 1]}`;
    }

    return urut.map((h) => NAMA_HARI[h - 1]).join(', ');
}

/** Senin minggu lain: geserMinggu("2026-12-07", 1) → "2026-12-14". */
export function geserMinggu(senin: string, minggu: number): string {
    const d = dariInputTanggal(senin);
    d.setDate(d.getDate() + minggu * 7);

    return keInputTanggal(d);
}
