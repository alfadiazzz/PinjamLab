import { expect, test } from 'vite-plus/test';
import {
    dariInputTanggal,
    formatTanggal,
    geserMinggu,
    keInputTanggal,
    NAMA_HARI,
    ringkasHariOperasional,
    tanggalPalingCepat,
} from '@/lib/hari-kerja';

test('dariInputTanggal membuat tanggal lokal tanpa geser zona waktu', () => {
    const tanggal = dariInputTanggal('2026-11-30');

    expect(tanggal.getFullYear()).toBe(2026);
    expect(tanggal.getMonth()).toBe(10);
    expect(tanggal.getDate()).toBe(30);
    expect(tanggal.getHours()).toBe(0);
});

test('keInputTanggal menambah nol di depan bulan dan hari', () => {
    expect(keInputTanggal(new Date(2026, 0, 5))).toBe('2026-01-05');
});

test('konversi tanggal bolak-balik tetap sama di akhir bulan dan tahun kabisat', () => {
    for (const nilai of ['2026-12-31', '2028-02-29', '2027-03-01']) {
        expect(keInputTanggal(dariInputTanggal(nilai))).toBe(nilai);
    }
});

test('mengajukan Senin 30 November 2026 paling cepat Rabu 9 Desember 2026', () => {
    expect(keInputTanggal(tanggalPalingCepat(new Date(2026, 10, 30), 7))).toBe(
        '2026-12-09',
    );
});

test('akhir pekan dilewati: Jumat 4 Desember 2026 paling cepat Selasa 15 Desember 2026', () => {
    expect(keInputTanggal(tanggalPalingCepat(new Date(2026, 11, 4), 7))).toBe(
        '2026-12-15',
    );
});

test('libur di hari kerja menggeser batas satu hari', () => {
    expect(
        keInputTanggal(
            tanggalPalingCepat(new Date(2026, 10, 30), 7, ['2026-12-03']),
        ),
    ).toBe('2026-12-10');
});

test('libur di akhir pekan tidak menggeser batas', () => {
    expect(
        keInputTanggal(
            tanggalPalingCepat(new Date(2026, 10, 30), 7, ['2026-12-05']),
        ),
    ).toBe('2026-12-09');
});

test('tanggalPalingCepat tidak mengubah tanggal yang dikirim', () => {
    const diajukan = new Date(2026, 10, 30);

    tanggalPalingCepat(diajukan, 7);

    expect(diajukan.getDate()).toBe(30);
});

test('batas nol hari kerja mengembalikan hari pengajuan', () => {
    expect(keInputTanggal(tanggalPalingCepat(new Date(2026, 10, 30), 0))).toBe(
        '2026-11-30',
    );
});

test('mengajukan di hari Sabtu dihitung mulai Senin', () => {
    expect(keInputTanggal(tanggalPalingCepat(new Date(2026, 10, 28), 7))).toBe(
        '2026-12-08',
    );
});

test('formatTanggal memakai nama hari dan bulan Indonesia', () => {
    const teks = formatTanggal(new Date(2026, 10, 30));

    expect(teks).toContain('Senin');
    expect(teks).toContain('Nov');
    expect(teks).toContain('2026');
});

test('urutan NAMA_HARI mengikuti hari ISO dari server', () => {
    expect(NAMA_HARI).toHaveLength(7);
    expect(NAMA_HARI[0]).toBe('Senin');
    expect(NAMA_HARI[6]).toBe('Minggu');
});

test('hari berurutan diringkas menjadi rentang', () => {
    expect(ringkasHariOperasional([1, 2, 3, 4, 5])).toBe('Senin – Jumat');
});

test('hari yang tidak berurutan ditulis satu per satu', () => {
    expect(ringkasHariOperasional([1, 3, 5])).toBe('Senin, Rabu, Jumat');
});

test('satu hari operasional ditulis namanya saja', () => {
    expect(ringkasHariOperasional([3])).toBe('Rabu');
});

test('tanpa hari operasional ditulis Tutup', () => {
    expect(ringkasHariOperasional([])).toBe('Tutup');
});

test('hari ganda dan tidak urut dirapikan dulu sebelum diringkas', () => {
    expect(ringkasHariOperasional([5, 1, 2, 3, 4, 1])).toBe('Senin – Jumat');
});

test('nomor hari di luar 1 sampai 7 diabaikan', () => {
    expect(ringkasHariOperasional([0, 2, 8])).toBe('Selasa');
});

test('Sabtu dan Minggu diringkas sebagai rentang', () => {
    expect(ringkasHariOperasional([6, 7])).toBe('Sabtu – Minggu');
});

test('geserMinggu maju dan mundur satu minggu', () => {
    expect(geserMinggu('2026-12-07', 1)).toBe('2026-12-14');
    expect(geserMinggu('2026-12-07', -1)).toBe('2026-11-30');
});

test('geserMinggu melewati pergantian tahun', () => {
    expect(geserMinggu('2026-12-28', 1)).toBe('2027-01-04');
});
