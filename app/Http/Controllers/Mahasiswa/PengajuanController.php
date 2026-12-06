<?php

namespace App\Http\Controllers\Mahasiswa;

use App\Enums\Peran;
use App\Enums\StatusPeminjaman;
use App\Http\Controllers\Controller;
use App\Models\Lab;
use App\Models\Peminjaman;
use App\Models\Sesi;
use App\Services\AlurStatus;
use App\Services\PengajuanPeminjaman;
use App\Services\Pengaturan;
use App\Services\Sanksi;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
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

    public function show(Request $request, Peminjaman $peminjaman, Pengaturan $pengaturan): Response
    {
        $user = $request->user();
        abort_unless($peminjaman->pengaju_id === $user->id || $peminjaman->anggota()->whereKey($user->id)->exists(), 403);

        return Inertia::render('mahasiswa/pengajuan/show', [
            'pengajuan' => $peminjaman->load(['lab:id,nama', 'sesi:id,nama,jam_mulai,jam_selesai', 'anggota:id,nim,name']),
            'sayaPengaju' => $peminjaman->pengaju_id === $user->id,
            'blokirPembatalanHari' => $pengaturan->blokirPembatalanHari(),
            'bisaAjukanPembatalan' => $peminjaman->status === StatusPeminjaman::Disetujui && $peminjaman->mulaiPada()->isFuture(),
        ]);
    }

    public function ajukanPembatalan(Request $request, Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        abort_unless($peminjaman->pengaju_id === $request->user()->id, 403);

        $data = $request->validate([
            'alasan' => ['required', 'string', 'max:1000'],
            'penanggung_jawab' => ['required', 'array'],
            'penanggung_jawab.*' => ['string'],
            'setuju' => ['accepted'],
        ], [
            'alasan.required' => 'Alasan pembatalan wajib diisi.',
            'setuju.accepted' => 'Centang persetujuan bahwa semua anggota sudah tahu konsekuensinya.',
        ]);

        // Penanggung jawab selalu = semua anggota; kiriman yang berbeda berarti ada yang mencoba mengubahnya.
        $anggota = $peminjaman->anggota()->pluck('nim')->sort()->values()->all();
        $dikirim = $request->collect('penanggung_jawab')->unique()->sort()->values()->all();
        if ($anggota !== $dikirim) {
            throw ValidationException::withMessages(['penanggung_jawab' => 'Penanggung jawab harus seluruh anggota dan tidak bisa diubah.']);
        }

        $alur->ajukanPembatalan($peminjaman, $request->user(), $data['alasan']);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pembatalan diajukan. Sesi tetap atas namamu sampai admin mengonfirmasi.']);

        return back();
    }

    public function batal(Request $request, Peminjaman $peminjaman, AlurStatus $alur): RedirectResponse
    {
        $alur->batalkanOlehMahasiswa($peminjaman, $request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengajuan dibatalkan dan sesinya dibuka kembali.']);

        return back();
    }

    /** Form pengajuan untuk lab, tanggal, dan sesi yang dipilih di halaman jadwal. */
    public function create(Request $request, Pengaturan $pengaturan, Sanksi $sanksi): Response|RedirectResponse
    {
        if ($sanksi->sedangDiblokir($request->user())) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Akunmu sedang diblokir dan tidak bisa mengajukan peminjaman.',
            ]);

            return to_route('jadwal');
        }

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
