<?php

namespace App\Providers;

use Illuminate\Support\Facades\Schema;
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
        // Shared MySQL hosts (InfinityFree) cap index keys at 1000 bytes: 191 utf8mb4 chars fit.
        Schema::defaultStringLength(191);
    }
}
