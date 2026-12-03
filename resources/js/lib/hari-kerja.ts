// Perkiraan untuk kalkulator landing page. Aturan resminya ditegakkan di server (layanan HariKerja, Tugas 5).
// shortcut: hari libur tidak dihitung di sini, ambil dari server setelah Tugas 5 selesai.
export function tanggalPalingCepat(diajukan: Date, hariKerja: number): Date {
    const tanggal = new Date(diajukan);
    let terhitung = 0;

    while (terhitung < hariKerja) {
        tanggal.setDate(tanggal.getDate() + 1);
        const hari = tanggal.getDay();

        if (hari !== 0 && hari !== 6) {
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
