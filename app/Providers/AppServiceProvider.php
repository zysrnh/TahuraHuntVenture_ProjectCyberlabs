<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // ✅ Force HTTPS jika pakai ngrok atau domain dengan HTTPS
        if (str_contains(config('app.url'), 'ngrok-free.app') || request()->isSecure()) {
            URL::forceScheme('https');
        }

        // ✅ Izinkan super_admin mengakses semua Gate permission
        Gate::before(function (User $user, string $ability) {
            if ($user->hasRole('super_admin')) {
                return true;
            }
        });
    }
}
