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
        } else {
            // Main domain: Filament admin, auth, and internal upload routes
            // are not content and must never be crawled.
            $lines[] = 'Disallow: /admin';
            $lines[] = 'Disallow: /login';
            $lines[] = 'Disallow: /admin/uploads';
        }

        $lines[] = '';
        $lines[] = "Sitemap: {$base}/sitemap.xml";

        return response(implode("\n", $lines), 200)->header('Content-Type', 'text/plain');
    }
}
