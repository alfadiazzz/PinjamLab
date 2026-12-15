import { expect, test } from 'vite-plus/test';
import { cn, toUrl } from '@/lib/utils';

test('cn memakai kelas Tailwind terakhir saat bertabrakan', () => {
    expect(cn('p-2 text-sm', 'p-4')).toBe('text-sm p-4');
});

test('cn membuang nilai kosong dan kondisi salah', () => {
    expect(cn('rounded', false, null, undefined, '', 'shadow')).toBe(
        'rounded shadow',
    );
});

test('toUrl meneruskan alamat berupa teks', () => {
    expect(toUrl('/jadwal')).toBe('/jadwal');
});

test('toUrl mengambil alamat dari objek rute', () => {
    expect(toUrl({ url: '/pengajuan', method: 'get' })).toBe('/pengajuan');
});
