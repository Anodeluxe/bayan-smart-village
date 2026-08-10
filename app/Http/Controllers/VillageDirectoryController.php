<?php

namespace App\Http\Controllers;

use App\Models\Village;
use App\Support\JsonLd;
use App\Support\Seo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VillageDirectoryController extends Controller
{
    /**
     * Landing page for the bare main domain: a picker linking out to each
     * village's own subdomain/custom domain, built from a curated allowlist
     * (config('smartvillage.directory.villages')) rather than every row in
     * the villages table — most of which are seeded demo/test data that was
     * never meant to be publicly listed.
     */
    public function index(Request $request)
    {
        $baseDomain = config('app.domain', 'kecamatanbayan.id');
        $scheme = $request->getScheme();
        $slugs = config('smartvillage.directory.villages', []);

        $villages = Village::whereIn('slug', $slugs)
            ->where('is_active', true)
            ->get(['slug', 'name', 'description', 'domain', 'image_url'])
            // Preserve the configured order rather than whatever the query returns.
            ->sortBy(fn ($village) => array_search($village->slug, $slugs))
            ->values()
            ->map(function (Village $village) use ($scheme, $baseDomain) {
                $host = $village->domain ?: "{$village->slug}.{$baseDomain}";

                return [
                    'slug' => $village->slug,
                    'name' => $village->name,
                    'description' => $village->description,
                    'image_url' => $village->image_url,
                    'url' => "{$scheme}://{$host}/",
                ];
            });

        $base = $request->getSchemeAndHttpHost();
        $siteName = config('app.name', 'Kecamatan Bayan');

        return Inertia::render('VillageDirectory', [
            'villages' => $villages,
            'seo' => Seo::build([
                'title' => $siteName,
                'description' => 'Pilih desa untuk menjelajahi wisata, UMKM, dan informasi seputar desa di Kecamatan Bayan, Lombok Utara.',
                'jsonld' => [
                    JsonLd::website($base, $siteName),
                    JsonLd::webPage($base.'/', $siteName, 'Pilih desa untuk menjelajahi wisata, UMKM, dan informasi seputar desa di Kecamatan Bayan, Lombok Utara.'),
                ],
            ]),
        ]);
    }
}
