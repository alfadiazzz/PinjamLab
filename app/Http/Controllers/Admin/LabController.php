<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lab;
use App\Services\Pengaturan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LabController extends Controller
{
    public function index(Pengaturan $pengaturan): Response
    {
        return Inertia::render('admin/lab', [
            'lab' => Lab::orderBy('nama')->get(['id', 'nama', 'kapasitas', 'hari_operasional', 'aktif']),
            'hariOperasionalDefault' => $pengaturan->hariOperasionalDefault(),
        ]);
    }

    public function store(Request $request, Pengaturan $pengaturan): RedirectResponse
    {
        $data = $this->validasi($request);
        $data['hari_operasional'] ??= $pengaturan->hariOperasionalDefault();

        Lab::create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => "{$data['nama']} ditambahkan."]);

        return to_route('admin.lab.index');
    }

    /** Juga dipakai untuk menonaktifkan/mengaktifkan lab: cukup kirim kolom aktif. */
    public function update(Request $request, Lab $lab): RedirectResponse
    {
        $lab->update($this->validasi($request, $lab));

        Inertia::flash('toast', ['type' => 'success', 'message' => "{$lab->nama} disimpan."]);

        return to_route('admin.lab.index');
    }

    /** @return array<string, mixed> */
    private function validasi(Request $request, ?Lab $lab = null): array
    {
        $wajib = $lab ? 'sometimes' : 'required';

        $data = $request->validate([
            'nama' => [$wajib, 'string', 'max:100', Rule::unique('labs')->ignore($lab)],
            'kapasitas' => [$wajib, 'integer', 'min:1', 'max:1000'],
            'hari_operasional' => ['sometimes', 'array', 'min:1'],
            'hari_operasional.*' => ['integer', 'between:1,7', 'distinct'],
            'aktif' => ['sometimes', 'boolean'],
        ]);

        if (isset($data['hari_operasional'])) {
            $data['hari_operasional'] = array_map('intval', $data['hari_operasional']);
            sort($data['hari_operasional']);
        }

        return $data;
    }
}
