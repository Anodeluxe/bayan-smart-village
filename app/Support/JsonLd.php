<?php

namespace App\Support;

use App\Models\Article;
use App\Models\Offer;
use App\Models\Village;

/**
 * Small pure builders for the schema.org JSON-LD blocks this site actually
 * has real data for. Deliberately no FAQPage (no genuine FAQ content
 * anywhere in the models) and no Event (Activity has no real start/end
 * date) — fabricating either risks a Google structured-data manual action.
 */
class JsonLd
{
    public static function organization(Village $village, string $baseUrl): array
    {
        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'GovernmentOrganization',
            'name' => $village->name,
            'url' => $baseUrl,
            'logo' => $village->image_url,
            'image' => $village->image_url,
            'address' => $village->address ? [
                '@type' => 'PostalAddress',
                'streetAddress' => $village->address,
                'addressRegion' => 'Nusa Tenggara Barat',
                'addressCountry' => 'ID',
            ] : null,
            'telephone' => $village->phone_number,
            'email' => $village->email,
        ]);
    }

    public static function website(string $baseUrl, string $siteName, ?string $searchUrlTemplate = null): array
    {
        $data = [
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            'name' => $siteName,
            'url' => $baseUrl,
        ];

        if ($searchUrlTemplate) {
            $data['potentialAction'] = [
                '@type' => 'SearchAction',
                'target' => [
                    '@type' => 'EntryPoint',
                    'urlTemplate' => $searchUrlTemplate,
                ],
                'query-input' => 'required name=search_term_string',
            ];
        }

        return $data;
    }

    public static function webPage(string $url, string $name, ?string $description = null): array
    {
        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'WebPage',
            '@id' => $url,
            'url' => $url,
            'name' => $name,
            'description' => $description,
        ]);
    }

    public static function collectionPage(string $url, string $name, ?string $description, int $itemCount): array
    {
        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            '@id' => $url,
            'url' => $url,
            'name' => $name,
            'description' => $description,
            'mainEntity' => [
                '@type' => 'ItemList',
                'numberOfItems' => $itemCount,
            ],
        ]);
    }

    /** @param  array<int, array{label: string, href: ?string}>  $items */
    public static function breadcrumbList(array $items): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => collect($items)->values()->map(fn ($item, $i) => array_filter([
                '@type' => 'ListItem',
                'position' => $i + 1,
                'name' => $item['label'],
                'item' => $item['href'] ?? null,
            ]))->all(),
        ];
    }

    public static function article(Article $article, string $url, string $publisherName, ?string $publisherLogo): array
    {
        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'Article',
            '@id' => $url,
            'headline' => $article->title,
            'image' => $article->cover_image_url ? [$article->cover_image_url] : null,
            'datePublished' => optional($article->published_at)->toAtomString(),
            'dateModified' => optional($article->updated_at ?? $article->published_at)->toAtomString(),
            'author' => [
                '@type' => 'Organization',
                'name' => $publisherName,
            ],
            'publisher' => array_filter([
                '@type' => 'Organization',
                'name' => $publisherName,
                'logo' => $publisherLogo ? [
                    '@type' => 'ImageObject',
                    'url' => $publisherLogo,
                ] : null,
            ]),
            'mainEntityOfPage' => [
                '@type' => 'WebPage',
                '@id' => $url,
            ],
        ]);
    }

    /** @param  array<string, mixed>  $props */
    public static function localBusiness(string $type, array $props): array
    {
        $data = array_merge([
            '@context' => 'https://schema.org',
            '@type' => $type,
        ], $props);

        return array_filter($data, fn ($v) => $v !== null && $v !== [] && $v !== '');
    }

    public static function product(Offer $offer, string $url, string $villageName): array
    {
        $availability = match ($offer->availability ?? null) {
            'out_of_stock', 'unavailable', 'sold_out' => 'https://schema.org/OutOfStock',
            'pre_order', 'preorder' => 'https://schema.org/PreOrder',
            default => 'https://schema.org/InStock',
        };

        $price = $offer->price ?: $offer->price_range_min;

        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'Product',
            '@id' => $url,
            'name' => $offer->name,
            'description' => $offer->short_description ?: $offer->description,
            'image' => $offer->primary_image_url ? [$offer->primary_image_url] : null,
            'brand' => [
                '@type' => 'Brand',
                'name' => $offer->sme?->name ?: $villageName,
            ],
            'offers' => $price ? array_filter([
                '@type' => 'Offer',
                'url' => $url,
                'priceCurrency' => 'IDR',
                'price' => (string) $price,
                'availability' => $availability,
            ]) : null,
        ]);
    }

    /** @param  array<int, array{url: ?string, caption: ?string}>  $images */
    public static function imageGallery(string $url, string $name, array $images): array
    {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'ImageGallery',
            '@id' => $url,
            'name' => $name,
            'associatedMedia' => collect($images)
                ->filter(fn ($img) => ! empty($img['url']))
                ->map(fn ($img) => array_filter([
                    '@type' => 'ImageObject',
                    'contentUrl' => $img['url'],
                    'caption' => $img['caption'] ?? null,
                ]))
                ->values()
                ->all(),
        ];
    }
}
