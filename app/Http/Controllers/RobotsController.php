<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

class RobotsController extends Controller
{
    /**
     * Registered on all three domain groups (main, village wildcard, custom
     * domain) so it can tell them apart from a single action: the village
     * request attribute is only ever set by ResolveVillageSubdomain, which
     * only runs on village/custom-domain routes.
     */
    public function show(Request $request): Response
    {
        $base = $request->getSchemeAndHttpHost();
        $isVillageDomain = (bool) $request->attributes->get('village');

        $lines = ['User-agent: *'];

        if ($isVillageDomain) {
            // Village content is meant to be indexed independently per subdomain.
            $lines[] = 'Allow: /';
        }

        // These belong on EVERY host, not just the main domain: the Filament
        // panel is registered with ->path('admin') and no ->domain()
        // constraint, so /admin/login answers on all 550 village subdomains
        // too. Scoping these to the main domain (as this first did) left 550
        // crawlable, indexable admin login pages behind. `Disallow: /admin` is
        // a longer, more specific match than `Allow: /`, so it still wins.
        $lines[] = 'Disallow: /admin';
        $lines[] = 'Disallow: /login';

        $lines[] = '';
        $lines[] = "Sitemap: {$base}/sitemap.xml";

        return response(implode("\n", $lines), 200)->header('Content-Type', 'text/plain');
    }
}
