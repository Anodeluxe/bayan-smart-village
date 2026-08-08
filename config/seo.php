<?php

// config/seo.php
// Search-engine / analytics tool wiring. Everything here is env-driven and
// defaults to null/empty — no tracking IDs or verification tokens are ever
// hardcoded. Nothing renders in app.blade.php until the matching env var is
// actually set.

return [
    'ga_id' => env('SEO_GA_ID'),
    'gtm_id' => env('SEO_GTM_ID'),
    'google_site_verification' => env('SEO_GOOGLE_SITE_VERIFICATION'),
    'bing_site_verification' => env('SEO_BING_SITE_VERIFICATION'),
    'default_og_image' => env('SEO_DEFAULT_OG_IMAGE'),
];
