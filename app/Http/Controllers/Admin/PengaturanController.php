<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Pengaturan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanController extends Controller
{
    public function edit(Pengaturan $pengaturan): Response
    {
        return Inertia::render('admin/pengaturan', [
            'pengaturan' => $pengaturan->semua(),
        ]);
    }

    public function update(Request $request, Pengaturan $pengaturan): RedirectResponse
    {
        $angka = ['required', 'integer', 'min:1', 'max:365'];

        $data = $request->validate([
            ...array_fill_keys(Pengaturan::KUNCI_ANGKA, $angka),
            'batas_hari_kerja' => [...$angka, 'lte:batas_hari_kalender'],
            'maks_ukuran_surat_mb' => ['required', 'integer', 'min:1', 'max:20'],
            'hari_operasional_default' => ['required', 'array', 'min:1'],
            'hari_operasional_default.*' => ['integer', 'between:1,7', 'distinct'],
        ], [
            'batas_hari_kerja.lte' => 'Batas hari kerja tidak boleh lebih besar dari batas hari kalender.',
        ]);

        $pengaturan->ubah($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengaturan disimpan. Berlaku untuk pengajuan dan sanksi berikutnya.']);

        return to_route('admin.pengaturan.edit');
    }
}
