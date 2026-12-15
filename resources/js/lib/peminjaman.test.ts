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
