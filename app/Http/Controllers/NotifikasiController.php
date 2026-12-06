<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Notifikasi di dalam web, untuk mahasiswa dan admin. */
class NotifikasiController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('notifikasi', [
            'notifikasi' => $request->user()
                ->notifications()
                ->reorder()
                ->orderByDesc('created_at')
                ->orderByDesc('urutan')
                ->paginate(20, ['id', 'type', 'data', 'read_at', 'created_at']),
        ]);
    }

    /** Tandai dibaca lalu buka halaman yang dituju notifikasi itu. */
    public function baca(Request $request, string $id): RedirectResponse
    {
        $notif = $request->user()->notifications()->findOrFail($id);
        $notif->markAsRead();

        return redirect($notif->data['url'] ?? route('notifikasi.index'));
    }

    public function bacaSemua(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return back();
    }
}
