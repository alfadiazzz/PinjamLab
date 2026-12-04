<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatusPeminjaman;
use App\Http\Controllers\Controller;
use App\Models\Peminjaman;
use App\Services\AlurStatus;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PengajuanController extends Controller
{
    public function index(Request $request): Response
    {
        $filter = $request->validate(['status' => ['nullable', Rule::enum(StatusPeminjaman::class)]])['status'] ?? null;

        return Inertia::render('admin/pengajuan/index', [
            'filter' => $filter,
            'jumlah' => Peminjaman::toBase()->selectRaw('status, count(*) as jumlah')->groupBy('status')->pluck('jumlah', 'status'),
            'pengajuan' => Peminjaman::with(['pengaju:id,nim,name', 'lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai'])
                ->withCount('anggota')
                ->when($filter, fn ($q) => $q->where('status', $filter))
                ->orderByRaw("FIELD(status, 'menunggu', 'ditinjau') = 0") // yang perlu diproses di atas
                ->orderBy('tanggal')
                ->paginate(15)
                ->withQueryString(),
        ]);
    }

    public function show(Peminjaman $peminjaman): Response
    {
        return Inertia::render('admin/pengajuan/show', [
            'pengajuan' => $peminjaman->load(['pengaju:id,nim,name,email', 'lab:id,nama,kapasitas', 'sesi:id,nama,jam_mulai,jam_selesai', 'anggota:id,nim,name']),
        ]);
    }

    public function tinjau(Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $alur->tinjau($peminjaman);

        return $this->selesai('Pengajuan sedang kamu tinjau. Periksa surat BEM, lalu setujui atau tolak.');
    }

    public function setujui(Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $alur->setujui($peminjaman);

        return $this->selesai('Pengajuan disetujui.');
    }

    public function tolak(Request $request, Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $data = $request->validate(['alasan' => ['required', 'string', 'max:1000']], ['alasan.required' => 'Alasan penolakan wajib diisi.']);
        $alur->tolak($peminjaman, $data['alasan']);

        return $this->selesai('Pengajuan ditolak.');
    }

    public function batalkan(Request $request, Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $data = $request->validate(['alasan' => ['required', 'string', 'max:1000']], ['alasan.required' => 'Alasan pembatalan wajib diisi.']);
        $alur->batalkanOlehAdmin($peminjaman, $data['alasan']);

        return $this->selesai('Peminjaman dibatalkan tanpa sanksi.');
    }

    private function selesai(string $pesan): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => $pesan]);

        return back();
    }
}
