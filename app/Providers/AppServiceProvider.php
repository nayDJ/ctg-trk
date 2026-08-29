<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // ponytail: detect HTTPS from reverse proxy (ngrok/cloudflare)
        if (request()->header('X-Forwarded-Proto') === 'https') {
            URL::forceScheme('https');
        }

        // Rate limiting (Redis store) untuk endpoint sensitif (PRD 12.2)
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5)->by($request->user()?->id ?: $request->ip()));
        RateLimiter::for('complaint', fn (Request $request) => Limit::perMinute(3)->by($request->ip()));
        RateLimiter::for('tracking', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));
        RateLimiter::for('message', fn (Request $request) => Limit::perMinute(3)->by($request->ip()));
        RateLimiter::for('info-request', fn (Request $request) => Limit::perMinute(3)->by($request->ip()));
        RateLimiter::for('webhook', fn (Request $request) => Limit::perMinute(30)->by($request->ip()));
    }
}