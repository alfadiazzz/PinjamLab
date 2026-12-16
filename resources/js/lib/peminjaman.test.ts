import type { JejakPengajuan, StatusPeminjaman } from '@/lib/peminjaman';
import { expect, test } from 'vite-plus/test';
import {
    jam,
    ringkasSesi,
    STATUS_PEMINJAMAN,
    tahapanPengajuan,
    tanggalLengkap,
    waktu,
} from '@/lib/peminjaman';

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

test('warna status mengikuti sistem desain', () => {
    const warna = Object.fromEntries(
        Object.entries(STATUS_PEMINJAMAN).map(([s, v]) => [s, v.warna]),
    );

    expect(warna).toEqual({
        menunggu: 'kuning',
        ditinjau: 'langit',
        disetujui: 'hijau',
        ditolak: 'merah',
        kedaluwarsa: 'abu',
        pembatalan_diajukan: 'kuning',
        dibatalkan: 'abu',
        selesai: 'navy',
        tidak_hadir: 'merah',
    });
});

test('jam memotong detik dan memakai titik', () => {
    expect(jam('07:00:00')).toBe('07.00');
    expect(jam('09:30')).toBe('09.30');
});

const sesi = (id: number, mulai: string, selesai: string) => ({
    id,
    nama: `Sesi ${id}`,
    jam_mulai: mulai,
    jam_selesai: selesai,
});

test('tanpa sesi ditulis tanda strip', () => {
    expect(ringkasSesi([])).toBe('-');
});

test('satu sesi ditulis dengan nama dan jamnya', () => {
    expect(ringkasSesi([sesi(1, '07:00:00', '09:30:00')])).toBe(
        'Sesi 1 · 07.00–09.30',
    );
});

test('beberapa sesi diringkas dari sesi pertama sampai terakhir', () => {
    expect(
        ringkasSesi([
            sesi(1, '07:00:00', '09:30:00'),
            sesi(2, '09:30:00', '12:00:00'),
        ]),
    ).toBe('Sesi 1–2 · 07.00–12.00');
});

test('urutan sesi dari server tidak memengaruhi ringkasan', () => {
    expect(
        ringkasSesi([
            sesi(3, '12:30:00', '15:00:00'),
            sesi(2, '09:30:00', '12:00:00'),
        ]),
    ).toBe('Sesi 2–3 · 09.30–15.00');
});

test('tanggalLengkap menulis hari, tanggal, bulan, dan tahun', () => {
    const teks = tanggalLengkap('2026-12-09');

    expect(teks).toContain('Rabu');
    expect(teks).toContain('9 Desember 2026');
});

test('waktu kosong tetap kosong', () => {
    expect(waktu(null)).toBeNull();
});

test('waktu dari server ditulis dengan bulan singkat', () => {
    expect(waktu('2026-12-09T03:00:00Z')).toContain('Des');
});

const jejak = (
    status: StatusPeminjaman,
    ubah: Partial<JejakPengajuan> = {},
): JejakPengajuan => ({
    status,
    created_at: '2026-12-01T03:00:00Z',
    ditinjau_pada: null,
    disetujui_pada: null,
    ditolak_pada: null,
    dibatalkan_pada: null,
    kedaluwarsa_pada: null,
    selesai_pada: null,
    tidak_hadir_pada: null,
    ...ubah,
});
const label = (t: ReturnType<typeof tahapanPengajuan>) =>
    t.langkah.map((l) => l.label);

test('pengajuan Menunggu menampilkan empat tahapan dengan posisi di langkah pertama', () => {
    const t = tahapanPengajuan(jejak('menunggu'));

    expect(label(t)).toEqual(['Menunggu', 'Ditinjau', 'Disetujui', 'Selesai']);
    expect(t.sampai).toBe(0);
    expect(t.gagal).toBe(false);
});

test('pengajuan Ditinjau berada di langkah kedua', () => {
    expect(
        tahapanPengajuan(
            jejak('ditinjau', { ditinjau_pada: '2026-12-02T03:00:00Z' }),
        ).sampai,
    ).toBe(1);
});

test('pengajuan Disetujui berada di langkah ketiga', () => {
    expect(
        tahapanPengajuan(
            jejak('disetujui', { disetujui_pada: '2026-12-02T03:00:00Z' }),
        ).sampai,
    ).toBe(2);
});

test('pembatalan yang masih diajukan tetap berada di langkah Disetujui', () => {
    const t = tahapanPengajuan(
        jejak('pembatalan_diajukan', {
            disetujui_pada: '2026-12-02T03:00:00Z',
        }),
    );

    expect(t.sampai).toBe(2);
    expect(t.gagal).toBe(false);
});

test('peminjaman Selesai mencapai langkah terakhir tanpa tanda gagal', () => {
    const t = tahapanPengajuan(
        jejak('selesai', { selesai_pada: '2026-12-02T03:00:00Z' }),
    );

    expect(t.sampai).toBe(3);
    expect(t.langkah[3].label).toBe('Selesai');
    expect(t.gagal).toBe(false);
});

test('peminjaman Tidak Hadir mengganti label langkah terakhir dan ditandai gagal', () => {
    const t = tahapanPengajuan(
        jejak('tidak_hadir', { tidak_hadir_pada: '2026-12-02T03:00:00Z' }),
    );

    expect(t.langkah[3].label).toBe('Tidak Hadir');
    expect(t.sampai).toBe(3);
    expect(t.gagal).toBe(true);
});

test('pengajuan Ditolak berhenti di langkah ketiga dengan label Ditolak', () => {
    const t = tahapanPengajuan(
        jejak('ditolak', {
            ditinjau_pada: '2026-12-02T03:00:00Z',
            ditolak_pada: '2026-12-02T03:00:00Z',
        }),
    );

    expect(label(t)).toEqual(['Menunggu', 'Ditinjau', 'Ditolak']);
    expect(t.gagal).toBe(true);
});

test('pengajuan yang dibatalkan saat Menunggu berhenti di langkah kedua', () => {
    expect(
        label(
            tahapanPengajuan(
                jejak('dibatalkan', {
                    dibatalkan_pada: '2026-12-02T03:00:00Z',
                }),
            ),
        ),
    ).toEqual(['Menunggu', 'Dibatalkan']);
});

test('pengajuan yang dibatalkan admin saat Ditinjau berhenti di langkah ketiga', () => {
    expect(
        label(
            tahapanPengajuan(
                jejak('dibatalkan', {
                    ditinjau_pada: '2026-12-02T03:00:00Z',
                    dibatalkan_pada: '2026-12-02T03:00:00Z',
                }),
            ),
        ),
    ).toEqual(['Menunggu', 'Ditinjau', 'Dibatalkan']);
});

test('peminjaman yang dibatalkan setelah disetujui berhenti di langkah terakhir', () => {
    expect(
        label(
            tahapanPengajuan(
                jejak('dibatalkan', {
                    ditinjau_pada: '2026-12-02T03:00:00Z',
                    disetujui_pada: '2026-12-02T03:00:00Z',
                    dibatalkan_pada: '2026-12-02T03:00:00Z',
                }),
            ),
        ),
    ).toEqual(['Menunggu', 'Ditinjau', 'Disetujui', 'Dibatalkan']);
});

test('pengajuan yang kedaluwarsa sebelum ditinjau berhenti di langkah kedua', () => {
    expect(
        label(
            tahapanPengajuan(
                jejak('kedaluwarsa', {
                    kedaluwarsa_pada: '2026-12-02T03:00:00Z',
                }),
            ),
        ),
    ).toEqual(['Menunggu', 'Kedaluwarsa']);
});

test('pengajuan yang kedaluwarsa setelah ditinjau berhenti di langkah ketiga', () => {
    expect(
        label(
            tahapanPengajuan(
                jejak('kedaluwarsa', {
                    ditinjau_pada: '2026-12-02T03:00:00Z',
                    kedaluwarsa_pada: '2026-12-02T03:00:00Z',
                }),
            ),
        ),
    ).toEqual(['Menunggu', 'Ditinjau', 'Kedaluwarsa']);
});

test('tahapan yang belum dicapai tidak punya waktu', () => {
    const t = tahapanPengajuan(jejak('menunggu'));

    expect(t.langkah[0].waktu).not.toBeNull();
    expect(t.langkah[1].waktu).toBeNull();
});
