<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            // A Closure, deliberately: Inertia calls share() *before* passing
            // the request down the stack, so ResolveVillageSubdomain has not
            // set the village attribute yet. Closures are resolved when the
            // response is built, by which point it has.
            'mapAssets' => fn () => $this->mapAssets($request),
        ]);
    }

    /**
     * Which map assets this village actually owns.
     *
     * "Has WebGIS" is simply whether public/webgis/{slug}/ exists — dropping a
     * survey folder in is all it takes to switch the Peta page on for a new
     * village, no code change required.
     *
     * The landing page's Wilayah Desa map used to prefer a static QGIS
     * delineation SVG when a village had one (only Bayan did), falling back to
     * a live MapLibre mini map otherwise — so Bayan and every other village
     * showed a different kind of map. Every village now always gets the
     * interactive mini map, so that asset is no longer read here.
     */
    private function mapAssets(Request $request): array
    {
        $village = $request->attributes->get('village');
        $slug = $village?->slug;

        return [
            'hasWebgis' => $slug && File::isDirectory(public_path("webgis/{$slug}")),
        ];
    }
}
