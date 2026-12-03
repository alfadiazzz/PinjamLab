<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Sesi;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Sesi tetap (dibuat di migrasi): admin hanya mengubah jam, tidak menambah atau menghapus. */
class SesiController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/sesi', [
            'sesi' => Sesi::orderBy('urutan')->get(['id', 'nama', 'jam_mulai', 'jam_selesai', 'urutan']),
        ]);
    }

    public function update(Request $request, Sesi $sesi): RedirectResponse
    {
        $sebelum = Sesi::where('urutan', '<', $sesi->urutan)->orderByDesc('urutan')->first();
        $sesudah = Sesi::where('urutan', '>', $sesi->urutan)->orderBy('urutan')->first();

        $data = $request->validate([
            'jam_mulai' => ['required', 'date_format:H:i', function (string $atribut, string $nilai, Closure $gagal) use ($sebelum) {
                if ($sebelum && "{$nilai}:00" < $sebelum->jam_selesai) {
                    $gagal("Jam mulai tidak boleh sebelum {$sebelum->nama} selesai (".substr($sebelum->jam_selesai, 0, 5).').');
                }
            }],
            'jam_selesai' => ['required', 'date_format:H:i', 'after:jam_mulai', function (string $atribut, string $nilai, Closure $gagal) use ($sesudah) {
                if ($sesudah && "{$nilai}:00" > $sesudah->jam_mulai) {
                    $gagal("Jam selesai tidak boleh setelah {$sesudah->nama} mulai (".substr($sesudah->jam_mulai, 0, 5).').');
                }
            }],
        ]);

        $sesi->update(['jam_mulai' => "{$data['jam_mulai']}:00", 'jam_selesai' => "{$data['jam_selesai']}:00"]);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Jam {$sesi->nama} disimpan."]);

        return to_route('admin.sesi.index');
    }
}
