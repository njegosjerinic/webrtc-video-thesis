<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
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
        $hotFile = config('app.serve_built_assets') ? 'framework/vite-measurement.hot' : 'framework/vite.hot';

        Vite::useHotFile(storage_path($hotFile));
    }
}
