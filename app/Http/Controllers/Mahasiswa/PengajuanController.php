<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Enums\Peran;
use App\Http\Controllers\Controller;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\Sesi;
use App\Services\AlurStatus;
use App\Services\PengajuanPeminjaman;
use App\Services\Pengaturan;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PengajuanController extends Controller
{
    /** Riwayat pengajuan: sebagai pengaju maupun anggota. */
    public function index(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('mahasiswa/pengajuan/index', [
            'pengajuan' => Peminjaman::with(['lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai'])
                ->where(fn ($q) => $q->where('pengaju_id', $user->id)->orWhereHas('anggota', fn ($a) => $a->whereKey($user->id)))
                ->latest('id')
                ->get(['id', 'pengaju_id', 'lab_id', 'tanggal', 'status', 'created_at']),
        ]);
    }

    public function show(Request $request, Peminjaman $peminjaman): Response
    {
        $user = $request->user();
        abort_unless($peminjaman->pengaju_id === $user->id || $peminjaman->anggota()->whereKey($user->id)->exists(), 403);

        return Inertia::render('mahasiswa/pengajuan/show', [
            'pengajuan' => $peminjaman->load(['lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai', 'anggota:id,nim,name']),
            'sayaPengaju' => $peminjaman->pengaju_id === $user->id,
        ]);
    }

    public function batal(Request $request, Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $alur->batalkanOlehMahasiswa($peminjaman, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengajuan dibatalkan dan sesinya dibuka kembali.']);

        return back();
    }

    /** Form pengajuan untuk lab, tanggal, dan sesi yang dipilih di halaman jadwal. */
    public function create(Request $request, Pengaturan $pengaturan): Response|RedirectResponse
    {
        $data = $request->validate([
            'lab' => ['required', 'integer'],
            'tanggal' => ['required', 'date_format:Y-m-d'],
            'sesi' => ['required', 'array'],
            'sesi.*' => ['integer'],
        ]);
        $lab = Lab::where('aktif', true)->find($request->integer('lab'));

        if (! $lab) {
            return to_route('jadwal');
        }

        return Inertia::render('mahasiswa/pengajuan/buat', [
            'lab' => $lab->only(['id', 'nama', 'kapasitas']),
            'tanggal' => $data['tanggal'],
            'sesi' => Sesi::whereIn('id', $data['sesi'])->orderBy('urutan')->get(['id', 'nama', 'jam_mulai', 'jam_selesai']),
            'maksSuratMb' => $pengaturan->maksUkuranSuratMb(),
        ]);
    }

    public function store(Request $request, PengajuanPeminjaman $pengajuan, Pengaturan $pengaturan): RedirectResponse
    {
        $data = $request->validate([
            'lab_id' => ['required', 'integer'],
            'tanggal' => ['required', 'date_format:Y-m-d'],
            'sesi' => ['required', 'array'],
            'sesi.*' => ['integer'],
            'keperluan' => ['required', 'string', 'max:1000'],
            'anggota' => ['nullable', 'array'],
            'anggota.*' => ['nullable', 'string', 'max:30'],
            'surat' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:'.($pengaturan->maksUkuranSuratMb() * 1024)],
        ], [
            'surat.required' => 'Surat BEM wajib dilampirkan.',
            'surat.mimes' => 'Surat BEM harus berupa PDF, JPG, atau PNG.',
            'surat.max' => "Ukuran surat BEM maksimal {$pengaturan->maksUkuranSuratMb()} MB.",
            'sesi.required' => 'Pilih minimal satu sesi.',
        ]);

        $lab = Lab::where('aktif', true)->findOrFail($request->integer('lab_id'));

        $peminjaman = $pengajuan->ajukan(
            $request->user(),
            $lab,
            CarbonImmutable::parse($data['tanggal']),
            array_values(array_map('intval', $data['sesi'])),
            $data['keperluan'],
            array_values(array_filter($data['anggota'] ?? [], fn ($nim) => filled($nim))),
            $request->file('surat'),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengajuan terkirim. Sesimu sudah dikunci sambil menunggu ditinjau admin.']);

        return to_route('pengajuan.show', $peminjaman);
    }

    /** Surat BEM hanya untuk pengajunya dan admin. */
    public function surat(Request $request, Peminjaman $peminjaman): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user->peran === Peran::Admin || $user->id === $peminjaman->pengaju_id, 403);
        abort_unless($peminjaman->surat_path && Storage::disk('local')->exists($peminjaman->surat_path), 404);

        return Storage::disk('local')->response($peminjaman->surat_path);
    }
}
