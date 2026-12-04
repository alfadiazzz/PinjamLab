<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HariLibur;
use App\Models\Lab;
use App\Models\PenutupanLab;
use App\Services\KetersediaanSesi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Penutupan lab per tanggal dan hari libur (berlaku untuk semua lab). */
class KalenderController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/kalender', [
            'penutupan' => PenutupanLab::with('lab:id,nama')->orderByDesc('tanggal')->get(),
            'libur' => HariLibur::orderByDesc('tanggal')->get(),
            'lab' => Lab::orderBy('nama')->get(['id', 'nama']),
        ]);
    }

    public function storePenutupan(Request $request, KetersediaanSesi $ketersediaan): RedirectResponse
    {
        $penutupan = PenutupanLab::create($request->validate([
            'lab_id' => ['required', 'integer', 'exists:labs,id'],
            'tanggal' => ['required', 'date', Rule::unique('penutupan_lab')->where('lab_id', $request->integer('lab_id'))],
            'alasan' => ['required', 'string', 'max:255'],
        ], ['tanggal.unique' => 'Lab ini sudah ditutup pada tanggal itu.']));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Penutupan lab dicatat.']);
        Inertia::flash('bentrok', $ketersediaan->peminjamanBentrok($penutupan));

        return to_route('admin.kalender.index');
    }

    public function destroyPenutupan(PenutupanLab $penutupan): RedirectResponse
    {
        $penutupan->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Penutupan lab dihapus.']);

        return back();
    }

    public function storeLibur(Request $request, KetersediaanSesi $ketersediaan): RedirectResponse
    {
        $libur = HariLibur::create($request->validate([
            'tanggal' => ['required', 'date', 'unique:hari_libur,tanggal'],
            'keterangan' => ['required', 'string', 'max:255'],
        ], ['tanggal.unique' => 'Tanggal ini sudah tercatat sebagai hari libur.']));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Hari libur dicatat.']);
        Inertia::flash('bentrok', $ketersediaan->peminjamanBentrok($libur));

        return to_route('admin.kalender.index');
    }

    public function destroyLibur(HariLibur $libur): RedirectResponse
    {
        $libur->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Hari libur dihapus.']);

        return back();
    }
}
