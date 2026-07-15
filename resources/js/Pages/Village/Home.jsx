// resources/js/Pages/Village/Home.jsx
// Sasak Heritage Editorial home. See ./DESIGN.md.
import { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
    ArrowRight,
    ArrowDown,
    Storefront,
    MapPin,
    Star,
} from "@phosphor-icons/react";
import MainLayout from "@/Layouts/MainLayout";
import Container from "@/Components/ui/Container";
import Button from "@/Components/ui/Button";
import Eyebrow from "@/Components/ui/Eyebrow";
import SectionIntro from "@/Components/ui/SectionIntro";
import Reveal, { RevealItem } from "@/Components/ui/Reveal";
import Lightbox from "@/Components/ui/Lightbox";
import { ProductCard } from "@/Components/Cards/Index";
import PlaceExplorer from "@/Components/PlaceExplorer";
import { imageOr } from "@/lib/image";
import { springHero } from "@/Components/ui/motion";

const formatRp = (n) => new Intl.NumberFormat("id-ID").format(n);

const leadPrice = (p) => {
    if (p.price) return `Rp${formatRp(p.price)}`;
    if (p.price_range_min) return `From Rp${formatRp(p.price_range_min)}`;
    return "Price on request";
};

/* --------------- Village identity — nature vs. adat emphasis -------------- */
const VILLAGE_THEME = {
    senaru: {
        eyebrow: "Gateway to Rinjani · North Lombok",
        eyebrowTone: "clay",
        // Subtle forest-green tint on the hero image overlay
        heroOverlay:
            "from-[oklch(0.18_0.07_155)]/30 via-[oklch(0.18_0.07_155)]/10 to-transparent",
        accentTexture: "forest", // horizontal topographic lines for alam
        ctaPrimary: { label: "Explore places", href: "/places" },
        ctaSecondary: { label: "View products", href: "/products" },
        placesEyebrow: "Into the wild",
        placesTitle: "Trails, falls, and forest",
        placesLede:
            "Waterfalls, forest paths, and the routes that lead toward Rinjani's crater — all starting from Senaru.",
        makersEyebrow: "Grown and made here",
        makersTitle: "Local goods from the mountain village",
        makersLede:
            "Provisions and handicraft from the people who live closest to the forest floor.",
        marketEyebrow: "From the forest floor",
        marketTitle: "The Senaru market",
        marketLede:
            "Coffee, spices, and woven goods from Senaru's small growers and makers — sourced at the source.",
        storiesEyebrow: "Trek & Village Life",
        storiesLede:
            "Notes from the trails, the waterfalls, and the quiet life in Rinjani's shadow.",
        galleryEyebrow: "In frame",
        galleryTitle: "Senaru, in pictures",
        galleryLede:
            "Views from the forest canopy, the trails, and the village paths that thread through it all.",
    },
    bayan: {
        eyebrow: "Heart of Wetu Telu · North Lombok",
        eyebrowTone: "indigo",
        heroOverlay: "from-ink/30 via-transparent to-transparent",
        accentTexture: "tenun", // diagonal woven hatch — Bayan's cultural marker
        ctaPrimary: { label: "Browse the market", href: "/products" },
        ctaSecondary: { label: "Explore places", href: "/places" },
        placesEyebrow: "Sacred ground",
        placesTitle: "Sites of history and ritual",
        placesLede:
            "Bayan Beleq Mosque, ancestral sites, and corners of the village that carry centuries of Sasak memory.",
        makersEyebrow: "Who makes it",
        makersTitle: "Homes of the makers",
        makersLede:
            "The workshops and shopfronts where Bayan's small businesses keep their crafts going.",
        marketEyebrow: "From the makers",
        marketTitle: "The village market",
        marketLede:
            "Cloth, food, and craft made by Bayan's own communities — each piece carrying a maker's name.",
        storiesEyebrow: "Wetu Telu & beyond",
        storiesLede:
            "Notes on ritual, harvest, and the people keeping Bayan's traditions in motion.",
        galleryEyebrow: "In frame",
        galleryTitle: "The village, in pictures",
        galleryLede:
            "Moments from Bayan's markets, mosques, and the slopes above them.",
    },
};

const getTheme = (slug) => VILLAGE_THEME[slug] || VILLAGE_THEME.bayan;

/* ---------------------------------- Hero --------------------------------- */
const Hero = ({ village, theme }) => {
    const reduce = useReducedMotion();
    const name = village?.name || "Bayan";

    return (
        <section className="relative min-h-[100dvh] overflow-hidden pt-[72px]">
            <Container className="grid min-h-[calc(100dvh-72px)] grid-cols-1 items-center gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-0">
                {/* Text */}
                <div className="lg:col-span-6 xl:col-span-5">
                    <motion.div
                        initial={reduce ? false : { opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={springHero}
                    >
                        <Eyebrow tone={theme.eyebrowTone}>
                            {theme.eyebrow}
                        </Eyebrow>
                        <h1 className="mt-6 font-display text-5xl font-semibold leading-[0.98] tracking-tight text-ink md:text-7xl">
                            {name}
                        </h1>
                        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-muted">
                            {village?.description ||
                                (village?.slug === "senaru"
                                    ? "A village at the northern foot of Rinjani — where cloud forest, waterfalls, and the trek to the crater begin."
                                    : "A traditional Sasak village in the foothills of Rinjani — where woven cloth, old timber mosques, and everyday craft still keep their own time.")}
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <Button
                                href={theme.ctaPrimary.href}
                                icon={ArrowRight}
                            >
                                {theme.ctaPrimary.label}
                            </Button>
                            <Button
                                href={theme.ctaSecondary.href}
                                variant="outline"
                            >
                                {theme.ctaSecondary.label}
                            </Button>
                        </div>
                    </motion.div>
                </div>

                {/* Image panel */}
                <motion.div
                    initial={reduce ? false : { opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ ...springHero, delay: 0.1 }}
                    className="relative lg:col-span-6 xl:col-span-7"
                >
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border shadow-warm-lg sm:aspect-[3/2] lg:aspect-[4/5]">
                        <img
                            src={imageOr(
                                village?.image_url,
                                `${village?.slug || "bayan"}-hero`,
                                1200,
                                1500
                            )}
                            alt={`${name}, North Lombok`}
                            className="h-full w-full object-cover"
                        />
                        <div
                            className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${theme.heroOverlay}`}
                        />
                    </div>
                    {/* Accent texture tab — tenun weave for Bayan, topographic lines for Senaru */}
                    {theme.accentTexture === "tenun" && (
                        <div className="texture-tenun absolute -left-3 -top-3 -z-10 hidden h-28 w-28 rounded-2xl border border-border lg:block" />
                    )}
                    {theme.accentTexture === "forest" && (
                        <div className="texture-forest absolute -left-3 -top-3 -z-10 hidden h-28 w-28 rounded-2xl border border-border lg:block" />
                    )}
                </motion.div>
            </Container>

            <Reveal
                className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center"
                delay={0.4}
            >
                <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted">
                    <ArrowDown size={14} weight="bold" />
                    Scroll
                </span>
            </Reveal>
        </section>
    );
};

/* ----------------------------- Featured market --------------------------- */
const FeaturedMarket = ({ products, theme }) => {
    if (!products?.length) return null;
    const [lead, ...rest] = products.slice(0, 5);
    const supporting = rest.slice(0, 4);

    return (
        <section className="bg-sand-deep py-20 md:py-28">
            <Container>
                <SectionIntro
                    eyebrow={theme.marketEyebrow}
                    title={theme.marketTitle}
                    lede={theme.marketLede}
                    action={
                        <Button href="/products" variant="ghost" icon={ArrowRight}>
                            View all products
                        </Button>
                    }
                />

                <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Lead feature */}
                    <Reveal className="lg:col-span-5">
                        <Link
                            href={`/products/${lead.slug}`}
                            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-warm-sm transition-shadow hover:shadow-warm"
                        >
                            <div className="relative aspect-[4/3] overflow-hidden bg-sand-deep lg:aspect-auto lg:flex-1">
                                <img
                                    src={imageOr(
                                        lead.primary_image_url,
                                        lead.slug || lead.id,
                                        1000,
                                        900
                                    )}
                                    alt={lead.name}
                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                />
                                {lead.is_featured && (
                                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-clay px-3 py-1 text-xs font-semibold text-surface">
                                        <Star size={13} weight="fill" />
                                        Maker's pick
                                    </span>
                                )}
                            </div>
                            <div className="p-6">
                                {lead.category?.name && (
                                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-clay">
                                        {lead.category.name}
                                    </span>
                                )}
                                <h3 className="mt-2 font-display text-2xl leading-tight tracking-tight text-ink md:text-3xl">
                                    {lead.name}
                                </h3>
                                {(lead.short_description || lead.description) && (
                                    <p className="mt-3 line-clamp-2 max-w-[48ch] text-sm leading-relaxed text-muted">
                                        {lead.short_description ||
                                            lead.description?.replace(
                                                /<[^>]*>/g,
                                                ""
                                            )}
                                    </p>
                                )}
                                <div className="mt-5 flex items-center justify-between">
                                    <span className="font-display text-xl font-semibold text-ink">
                                        {leadPrice(lead)}
                                    </span>
                                    {lead.sme?.name && (
                                        <span className="flex items-center gap-1.5 text-sm text-muted">
                                            <Storefront size={15} />
                                            {lead.sme.name}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </Link>
                    </Reveal>

                    {/* Supporting grid */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                        {supporting.map((p, i) => (
                            <ProductCard key={p.id} product={p} index={i} />
                        ))}
                    </div>
                </div>
            </Container>
        </section>
    );
};

/* -------------------------------- Stories -------------------------------- */
const Stories = ({ articles, theme }) => {
    if (!articles?.length) return null;
    const [lead, ...rest] = articles.slice(0, 4);

    const dateOf = (a) =>
        a.published_at || a.created_at
            ? new Date(a.published_at || a.created_at).toLocaleDateString(
                  "id-ID",
                  { year: "numeric", month: "long", day: "numeric" }
              )
            : "";

    return (
        <section className="py-20 md:py-28">
            <Container>
                <SectionIntro
                    eyebrow={theme.storiesEyebrow}
                    eyebrowTone="indigo"
                    title="Stories from the village"
                    lede={theme.storiesLede}
                    action={
                        <Button href="/articles" variant="ghost" icon={ArrowRight}>
                            Read all stories
                        </Button>
                    }
                />

                <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
                    {/* Lead story */}
                    <Reveal className="lg:col-span-7">
                        <Link
                            href={`/articles/${lead.slug}`}
                            className="group block"
                        >
                            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-sand-deep shadow-warm-sm">
                                <img
                                    src={imageOr(
                                        lead.cover_image_url,
                                        lead.slug || lead.id,
                                        1100,
                                        700
                                    )}
                                    alt={lead.title}
                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                />
                            </div>
                            <div className="mt-5">
                                <span className="text-xs text-muted">
                                    {dateOf(lead)}
                                    {lead.place?.name
                                        ? ` · ${lead.place.name}`
                                        : ""}
                                </span>
                                <h3 className="mt-2 font-display text-2xl leading-tight tracking-tight text-ink transition-colors group-hover:text-clay-deep md:text-4xl">
                                    {lead.title}
                                </h3>
                                <p className="mt-3 line-clamp-2 max-w-[60ch] text-base leading-relaxed text-muted">
                                    {lead.content?.replace(/<[^>]*>/g, "")}
                                </p>
                            </div>
                        </Link>
                    </Reveal>

                    {/* Rest — editorial divide-y list */}
                    <Reveal
                        stagger
                        className="divide-y divide-border lg:col-span-5"
                    >
                        {rest.map((a) => (
                            <RevealItem key={a.id}>
                                <Link
                                    href={`/articles/${a.slug}`}
                                    className="group flex items-start gap-4 py-5 first:pt-0"
                                >
                                    <span className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-sand-deep">
                                        <img
                                            src={imageOr(
                                                a.cover_image_url,
                                                a.slug || a.id,
                                                240,
                                                200
                                            )}
                                            alt=""
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-xs text-muted">
                                            {dateOf(a)}
                                        </span>
                                        <span className="mt-1 block font-display text-lg leading-snug tracking-tight text-ink transition-colors group-hover:text-clay-deep">
                                            {a.title}
                                        </span>
                                    </span>
                                </Link>
                            </RevealItem>
                        ))}
                    </Reveal>
                </div>
            </Container>
        </section>
    );
};

/* ----------------------------- Gallery teaser ---------------------------- */
const GalleryTeaser = ({ images, theme, onOpen }) => {
    if (!images?.length) return null;
    const shown = images.slice(0, 7);

    return (
        <section className="bg-sand-deep py-20 md:py-28">
            <Container>
                <SectionIntro
                    eyebrow={theme.galleryEyebrow}
                    title={theme.galleryTitle}
                    lede={theme.galleryLede}
                    action={
                        <Button href="/gallery" variant="ghost" icon={ArrowRight}>
                            Open the gallery
                        </Button>
                    }
                />

                <Reveal
                    stagger
                    className="mt-12 columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4"
                >
                    {shown.map((image, i) => (
                        <RevealItem key={image.id}>
                            <button
                                type="button"
                                onClick={() => onOpen(i)}
                                className="group relative block w-full overflow-hidden rounded-xl border border-border bg-sand"
                            >
                                <img
                                    src={imageOr(
                                        image.image_url,
                                        image.id || i,
                                        600,
                                        i % 3 === 0 ? 800 : 600
                                    )}
                                    alt={image.caption || "Village photograph"}
                                    loading="lazy"
                                    className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                />
                                {(image.caption || image.place?.name) && (
                                    <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                        {image.place?.name && (
                                            <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-sand/90">
                                                <MapPin size={11} weight="fill" />
                                                {image.place.name}
                                            </span>
                                        )}
                                        {image.caption && (
                                            <span className="mt-0.5 block truncate text-sm text-surface">
                                                {image.caption}
                                            </span>
                                        )}
                                    </span>
                                )}
                            </button>
                        </RevealItem>
                    ))}
                </Reveal>
            </Container>
        </section>
    );
};

/* ---------------------------------- Page --------------------------------- */
const Home = ({
    village,
    featuredPlaces = [],
    featuredProducts = [],
    featuredArticles = [],
    featuredImages = [],
    placeStats = {},
}) => {
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const theme = getTheme(village?.slug);

    const tourismPlaces = featuredPlaces.filter(
        (p) => p.category?.type === "service"
    );
    const makerPlaces = featuredPlaces.filter(
        (p) => p.category?.type === "product"
    );

    const galleryImages = featuredImages.slice(0, 7);
    const navigate = (dir) =>
        setLightboxIndex((i) => {
            if (i === null) return i;
            const n = galleryImages.length;
            return dir === "next" ? (i + 1) % n : (i - 1 + n) % n;
        });

    return (
        <MainLayout title={`Welcome to ${village?.name || "Bayan"}`}>
            <Head title={`${village?.name || "Bayan"} — Sasak Heritage Village`} />

            <Hero village={village} theme={theme} />

            {tourismPlaces.length > 0 && (
                <section className="py-20 md:py-28">
                    <Container>
                        <SectionIntro
                            eyebrow={theme.placesEyebrow}
                            title={theme.placesTitle}
                            lede={theme.placesLede}
                        />
                        <div className="mt-12">
                            <PlaceExplorer
                                places={tourismPlaces}
                                mapSide="left"
                                accent="clay"
                            />
                        </div>
                    </Container>
                </section>
            )}

            {makerPlaces.length > 0 && (
                <section className="bg-sand-deep py-20 md:py-28">
                    <Container>
                        <SectionIntro
                            eyebrow={theme.makersEyebrow}
                            eyebrowTone="indigo"
                            title={theme.makersTitle}
                            lede={theme.makersLede}
                        />
                        <div className="mt-12">
                            <PlaceExplorer
                                places={makerPlaces}
                                mapSide="right"
                                accent="indigo"
                            />
                        </div>
                    </Container>
                </section>
            )}

            <FeaturedMarket products={featuredProducts} theme={theme} />

            <Stories articles={featuredArticles} theme={theme} />

            <GalleryTeaser
                images={galleryImages}
                theme={theme}
                onOpen={(i) => setLightboxIndex(i)}
            />

            <AnimatePresence>
                {lightboxIndex !== null && (
                    <Lightbox
                        images={galleryImages}
                        index={lightboxIndex}
                        onClose={() => setLightboxIndex(null)}
                        onNavigate={navigate}
                    />
                )}
            </AnimatePresence>
        </MainLayout>
    );
};

export default Home;
