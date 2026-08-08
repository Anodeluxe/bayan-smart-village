<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use App\Models\Article;
use App\Models\Category;
use App\Models\Image;
use App\Models\Offer;
use App\Models\Place;
use App\Models\Sme;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;

class VillagePageController extends Controller
{
    public function home(Request $request)
    {
        $village = $request->attributes->get('village');

        // Enhanced Places data with service/product distinction
        // Tourism Places = Places that offer services (category type: "service")
        // SME Places = Places that offer products (category type: "product")
        $featuredPlaces = Place::where('village_id', $village->id)
            ->with([
                'category',
                'images' => function ($query) {
                    $query->where('is_featured', true)->take(1);
                },
                // Include SMEs if this is a product business location
                'smes' => function ($query) {
                    $query->where('is_active', true)
                        ->with(['offers' => function ($offerQuery) {
                            $offerQuery->where('is_active', true)->take(3);
                        }]);
                },
            ])
            ->whereHas('category') // Only places with categories
            ->latest()
            ->take(12) // Increased to support both tourism and SME sections
            ->get()
            ->map(function ($place) {
                return [
                    'id' => $place->id,
                    'name' => $place->name,
                    'slug' => $place->slug,
                    'description' => $place->description,
                    'address' => $place->address,
                    'phone_number' => $place->phone_number,
                    'latitude' => $place->latitude,
                    'longitude' => $place->longitude,
                    'image_url' => $place->image_url ?: ($place->images->first()?->image_url),
                    'custom_fields' => $place->custom_fields,
                    'category' => $place->category ? [
                        'id' => $place->category->id,
                        'name' => $place->category->name,
                        'type' => $place->category->type, // "service" or "product"
                        'icon' => $place->category->icon,
                        'description' => $place->category->description,
                    ] : null,
                    // Additional info for SME places (product businesses)
                    'smes_count' => $place->smes->count(),
                    'products_count' => $place->smes->sum(function ($sme) {
                        return $sme->offers->count();
                    }),
                    'business_type' => $place->category?->type === 'product' ? 'SME Business' : 'Tourism Service',
                    'created_at' => $place->created_at,
                    'updated_at' => $place->updated_at,
                ];
            });

        // Tourism places for the home-page Pariwisata section. Kept separate
        // from $featuredPlaces above on purpose: that one drives $placeStats
        // (rendered as "Total N titik lokasi" copy in the Wilayah section), so
        // narrowing it to service categories would silently change that number.
        // The mapped shape matches places() below, because the same PlaceCard
        // and PlaceModal render it.
        $featuredTourism = Place::where('village_id', $village->id)
            ->whereHas('category', fn ($query) => $query->where('type', 'service'))
            ->with('category')
            ->latest()
            ->take(4)
            ->get()
            ->map(fn (Place $place) => [
                'id' => $place->id,
                'name' => $place->name,
                'slug' => $place->slug,
                'description' => $place->description,
                'address' => $place->address,
                'latitude' => $place->latitude,
                'longitude' => $place->longitude,
                'phone_number' => $place->phone_number,
                'contact_name' => $place->contact_name,
                'opening_hours' => $place->opening_hours,
                'ticket_price' => $place->ticket_price,
                'facilities' => $place->facilities ?? [],
                'image_url' => $place->image_url,
                'category' => $place->category ? ['name' => $place->category->name] : null,
            ]);

        $featuredImages = Image::where('village_id', $village->id)
            ->where('is_featured', true)
            ->with(['place', 'community', 'sme'])
            ->orderBy('sort_order')
            ->take(8)
            ->get();

        $socialLinks = $village->externalLinks()
            ->where('is_active', true)
            ->whereNull('community_id')
            ->whereNull('sme_id')
            ->orderBy('sort_order')
            ->get(['id', 'label', 'url', 'icon']);

        // Featured SMEs for the home-page UMKM carousel (with offers for the modal)
        $featuredSmes = Sme::whereHas('community', function ($q) use ($village) {
            $q->where('village_id', $village->id);
        })
            ->where('is_active', true)
            ->with([
                'community',
                'place',
                'offers' => function ($query) {
                    $query->where('is_active', true)->latest();
                },
            ])
            ->orderBy('is_verified', 'desc')
            ->orderBy('name')
            ->take(8)
            ->get()
            ->map(function ($sme) {
                return [
                    'id' => $sme->id,
                    'name' => $sme->name,
                    'slug' => $sme->slug,
                    'description' => $sme->description,
                    'logo_url' => $sme->logo_url,
                    'owner_name' => $sme->owner_name,
                    'contact_phone' => $sme->contact_phone,
                    'business_hours' => $sme->business_hours,
                    'location_label' => $sme->location_label,
                    'place' => $sme->place ? ['name' => $sme->place->name] : null,
                    'community' => $sme->community ? ['name' => $sme->community->name] : null,
                    'offers' => $sme->offers->map(fn ($o) => [
                        'id' => $o->id,
                        'name' => $o->name,
                        'slug' => $o->slug,
                        'short_description' => $o->short_description,
                        'description' => $o->description,
                        'price' => $o->price,
                        'price_range_min' => $o->price_range_min,
                        'price_range_max' => $o->price_range_max,
                        'primary_image_url' => $o->primary_image_url,
                    ]),
                ];
            });

        return Inertia::render('Village/Home', [
            'village' => [
                'id' => $village->id,
                'name' => $village->name,
                'slug' => $village->slug,
                'description' => $village->description,
                'domain' => $village->domain,
                'phone_number' => $village->phone_number,
                'email' => $village->email,
                'address' => $village->address,
                'image_url' => $village->image_url,
                'latitude' => $village->latitude,
                'longitude' => $village->longitude,
                'established_at' => $village->established_at,
                'settings' => $village->settings,
            ],
            'featuredPlaces' => $featuredPlaces,
            'featuredTourism' => $featuredTourism,
            'featuredSmes' => $featuredSmes,
            'featuredImages' => $featuredImages,
            'socialLinks' => $socialLinks,
            // Additional context for frontend
            'placeStats' => [
                'tourism_places_count' => $featuredPlaces->where('category.type', 'service')->count(),
                'sme_places_count' => $featuredPlaces->where('category.type', 'product')->count(),
                'total_places_count' => $featuredPlaces->count(),
            ],
        ]);
    }

    public function articles(Request $request)
    {
        $village = $request->attributes->get('village');

        $query = Article::where('village_id', $village->id)
            ->where('is_published', true)
            ->with(['community', 'sme', 'place']);

        // Apply filters if provided
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('content', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $categoryId = $request->get('category');
            $query->where(function ($q) use ($categoryId) {
                $q->where('place_id', $categoryId)
                    ->orWhere('community_id', $categoryId)
                    ->orWhere('sme_id', $categoryId);
            });
        }

        $articles = $query->latest('published_at')->paginate(12);

        return Inertia::render('Village/Articles/Index', [
            'village' => $village,
            'articles' => $articles,
            'filters' => [
                'search' => $request->get('search', ''),
                'category' => $request->get('category', ''),
                'sort' => $request->get('sort', 'newest'),
            ],
        ]);
    }

    public function articleShow(Request $request)
    {
        $slug = last(explode('/', $request->getRequestUri()));

        $village = $request->attributes->get('village');

        $article = Article::where('village_id', $village->id)
            ->where('slug', $slug)
            ->where('is_published', true)
            ->with(['community', 'sme', 'place'])
            ->firstOrFail();

        // Get related articles
        $relatedArticles = Article::where('village_id', $village->id)
            ->where('is_published', true)
            ->where('id', '!=', $article->id)
            ->with(['community', 'sme', 'place'])
            ->latest('published_at')
            ->take(3)
            ->get();

        return Inertia::render('Village/Articles/Show', [
            'village' => $village,
            'article' => $article,
            'relatedArticles' => $relatedArticles,
        ]);
    }

    public function products(Request $request)
    {
        $village = $request->attributes->get('village');

        $query = Offer::whereHas('sme.community', function ($q) use ($village) {
            $q->where('village_id', $village->id);
        })->where('is_active', true);

        // Apply filters if provided
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $query->where('category_id', $request->get('category'));
        }

        if ($request->filled('availability')) {
            $query->where('availability', $request->get('availability'));
        }

        // Sorting
        $sortBy = $request->get('sort', 'featured');
        switch ($sortBy) {
            case 'name':
                $query->orderBy('name');
                break;
            case 'price_low':
                $query->orderBy('price');
                break;
            case 'price_high':
                $query->orderBy('price', 'desc');
                break;
            case 'popular':
                $query->orderBy('view_count', 'desc');
                break;
            case 'newest':
                $query->latest();
                break;
            case 'oldest':
                $query->oldest();
                break;
            default: // featured
                $query->orderBy('is_featured', 'desc')->latest();
        }

        $products = $query->with(['sme.community', 'category', 'tags', 'images'])
            ->paginate(12);

        // Get available categories for filter
        $categories = Category::where('village_id', $village->id)
            ->withCount(['offers' => function ($query) use ($village) {
                $query->whereHas('sme.community', function ($q) use ($village) {
                    $q->where('village_id', $village->id);
                })->where('is_active', true);
            }])
            ->having('offers_count', '>', 0)
            ->get();

        return Inertia::render('Village/Products/Index', [
            'village' => $village,
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'search' => $request->get('search', ''),
                'category' => $request->get('category', ''),
                'availability' => $request->get('availability', ''),
                'sort' => $request->get('sort', 'featured'),
            ],
        ]);
    }

    public function productShow(Request $request)
    {
        $slug = last(explode('/', $request->getRequestUri()));

        $village = $request->attributes->get('village');

        $product = Offer::whereHas('sme.community', function ($query) use ($village) {
            $query->where('village_id', $village->id);
        })
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with([
                'sme.community',
                'category',
                'tags',
                'additionalImages',
                'ecommerceLinks' => function ($query) {
                    $query->where('is_active', true)->orderBy('sort_order');
                },
            ])
            ->firstOrFail();

        // Increment view count
        $product->increment('view_count');

        // Get related products
        $relatedProducts = Offer::whereHas('sme.community', function ($query) use ($village) {
            $query->where('village_id', $village->id);
        })
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('is_active', true)
            ->with(['sme.community', 'category'])
            ->take(4)
            ->get();

        return Inertia::render('Village/Products/Show', [
            'village' => $village,
            'product' => $product,
            'relatedProducts' => $relatedProducts,
        ]);
    }

    public function places(Request $request)
    {
        $village = $request->attributes->get('village');

        // The Pariwisata catalogue shows everything: no filters, no pager. The
        // per-village place count is small, and the design is a plain grid.
        $places = Place::where('village_id', $village->id)
            ->with('category')
            ->orderBy('name')
            ->get()
            ->map(fn (Place $place) => [
                'id' => $place->id,
                'name' => $place->name,
                'slug' => $place->slug,
                'description' => $place->description,
                'address' => $place->address,
                'latitude' => $place->latitude,
                'longitude' => $place->longitude,
                'phone_number' => $place->phone_number,
                'contact_name' => $place->contact_name,
                'opening_hours' => $place->opening_hours,
                'ticket_price' => $place->ticket_price,
                'facilities' => $place->facilities ?? [],
                'image_url' => $place->image_url,
                'category' => $place->category ? ['name' => $place->category->name] : null,
            ]);

        $activities = Activity::where('village_id', $village->id)
            ->where('is_active', true)
            ->with(['place', 'sme'])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (Activity $activity) => [
                'id' => $activity->id,
                'type' => $activity->type,
                'name' => $activity->name,
                'slug' => $activity->slug,
                'short_description' => $activity->short_description,
                'description' => $activity->description,
                'image_url' => $activity->image_url,
                'highlights' => $activity->highlights ?? [],
                'duration' => $activity->duration,
                'best_time' => $activity->best_time,
                'what_to_bring' => $activity->what_to_bring ?? [],
                'place' => $activity->place ? ['name' => $activity->place->name] : null,
                'sme' => $activity->sme ? ['name' => $activity->sme->name] : null,
            ]);

        return Inertia::render('Village/Places/Index', [
            'village' => $village,
            'places' => $places,
            'activities' => $activities,
        ]);
    }

    public function placeShow(Request $request)
    {
        $slug = last(explode('/', $request->getRequestUri()));

        $village = $request->attributes->get('village');

        $place = Place::where('village_id', $village->id)
            ->where('slug', $slug)
            ->with([
                'category',
                'images' => function ($query) {
                    $query->orderBy('sort_order');
                },
                'smes' => function ($query) {
                    $query->where('is_active', true)
                        ->with([
                            'community',
                            'offers' => function ($offerQuery) {
                                $offerQuery->where('is_active', true)
                                    ->orderBy('is_featured', 'desc')
                                    ->take(6);
                            },
                        ]);
                },
                'articles' => function ($query) use ($village) {
                    $query->where('is_published', true)
                        ->where('village_id', $village->id)
                        ->latest('published_at')
                        ->take(3);
                },
            ])
            ->firstOrFail();

        // Additional context based on place type
        $placeContext = [
            'is_service_place' => $place->category?->type === 'service',
            'is_product_place' => $place->category?->type === 'product',
            'service_type' => $place->category?->type === 'service' ? $place->category->name : null,
            'business_count' => $place->smes->count(),
            'product_count' => $place->smes->sum(function ($sme) {
                return $sme->offers->count();
            }),
        ];

        return Inertia::render('Village/Places/Show', [
            'village' => $village,
            'place' => $place,
            'placeContext' => $placeContext,
        ]);
    }

    public function activities(Request $request)
    {
        $village = $request->attributes->get('village');

        $query = Activity::where('village_id', $village->id)
            ->where('is_active', true)
            ->with(['category', 'place', 'sme']);

        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->get('type'));
        }

        if ($request->filled('category')) {
            $query->where('category_id', $request->get('category'));
        }

        $activities = $query->orderBy('sort_order')
            ->latest()
            ->paginate(12)
            ->withQueryString();

        // Categories actually used by this village's activities
        $categoryIds = Activity::where('village_id', $village->id)
            ->where('is_active', true)
            ->whereNotNull('category_id')
            ->distinct()
            ->pluck('category_id');

        $categories = Category::whereIn('id', $categoryIds)
            ->orderBy('name')
            ->get();

        // Type counts across the village (for filter chips)
        $baseCount = Activity::where('village_id', $village->id)->where('is_active', true);

        return Inertia::render('Village/Activities/Index', [
            'village' => $village,
            'activities' => $activities,
            'categories' => $categories,
            'filters' => [
                'search' => $request->get('search', ''),
                'type' => $request->get('type', ''),
                'category' => $request->get('category', ''),
            ],
            'activityTypes' => [
                'do' => [
                    'label' => 'DO',
                    'description' => 'Aktivitas yang bisa Anda lakukan',
                    'icon' => '🥾',
                    'count' => (clone $baseCount)->where('type', 'do')->count(),
                ],
                'learn' => [
                    'label' => 'LEARN',
                    'description' => 'Kegiatan & workshop untuk belajar',
                    'icon' => '🎓',
                    'count' => (clone $baseCount)->where('type', 'learn')->count(),
                ],
            ],
        ]);
    }

    public function activityShow(Request $request)
    {
        $slug = last(explode('/', $request->getRequestUri()));

        $village = $request->attributes->get('village');

        $activity = Activity::where('village_id', $village->id)
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with(['category', 'place', 'sme.community'])
            ->firstOrFail();

        // Related activities: same village & type, excluding the current one
        $relatedActivities = Activity::where('village_id', $village->id)
            ->where('is_active', true)
            ->where('type', $activity->type)
            ->where('id', '!=', $activity->id)
            ->with(['place', 'sme'])
            ->orderBy('sort_order')
            ->take(3)
            ->get();

        return Inertia::render('Village/Activities/Show', [
            'village' => $village,
            'activity' => $activity,
            'relatedActivities' => $relatedActivities,
        ]);
    }

    public function gallery(Request $request)
    {
        $village = $request->attributes->get('village');

        $paginator = Image::where('village_id', $village->id)
            ->with('place')
            ->orderBy('sort_order')
            ->orderBy('created_at')
            ->paginate(24);

        // `Inertia::merge` makes each subsequent page APPEND to `photos` rather
        // than replace it, which is what lets the page grow as the user scrolls
        // instead of swapping one batch for the next.
        return Inertia::render('Village/Gallery', [
            'village' => $village,
            'photos' => Inertia::merge(fn () => collect($paginator->items())
                ->map(fn (Image $image) => [
                    'id' => $image->id,
                    'image_url' => $image->image_url,
                    'caption' => $image->caption,
                    'alt_text' => $image->alt_text,
                    'place' => $image->place ? ['name' => $image->place->name] : null,
                    'created_at' => $image->created_at,
                ])
                ->all()),
            'pagination' => [
                'page' => $paginator->currentPage(),
                'hasMore' => $paginator->hasMorePages(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function smes(Request $request)
    {
        $village = $request->attributes->get('village');

        $query = Sme::whereHas('community', function ($q) use ($village) {
            $q->where('village_id', $village->id);
        })
            ->where('is_active', true)
            ->with([
                'community',
                'place',
                'offers' => function ($query) {
                    $query->where('is_active', true)->latest();
                },
            ]);

        // Apply filters
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('owner_name', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->get('type'));
        }

        if ($request->filled('place')) {
            $query->where('place_id', $request->get('place'));
        }

        // Sorting
        $sort = $request->get('sort', 'featured');
        switch ($sort) {
            case 'name':
                $query->orderBy('name');
                break;
            case 'newest':
                $query->latest();
                break;
            case 'verified':
                $query->orderBy('is_verified', 'desc');
                break;
            default: // featured
                $query->orderBy('is_verified', 'desc')->orderBy('name');
                break;
        }

        $smes = $query->paginate(12);

        // Get available places for filtering
        $places = Place::where('village_id', $village->id)
            ->whereHas('smes', function ($query) {
                $query->where('is_active', true);
            })
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        return Inertia::render('Village/SMEs/Index', [
            'village' => $village,
            'smes' => $smes,
            'places' => $places,
            'filters' => [
                'search' => $request->get('search', ''),
                'type' => $request->get('type', ''),
                'place' => $request->get('place', ''),
                'sort' => $sort,
            ],
        ]);
    }

    public function smeShow(Request $request)
    {
        $slug = last(explode('/', $request->getRequestUri()));
        $village = $request->attributes->get('village');

        $sme = Sme::whereHas('community', function ($q) use ($village) {
            $q->where('village_id', $village->id);
        })
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with([
                'community',
                'place.category',
                'offers' => function ($query) {
                    $query->where('is_active', true)
                        ->with(['category', 'tags', 'images', 'ecommerceLinks'])
                        ->orderBy('is_featured', 'desc')
                        ->orderBy('name');
                },
                'images' => function ($query) {
                    $query->orderBy('sort_order');
                },
                'externalLinks',
                'articles' => function ($query) {
                    $query->where('is_published', true)
                        ->orderBy('published_at', 'desc')
                        ->take(5);
                },
            ])
            ->firstOrFail();

        return Inertia::render('Village/SMEs/Show', [
            'village' => $village,
            'sme' => $sme,
        ]);
    }

    public function peta(Request $request)
    {
        $village = $request->attributes->get('village');

        abort_if(! $village, 404);

        // Guarded server-side, not just hidden from the menu: without this,
        // typing /peta on a village with no survey would still open the map —
        // and before the per-village split, that meant another village's data.
        abort_unless(
            File::isDirectory(public_path("webgis/{$village->slug}")),
            404
        );

        return Inertia::render('Village/Peta', [
            'village' => $village,
        ]);
    }
}
