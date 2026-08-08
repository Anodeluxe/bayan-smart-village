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

  <title inertia>{{ config('app.name', 'Laravel') }}</title>

  {{-- Sasak Heritage Editorial type stack: Fraunces (display) + Plus Jakarta Sans (body) --}}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link
    href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..900;1,9..144,400..500&family=Plus+Jakarta+Sans:wght@400..700&family=Inter:wght@400&display=swap"
    rel="stylesheet">

  @viteReactRefresh
  @vite(['resources/js/app.jsx'])

  @inertiaHead
</head>

<body class="font-sans antialiased bg-sand text-ink">
  @inertia
</body>

</html>
