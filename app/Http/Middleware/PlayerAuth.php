<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PlayerAuth
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Cek apakah session player_id ada
        if (!session()->has('player_id')) {
            return redirect()->route('player.login')
                ->withErrors(['error' => 'Silakan login terlebih dahulu']);
        }

        return $next($request);
    }
}