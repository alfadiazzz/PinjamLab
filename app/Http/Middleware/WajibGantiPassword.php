<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Selama password awal belum diganti, semua halaman diarahkan ke halaman ganti password. */
class WajibGantiPassword
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->wajib_ganti_password && ! $request->routeIs('password.wajib', 'password.wajib.update', 'logout')) {
            return redirect()->route('password.wajib');
        }

        return $next($request);
    }
}
