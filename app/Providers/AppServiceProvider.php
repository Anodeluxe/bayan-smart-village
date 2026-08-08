<?php

namespace App\Providers;

use App\Models\Image;
use App\Models\Media;
use App\Observers\ImageObserver;
use App\Observers\MediaObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Register the ImageUploadService
        $this->app->singleton(\App\Services\ImageUploadService::class);
    }

    public function boot(): void
    {
        // Register observers
        Image::observe(ImageObserver::class);
        Media::observe(MediaObserver::class);

        // Share whether the current village has any active activities so the
        // frontend nav can conditionally show the Activities menu item.
        \Inertia\Inertia::share('villageHasActivities', function () {
            $village = request()->attributes->get('village');

            if (! $village) {
                return false;
            }

            return \App\Models\Activity::query()
                ->where('village_id', $village->id)
                ->where('is_active', true)
                ->exists();
        });
    }
}
