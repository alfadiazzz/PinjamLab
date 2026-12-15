import { expect, test } from 'vite-plus/test';
import { dariInputTanggal } from '@/lib/hari-kerja';

test('dariInputTanggal membuat tanggal lokal tanpa geser zona waktu', () => {
    const tanggal = dariInputTanggal('2026-11-30');

    expect(tanggal.getFullYear()).toBe(2026);
    expect(tanggal.getMonth()).toBe(10);
    expect(tanggal.getDate()).toBe(30);
    expect(tanggal.getHours()).toBe(0);
});
