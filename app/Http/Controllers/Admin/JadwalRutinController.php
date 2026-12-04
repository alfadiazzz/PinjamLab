<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\JadwalRutin;
use App\Models\Lab;
use App\Models\Sesi;
use App\Services\KetersediaanSesi;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JadwalRutinController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/jadwal-rutin', [
            'jadwal' => JadwalRutin::with(['lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai'])
                ->orderByDesc('berlaku_sampai')->orderBy('hari')->orderBy('sesi_id')
                ->get(),
            'lab' => Lab::orderBy('nama')->get(['id', 'nama']),
            'sesi' => Sesi::orderBy('urutan')->get(['id', 'nama', 'jam_mulai', 'jam_selesai']),
        ]);
    }

    public function store(Request $request, KetersediaanSesi $ketersediaan): RedirectResponse
    {
        $data = $request->validate([
            'lab_id' => ['required', 'integer', 'exists:labs,id'],
            'hari' => ['required', 'integer', 'between:1,7'],
            'sesi_id' => ['required', 'integer', 'exists:sesi,id', function (string $atribut, mixed $nilai, Closure $gagal) use ($request) {
                $bentrok = JadwalRutin::where('lab_id', $request->integer('lab_id'))
                    ->where('hari', $request->integer('hari'))
                    ->where('sesi_id', $nilai)
                    ->whereDate('berlaku_mulai', '<=', (string) $request->input('berlaku_sampai'))
                    ->whereDate('berlaku_sampai', '>=', (string) $request->input('berlaku_mulai'))
                    ->exists();

                if ($bentrok) {
                    $gagal('Lab ini sudah punya jadwal rutin pada hari dan sesi yang sama di rentang tanggal itu.');
                }
            }],
            'keterangan' => ['required', 'string', 'max:100'],
            'berlaku_mulai' => ['required', 'date'],
            'berlaku_sampai' => ['required', 'date', 'after_or_equal:berlaku_mulai'],
        ]);

        $jadwal = JadwalRutin::create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Jadwal rutin ditambahkan.']);
        Inertia::flash('bentrok', $ketersediaan->peminjamanBentrok($jadwal));

        return to_route('admin.jadwal-rutin.index');
    }

    public function destroy(JadwalRutin $jadwalRutin): RedirectResponse
    {
        $jadwalRutin->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Jadwal rutin dihapus.']);

        return back();
    }
}
