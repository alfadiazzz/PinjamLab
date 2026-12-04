<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Peran;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ImporMahasiswa;
use App\Services\Sanksi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use SplFileObject;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MahasiswaController extends Controller
{
    public function index(): Response
    {
        $mahasiswa = User::where('peran', Peran::Mahasiswa);

        return Inertia::render('admin/mahasiswa', [
            'mahasiswa' => (clone $mahasiswa)
                ->orderBy('nim')
                ->paginate(50, ['id', 'nim', 'name', 'email', 'aktif', 'wajib_ganti_password', 'diblokir_sampai']),
            'ringkasan' => [
                'total' => (clone $mahasiswa)->count(),
                'aktif' => (clone $mahasiswa)->where('aktif', true)->count(),
                'nonaktif' => (clone $mahasiswa)->where('aktif', false)->count(),
                'belumGantiPassword' => (clone $mahasiswa)->where('wajib_ganti_password', true)->count(),
            ],
        ]);
    }

    public function impor(Request $request, ImporMahasiswa $impor): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'max:2048', 'extensions:csv,xlsx']]);

        $file = $request->file('file');

        Inertia::flash('hasilImpor', $impor->impor($file->getRealPath(), Str::lower($file->getClientOriginalExtension())));

        return to_route('admin.mahasiswa.index');
    }

    public function passwordAwal(string $token, ImporMahasiswa $impor): StreamedResponse
    {
        $daftar = $impor->ambilPasswordAcak($token) ?? abort(404);

        return response()->streamDownload(function () use ($daftar) {
            $keluaran = new SplFileObject('php://output', 'w');
            $keluaran->fputcsv(['nim', 'nama', 'email', 'password'], escape: '');

            foreach ($daftar as $baris) {
                $keluaran->fputcsv($baris, escape: '');
            }
        }, 'password-awal-mahasiswa.csv', ['Content-Type' => 'text/csv']);
    }

    public function status(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->peran === Peran::Mahasiswa, 404);

        $user->forceFill($request->validate(['aktif' => ['required', 'boolean']]))->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => $user->aktif ? "Akun {$user->nim} diaktifkan." : "Akun {$user->nim} dinonaktifkan."]);

        return back();
    }

    public function cabutBlokir(Request $request, User $user, Sanksi $sanksi): RedirectResponse
    {
        abort_unless($user->peran === Peran::Mahasiswa, 404);

        $data = $request->validate(['catatan' => ['required', 'string', 'max:1000']], ['catatan.required' => 'Catatan pencabutan wajib diisi.']);
        $sanksi->cabutBlokir($user, $request->user(), $data['catatan']);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Blokir {$user->nim} dicabut."]);

        return back();
    }

    public function resetPassword(User $user): RedirectResponse
    {
        abort_unless($user->peran === Peran::Mahasiswa, 404);

        $password = Str::password(10, symbols: false);
        $user->forceFill(['password' => $password, 'wajib_ganti_password' => true])->save();

        Inertia::flash('passwordBaru', ['nim' => $user->nim, 'nama' => $user->name, 'password' => $password]);

        return back();
    }
}
