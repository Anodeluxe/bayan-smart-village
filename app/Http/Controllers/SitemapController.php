<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Article;
use App\Models\Offer;
use App\Models\Place;
use App\Models\Sme;
use App\Models\Village;
use DateTimeInterface;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SitemapController extends Controller
{
    /**
     * Per-village urlset for the current subdomain/custom domain. `$base` is
     * always the current request's own scheme+host, so a village's sitemap
     * can never list another village's URLs.
     */
    public function village(Request $request): Response
    {
        $village = $request->attributes->get('village');

        abort_if(! $village, 404);

        $base = $request->getSchemeAndHttpHost();

        $xml = Cache::remember("sitemap:{$village->slug}", now()->addHours(6), function () use ($village, $base) {
            $urls = [
                ['loc' => $base.'/', 'lastmod' => $village->updated_at],
                ['loc' => $base.'/articles', 'lastmod' => null],
                ['loc' => $base.'/places', 'lastmod' => null],
                ['loc' => $base.'/products', 'lastmod' => null],
                ['loc' => $base.'/activities', 'lastmod' => null],
                ['loc' => $base.'/smes', 'lastmod' => null],
                ['loc' => $base.'/gallery', 'lastmod' => null],
            ];

            Article::where('village_id', $village->id)
                ->where('is_published', true)
                ->get(['slug', 'updated_at'])
                ->each(function ($a) use ($base, &$urls) {
                    $urls[] = ['loc' => $base."/articles/{$a->slug}", 'lastmod' => $a->updated_at];
                });

            Place::where('village_id', $village->id)
                ->get(['slug', 'updated_at'])
                ->each(function ($p) use ($base, &$urls) {
                    $urls[] = ['loc' => $base."/places/{$p->slug}", 'lastmod' => $p->updated_at];
                });

            Offer::whereHas('sme.community', fn ($q) => $q->where('village_id', $village->id))
                ->where('is_active', true)
                ->get(['slug', 'updated_at'])
                ->each(function ($o) use ($base, &$urls) {
                    $urls[] = ['loc' => $base."/products/{$o->slug}", 'lastmod' => $o->updated_at];
                });

            Activity::where('village_id', $village->id)
                ->where('is_active', true)
                ->get(['slug', 'updated_at'])
                ->each(function ($a) use ($base, &$urls) {
                    $urls[] = ['loc' => $base."/activities/{$a->slug}", 'lastmod' => $a->updated_at];
                });

            Sme::whereHas('community', fn ($q) => $q->where('village_id', $village->id))
                ->where('is_active', true)
                ->get(['slug', 'updated_at'])
                ->each(function ($s) use ($base, &$urls) {
                    $urls[] = ['loc' => $base."/smes/{$s->slug}", 'lastmod' => $s->updated_at];
                });

            return $this->renderUrlset($urls);
        });

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }

    /**
     * Sitemap index (main domain only) — one entry per *publicly listed*
     * village, pointing at that village's own subdomain (or custom domain)
     * sitemap. Scoped to the same curated allowlist as the main-domain
     * village picker (config('smartvillage.directory.villages')), not every
     * active village — most rows in the villages table are seeded demo/test
     * data (including some with real third-party `domain` values from
     * Faker), which would otherwise list domains we don't own.
     */
    public function index(Request $request): Response
    {
        $baseDomain = config('app.domain', 'kecamatanbayan.id');
        $scheme = $request->getScheme();
        $slugs = config('smartvillage.directory.villages', []);

        $xml = Cache::remember('sitemap:index', now()->addHours(6), function () use ($scheme, $baseDomain, $slugs) {
            $entries = Village::whereIn('slug', $slugs)
                ->where('is_active', true)
                ->get(['slug', 'domain', 'updated_at'])
                ->map(function ($village) use ($scheme, $baseDomain) {
                    $host = $village->domain ?: "{$village->slug}.{$baseDomain}";

                    return ['loc' => "{$scheme}://{$host}/sitemap.xml", 'lastmod' => $village->updated_at];
                });

            return $this->renderSitemapIndex($entries);
        });

        return response($xml, 200)->header('Content-Type', 'application/xml');
    }

    private function renderUrlset(iterable $urls): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

        foreach ($urls as $url) {
            $xml .= '  <url>'."\n";
            $xml .= '    <loc>'.e($url['loc']).'</loc>'."\n";
            if (! empty($url['lastmod'])) {
                $xml .= '    <lastmod>'.e($this->toAtom($url['lastmod'])).'</lastmod>'."\n";
            }
            $xml .= '  </url>'."\n";
        }

        return $xml.'</urlset>';
    }

    private function renderSitemapIndex(iterable $entries): string
    {
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

        foreach ($entries as $entry) {
            $xml .= '  <sitemap>'."\n";
            $xml .= '    <loc>'.e($entry['loc']).'</loc>'."\n";
            if (! empty($entry['lastmod'])) {
                $xml .= '    <lastmod>'.e($this->toAtom($entry['lastmod'])).'</lastmod>'."\n";
            }
            $xml .= '  </sitemap>'."\n";
        }

        return $xml.'</sitemapindex>';
    }

    private function toAtom(mixed $value): string
    {
        return $value instanceof DateTimeInterface ? $value->format(DATE_ATOM) : (string) $value;
    }
}
