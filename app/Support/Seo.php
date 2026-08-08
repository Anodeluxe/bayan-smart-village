<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Builds the normalized `seo` payload every Inertia page prop consumes.
 *
 * Canonical/OG URLs are always derived from the *current request's* host —
 * never from config or another village's domain — so every one of the 550
 * village subdomains gets independent, self-referencing canonicals by
 * construction.
 */
class Seo
{
    public static function build(array $data): array
    {
        $request = request();
        $siteName = $data['site_name'] ?? config('app.name', 'Smart Village');

        $path = $data['path'] ?? $request->getPathInfo();
        $canonical = $data['canonical'] ?? ($request->getSchemeAndHttpHost().$path);

        $title = $data['title'] ?? $siteName;
        $description = isset($data['description'])
            ? static::truncate(trim(strip_tags((string) $data['description'])), 160)
            : null;

        $image = $data['image'] ?? config('seo.default_og_image') ?: null;
        $type = $data['type'] ?? 'website';
        $robots = $data['robots'] ?? 'index,follow';

        $ogTitle = $data['og_title'] ?? $title;
        $ogDescription = $data['og_description'] ?? $description;

        $seo = [
            'title' => $title,
            'description' => $description,
            'canonical' => $canonical,
            'robots' => $robots,
            'og' => [
                'title' => $ogTitle,
                'description' => $ogDescription,
                'image' => $image,
                'type' => $type,
                'url' => $canonical,
                'site_name' => $siteName,
                'locale' => 'id_ID',
            ],
            'twitter' => [
                'card' => $image ? 'summary_large_image' : 'summary',
                'title' => $ogTitle,
                'description' => $ogDescription,
                'image' => $image,
            ],
            'jsonld' => $data['jsonld'] ?? [],
        ];

        if (! empty($data['pagination'])) {
            $seo['pagination'] = $data['pagination'];
        }

        return $seo;
    }

    /**
     * SEO treatment for a filtered/paginated index view: noindex + canonical
     * stripped back to the clean listing URL so search engines never index
     * every search/category/sort permutation as separate duplicate content.
     */
    public static function forFilteredIndex(array $data, bool $hasActiveFilters, ?array $pagination = null): array
    {
        $request = request();
        $basePath = $data['path'] ?? $request->getPathInfo();
        $baseUrl = $request->getSchemeAndHttpHost().$basePath;

        if ($hasActiveFilters) {
            $data['robots'] = 'noindex,follow';
            $data['canonical'] = $baseUrl;
        } elseif ($pagination && ($pagination['current_page'] ?? 1) > 1) {
            // Paginated, unfiltered pages self-canonicalize (page 2 is real,
            // distinct content) rather than pointing back at page 1.
            $data['canonical'] = $baseUrl.'?page='.$pagination['current_page'];
            $data['title'] = ($data['title'] ?? '').' — Halaman '.$pagination['current_page'];
        }

        if ($pagination) {
            $data['pagination'] = [
                'prev' => ($pagination['current_page'] ?? 1) > 1
                    ? $baseUrl.'?page='.(($pagination['current_page']) - 1)
                    : null,
                'next' => ($pagination['current_page'] ?? 1) < ($pagination['last_page'] ?? 1)
                    ? $baseUrl.'?page='.(($pagination['current_page']) + 1)
                    : null,
            ];
        }

        return static::build($data);
    }

    public static function truncate(string $text, int $limit): string
    {
        $text = trim(preg_replace('/\s+/', ' ', $text) ?? '');
        if ($text === '') {
            return $text;
        }

        return Str::limit($text, $limit, '…');
    }
}
