<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::define('admin', fn (User $user): bool => $user->role === 'admin');

        RateLimiter::for('login', function (Request $request): array {
            $email = mb_strtolower(trim((string) $request->input('email', '')));

            return [
                Limit::perMinute(5)->by('login-ip:'.hash('sha256', (string) $request->ip())),
                Limit::perMinute(5)->by('login-account:'.hash('sha256', $email)),
            ];
        });
        RateLimiter::for('guest-lookup', fn (Request $request) => Limit::perMinute(5)->by(hash('sha256', (string) $request->ip())));
        RateLimiter::for('guest-cancel', fn (Request $request) => Limit::perMinute(3)->by(hash('sha256', (string) $request->ip())));
    }
}
