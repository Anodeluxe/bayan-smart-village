<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <meta name="theme-color" content="#EFE9DD">
  <meta name="village-slug" content="{{ $page['props']['village']['slug'] ?? 'bayan' }}">
  @php
    $slug = $page['props']['village']['slug'] ?? null;
    $icon = $slug && file_exists(public_path("favicons/{$slug}.png"))
        ? "/favicons/{$slug}.png"
        : '/favicons/default.png';
  @endphp
  <link rel="icon" type="image/png" href="{{ $icon }}">
  <link rel="apple-touch-icon" href="{{ $icon }}">
  <link rel="manifest" href="/site.webmanifest">

  @php
    // This is a client-rendered Inertia app (no SSR) — Inertia's own <Head>
    // component only updates <head> after the JS bundle hydrates. That's fine
    // for Googlebot (it renders JS), but crawlers that never execute
    // JavaScript — Facebook/WhatsApp/Twitter/Slack link-preview bots, and
    // some basic SEO tools — only ever see what's in this raw HTML response.
    // So canonical/robots/description/OG/Twitter are rendered here too, from
    // the same `seo` prop the controller already built, while <title> and
    // JSON-LD stay client-side (see resources/js/Components/Seo.jsx) — no
    // tag is ever rendered in both places, so nothing duplicates.
    $seo = $page['props']['seo'] ?? null;
  @endphp

  <title inertia>{{ $seo['title'] ?? config('app.name', 'Laravel') }}</title>

  @if ($seo)
    @if (!empty($seo['canonical']))
      <link rel="canonical" href="{{ $seo['canonical'] }}">
    @endif
    <meta name="robots" content="{{ $seo['robots'] ?? 'index,follow' }}">
    @if (!empty($seo['description']))
      <meta name="description" content="{{ $seo['description'] }}">
    @endif
    @if (!empty($seo['og']['title']))
      <meta property="og:title" content="{{ $seo['og']['title'] }}">
    @endif
    @if (!empty($seo['og']['description']))
      <meta property="og:description" content="{{ $seo['og']['description'] }}">
    @endif
    @if (!empty($seo['og']['image']))
      <meta property="og:image" content="{{ $seo['og']['image'] }}">
    @endif
    <meta property="og:type" content="{{ $seo['og']['type'] ?? 'website' }}">
    @if (!empty($seo['og']['url']))
      <meta property="og:url" content="{{ $seo['og']['url'] }}">
    @endif
    @if (!empty($seo['og']['site_name']))
      <meta property="og:site_name" content="{{ $seo['og']['site_name'] }}">
    @endif
    <meta property="og:locale" content="{{ $seo['og']['locale'] ?? 'id_ID' }}">
    <meta name="twitter:card" content="{{ $seo['twitter']['card'] ?? 'summary' }}">
    @if (!empty($seo['twitter']['title']))
      <meta name="twitter:title" content="{{ $seo['twitter']['title'] }}">
    @endif
    @if (!empty($seo['twitter']['description']))
      <meta name="twitter:description" content="{{ $seo['twitter']['description'] }}">
    @endif
    @if (!empty($seo['twitter']['image']))
      <meta name="twitter:image" content="{{ $seo['twitter']['image'] }}">
    @endif
    @if (!empty($seo['pagination']['prev']))
      <link rel="prev" href="{{ $seo['pagination']['prev'] }}">
    @endif
    @if (!empty($seo['pagination']['next']))
      <link rel="next" href="{{ $seo['pagination']['next'] }}">
    @endif
  @endif

  {{-- Search-engine / verification tags — env-driven (config/seo.php), never
       hardcoded. Nothing renders until the matching env var is set. --}}
  @if (config('seo.google_site_verification'))
    <meta name="google-site-verification" content="{{ config('seo.google_site_verification') }}">
  @endif
  @if (config('seo.bing_site_verification'))
    <meta name="msvalidate.01" content="{{ config('seo.bing_site_verification') }}">
  @endif

  {{-- Sasak Heritage Editorial type stack: Fraunces (display) + Plus Jakarta Sans (body) --}}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link
    href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..900;1,9..144,400..500&family=Plus+Jakarta+Sans:wght@400..700&family=Inter:wght@400&display=swap"
    rel="stylesheet">

  @viteReactRefresh
  @vite(['resources/js/app.jsx'])

  @inertiaHead

  @if (config('seo.ga_id'))
    <script async src="https://www.googletagmanager.com/gtag/js?id={{ config('seo.ga_id') }}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag() { dataLayer.push(arguments); }
      gtag('js', new Date());
      gtag('config', '{{ config('seo.ga_id') }}');
    </script>
  @endif
  @if (config('seo.gtm_id'))
    <script>
      (function (w, d, s, l, i) {
        w[l] = w[l] || []; w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
        var f = d.getElementsByTagName(s)[0], j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
        j.async = true; j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl; f.parentNode.insertBefore(j, f);
      })(window, document, 'script', 'dataLayer', '{{ config('seo.gtm_id') }}');
    </script>
  @endif
</head>

<body class="font-sans antialiased bg-sand text-ink">
  @if (config('seo.gtm_id'))
    <noscript><iframe src="https://www.googletagmanager.com/ns.html?id={{ config('seo.gtm_id') }}"
        height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  @endif
  @inertia
</body>

</html>
