# Design

> Auto-generated and maintained by frontend-god-mode.
> Source of truth for typography, color, motion, layout, and component tokens.
> Read this BEFORE touching the UI in any subsequent session.

## Aesthetic direction

Sasak Heritage Editorial — a National-Geographic-for-a-village feel for Bayan, North Lombok: warm stone/sand neutrals, a terracotta-clay accent with rare deep tenun-indigo, editorial serif display over a clean humanist body, asymmetric magazine layouts, generous margins, woven-texture detailing, and zero emojis. It honors traditional Sasak culture (the ancient Bayan Beleq Mosque, Wetu Telu, handwoven *tenun*, the foothills of Rinjani) rather than defaulting to generic smart-village tech.

## Dials

- DESIGN_VARIANCE: 8 / 10  (1 = perfect symmetry, 10 = artsy chaos)
- MOTION_INTENSITY:  6 / 10  (1 = static, 10 = cinematic physics)
- VISUAL_DENSITY:    4 / 10  (1 = airy gallery, 10 = cockpit)

## Type stack

- Display: **Fraunces** (variable, optical sizing; weights 400–600, italic 400–500 for eyebrows). Class: `font-display`.
- Body: **Plus Jakarta Sans** (weights 400–600). Default `font-sans`.
- Mono: none.
- Loaded via `<link>` in `resources/views/app.blade.php`; families wired in the `@theme` block of `resources/css/app.css`.
- Optical features enabled: `font-feature-settings: "ss01", "cv01"` on `.font-display`; `"ss01"` on body.

Hierarchy:
- Display H1 `text-4xl md:text-6xl lg:text-7xl font-display tracking-tight leading-[0.98]`
- H2 `text-3xl md:text-5xl font-display tracking-tight`
- H3 `text-xl md:text-2xl font-display`
- Body `text-base md:text-lg leading-relaxed max-w-[68ch]`
- Eyebrow `text-xs uppercase tracking-[0.18em]` (clay or indigo) OR italic Fraunces

Banned in this project: regular Inter, Roboto, Arial, system-ui as primary; serif on data/dashboard UI.

## Color tokens (OKLCH)

```css
--color-sand:          oklch(0.93 0.018 83);   /* #EFE9DD page bg     */
--color-sand-deep:     oklch(0.89 0.02 82);    /* recessed bands      */
--color-surface:       oklch(0.965 0.012 85);  /* #F6F2E9 raised      */
--color-ink:           oklch(0.22 0.012 60);   /* #1C1814 text        */
--color-ink-soft:      oklch(0.34 0.013 58);
--color-muted:         oklch(0.50 0.015 58);   /* body / captions     */
--color-border:        oklch(0.86 0.015 80);   /* hairlines           */
--color-clay:          oklch(0.55 0.115 42);   /* #B45A38 ACCENT      */
--color-clay-deep:     oklch(0.45 0.11 40);    /* hover/pressed       */
--color-indigo:        oklch(0.37 0.055 255);  /* #2B3A55 rare 2nd    */
--color-success:       oklch(0.60 0.14 150);
--color-warning:       oklch(0.70 0.15 75);
--color-error:         oklch(0.55 0.18 25);
```

Tailwind v4 generates `bg-*`, `text-*`, `border-*` utilities from these (e.g. `bg-sand`, `text-clay`, `border-border`).

Banned in this project:
- Pure `#000` / `#fff` (use tinted neutrals above)
- Purple-to-blue gradients (the AI tell), and the old per-section rainbow scroll overlay
- More than ONE accent. Clay is the accent; indigo is reserved for cultural eyebrows/labels and must stay under ~15% of any screen.

## Shadows

```css
--shadow-warm-sm: 0 1px 2px oklch(0.30 0.04 60 / 0.06), 0 2px 6px oklch(0.30 0.04 60 / 0.05);
--shadow-warm:    0 4px 10px -4px oklch(0.30 0.04 60 / 0.12), 0 12px 28px -16px oklch(0.30 0.04 60 / 0.18);
--shadow-warm-lg: 0 18px 40px -20px oklch(0.30 0.04 60 / 0.30);
```

Always tint shadows toward the warm bg hue. No pure-black drops. Utilities: `shadow-warm-sm`, `shadow-warm`, `shadow-warm-lg`.

## Motion

- Default spring: `{ type: "spring", stiffness: 120, damping: 22 }`
- Tap spring: `{ stiffness: 400, damping: 30 }`
- Hero spring: `{ stiffness: 60, damping: 18 }`
- Stagger: `0.07s` between children, `0.1s` initial delay
- CSS easing fallback: `cubic-bezier(0.16, 1, 0.3, 1)` (token `--ease-editorial`)
- Banned: linear easing for UI motion, bounce/elastic, `rotateY` card flips, infinite spinning decorative rings, animating `width`/`height`.
- `prefers-reduced-motion` respected globally (CSS guard in app.css) and via the `Reveal` primitive.

Library: framer-motion@12.

Use the shared `Reveal` component (`Components/ui/Reveal.jsx`) for in-view reveals instead of scattering inline `whileInView`.

## Layout

- Container: `Components/ui/Container.jsx` → `max-w-[1320px] mx-auto px-5 md:px-10`
- Reading width: `max-w-[68ch]`
- Section rhythm: `py-20 md:py-28`
- Full-height: `min-h-[100dvh]` ONLY — never `h-screen`
- Hero: asymmetric editorial split (text + supporting photo panel), NOT centered H1+subtitle+2CTA
- Feature/featured rows: asymmetric editorial (lead item + supporting), NEVER 3 equal cards
- Catalog grids (Products/Articles/Places listings) MAY use an even responsive grid — that is a catalog, not a marketing feature row
- Photo catalogs use CSS-columns masonry: `columns-2 gap-4 md:columns-3 lg:columns-4` with `break-inside-avoid` on each card, and images at `w-full h-auto` so nothing is cropped. No JS layout pass. Note `images` stores no width/height, so columns reflow as photos load — add dimension columns if that becomes visible.
- Mobile: collapse every `grid-cols-N` to single column below `md:`, `px-5` minimum

## Component inventory

Custom primitives — `resources/js/Components/ui/`:
- `Container`, `Button` (clay solid / outline / ghost), `Badge` (clay/indigo/neutral + availability states), `Eyebrow` (clay/indigo, uppercase-tracked), `SectionIntro` (eyebrow + Fraunces H2 + lede, left-aligned — replaces the old centered `SectionHeader` + animated underline), `Icon` (Phosphor wrapper, `weight="regular"`, size 18–22), `Reveal` (reduced-motion-aware staggered in-view wrapper).

Icons: `@phosphor-icons/react` only. No emojis anywhere.

Restyled in place (props/logic preserved): `Cards/BaseCard`, `Cards/ProductCard`, `Cards/ImageCard`, `FilterControls`, `Pagination`. `MediaBackground`, `SlideshowBackground`, `useSlideshowData` kept for non-Home pages.

## Project-specific bans

- No emojis (Phosphor icons only) — the old build used them as nav/section/badge icons; all removed.
- No `h-screen` (always `min-h-[100dvh]`).
- No full-page fixed video background or per-section scroll color overlay (removed from Home).
- No round-number fake data; use realistic Indonesian/Sasak content. Prices in `Rp` with `id-ID` formatting.
- No "Powered by Claude and ChatGPT / Made with ❤️ / Growing Together" footer slop.

## Brand voice (copy)

- Tone: warm, grounded, specific — a cultural custodian, not a brochure.
- Banned: "Discover the beauty...", "Elevate", "Seamless", "Unleash", "Next-Gen", generic "authentic products from {village}".
- Headline pattern: concrete, place-rooted ("Woven by hand in the shadow of Rinjani", "Where Wetu Telu still keeps time").
- Button labels: specific verbs ("Browse the market", "Read the story", "Open in Maps").

## Accessibility floor

- WCAG 2.2 AA contrast on all body copy (≥ 4.5:1). Ink-on-sand and muted-on-sand verified.
- Focus-visible clay rings on every interactive element (global rule in app.css).
- `prefers-reduced-motion` respected.
- 44×44px minimum touch targets on mobile.
- Real `<label>`s on every form control.

## Scope status

Built (vertical slice): design system, DESIGN.md, `MainLayout`, `ui/` primitives, `ProductCard`/`BaseCard`/`ImageCard`, `FilterControls`, `Pagination`, `Home`, `Products/Index`, `Products/Show`.

On the Figma system (see the landing-page exception below): `Home`, `SMEs/Index`, `Peta`, `Gallery`. These ship their own `Navbar`/`Footer` and do NOT use `MainLayout`.

Not yet migrated (apply this system next): `Places/Index`+`Show`, `Articles/Index`+`Show`, `SMEs/Show`, `StuntingCalculator`, and full `ArticleCard`/`PlaceCard` treatment.

## Landing page exception (2026-07-31)

`Pages/Village/Home.jsx` intentionally departs from the system above. It
implements a client-supplied Figma file ("Bayan Senaru Website", node
2031:5) pixel-for-pixel in structure, and does NOT use `MainLayout` — it
ships its own header/footer. This was an explicit, approved decision after
flagging the conflict with the rules below; do not "fix" it back to the
editorial system without checking with the user first.

What differs from the rest of the site, on this page only:
- Centered hero (H1 + tagline), not the asymmetric split used elsewhere.
- CTA pills use the new `ink` Button variant (near-black `bg-ink`, not clay).
- Headings use `font-display font-black` (Fraunces at weight 900 — the
  `@theme` Fraunces weight range and the Google Fonts `<link>` in
  `app.blade.php` were widened from `400..600` to `400..900` to support this;
  every other page still uses 400–600).
- Copy is in Bahasa Indonesia (matching the seeded village data, which is
  already Indonesian) rather than the English used in `MainLayout` chrome
  and the rest of `resources/js/Pages`.
- Photo collage gallery (rotated polaroid grid) instead of the masonry
  `columns-*` teaser pattern.

What was intentionally NOT ported from the Figma file: its stock photography
(a runner-event photo of strangers, a generic textile-shop photo) and its
"Wilayah Desa" map graphic (which was actually a map of East/South
Kalimantan — the wrong island). All imagery on this page comes from real
village data (`village.image_url`, `featuredImages`) via the existing
`imageOr` fallback, never from the Figma's placeholder assets. The footer's
"Presented by" partner-logo block and unrelated journalism-community copy
("Sajak-Sajak", `singkatsajak@gmail.com`) were also dropped — that content
belonged to a different KKN project's template and doesn't describe this
site.

## Last updated

2026-08-07 — `Gallery` migrated onto the Figma system: ~60dvh hero, CSS-columns
masonry showing every photo (no filters, no pager), infinite scroll via Inertia
v2 `WhenVisible` + `Inertia::merge`, and the shared `ui/Lightbox` in place of its
own modal. Photos now come from the `images` table, seeded by
`VillageGallerySeeder` into the `public` disk — this required `storage:link`,
which was missing from the project entirely and also blocked Filament uploads.
2026-07-31 — Documented the Home landing-page Figma exception (see above).
2026-06-26 — Initial Sasak Heritage Editorial system + vertical slice (Layout, Home, Products Index/Show).
