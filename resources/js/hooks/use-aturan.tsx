import { usePage } from '@inertiajs/react';

type PropsAturan = {
    aturan: {
        batas_hari_kerja: number;
        batas_hari_kalender: number;
        maks_pengajuan_aktif: number;
        maks_sesi_berurutan: number;
        blokir_pembatalan_hari: number;
        blokir_tidak_hadir_hari: number;
        maks_ukuran_surat_mb: number;
    };
};

/** Angka aturan dari layanan Pengaturan (dibagikan oleh rute landing page). */
export function useAturan() {
    const { aturan } = usePage<PropsAturan>().props;

    return {
        hariKerja: aturan.batas_hari_kerja,
        hariKalender: aturan.batas_hari_kalender,
        pengajuanAktif: aturan.maks_pengajuan_aktif,
        sesiBerurutan: aturan.maks_sesi_berurutan,
        blokirBatal: aturan.blokir_pembatalan_hari,
        blokirTidakHadir: aturan.blokir_tidak_hadir_hari,
        suratMb: aturan.maks_ukuran_surat_mb,
    };
}

/** Untuk teks di data statis: <Aturan nama="suratMb" />. */
export function Aturan({ nama }: { nama: keyof ReturnType<typeof useAturan> }) {
    return <>{useAturan()[nama]}</>;
}
