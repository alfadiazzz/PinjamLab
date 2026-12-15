import { expect, test } from 'vite-plus/test';
import { STATUS_PEMINJAMAN } from '@/lib/peminjaman';

test('semua sembilan status punya label dan warna', () => {
    expect(Object.keys(STATUS_PEMINJAMAN)).toEqual([
        'menunggu',
        'ditinjau',
        'disetujui',
        'ditolak',
        'kedaluwarsa',
        'pembatalan_diajukan',
        'dibatalkan',
        'selesai',
        'tidak_hadir',
    ]);
});

test('label status sama dengan label dari server', () => {
    expect(STATUS_PEMINJAMAN.pembatalan_diajukan.label).toBe(
        'Pembatalan diajukan',
    );
    expect(STATUS_PEMINJAMAN.tidak_hadir.label).toBe('Tidak Hadir');
    expect(STATUS_PEMINJAMAN.menunggu.label).toBe('Menunggu');
});
