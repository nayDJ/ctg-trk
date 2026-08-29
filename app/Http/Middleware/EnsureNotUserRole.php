<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureNotUserRole
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->isUser()) {
            abort(403, 'Akses ditolak. Role User tidak dapat mengakses modul ini.');
        }

        return $next($request);
    }
}
