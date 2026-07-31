// resources/js/Pages/Village/Home.jsx
// Landing page — implements the "Bayan Senaru Website" Figma design
// (https://figma.com/design/mDaPeMz47AaV2whJP0NEC2, node 2031:5) on real
// village data. Visual system (type, color, motion, CTA shape) follows the
// Figma; copy and imagery are sourced from this village's actual data — the
// Figma file's own photography/map/footer copy were unrelated stock content
// (a Kalimantan map, a stranger's race photo, a different KKN project's
// footer) and were not ported. See DESIGN.md for the site-wide system this
// page intentionally departs from.
import { useMemo, useRef, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import {
    motion,
    AnimatePresence,
    useScroll,
    useMotionValueEvent,
    useReducedMotion,
} from "framer-motion";
import {
    List,
    X,
    Phone,
    EnvelopeSimple,
    MapPin,
    ArrowUpRight,
    CaretLeft,
    CaretRight,
    Storefront,
    InstagramLogo,
    FacebookLogo,
    YoutubeLogo,
    TiktokLogo,
    WhatsappLogo,
    LinkedinLogo,
    XLogo,
    Globe,
} from "@phosphor-icons/react";
import Container from "@/Components/ui/Container";
import Button from "@/Components/ui/Button";
import SectionIntro from "@/Components/ui/SectionIntro";
import Reveal, { RevealItem } from "@/Components/ui/Reveal";
import Lightbox from "@/Components/ui/Lightbox";
import { imageOr } from "@/lib/image";
import { spring, springHero } from "@/Components/ui/motion";

/* ------------------------------- Nav model -------------------------------- */
const NAV = [
    { name: "Beranda", href: "/" },
    { name: "Peta", href: "#wilayah" },
    { name: "Pariwisata", href: "/places" },
    { name: "UMKM", href: "#umkm" },
    { name: "Galeri", href: "#galeri" },
];

const SOCIAL_ICONS = [
    [/instagram/i, InstagramLogo],
    [/facebook|fb\.com/i, FacebookLogo],
    [/youtu/i, YoutubeLogo],
    [/tiktok/i, TiktokLogo],
    [/whatsapp|wa\.me/i, WhatsappLogo],
    [/linkedin/i, LinkedinLogo],
    [/twitter|x\.com/i, XLogo],
];

const socialIconFor = (link) => {
    const hay = `${link.icon || ""} ${link.url || ""} ${link.label || ""}`;
    const match = SOCIAL_ICONS.find(([re]) => re.test(hay));
    return match ? match[1] : Globe;
};

const mapsUrl = (village) =>
    village?.latitude && village?.longitude
        ? `https://www.google.com/maps?q=${village.latitude},${village.longitude}`
        : null;

/* --------------------------------- Header --------------------------------- */
const LandingHeader = ({ village }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

    const solid = scrolled || menuOpen;

    return (
        <motion.header
            initial={reduce ? false : { y: -64 }}
            animate={{ y: 0 }}
            transition={spring}
            className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
                solid
                    ? "border-b border-border bg-sand/90 backdrop-blur-md"
                    : "border-b border-transparent bg-transparent"
            }`}
        >
            <Container className="flex h-[76px] items-center justify-between">
                <Link
                    href="/"
                    className={`font-display text-xl font-semibold tracking-tight transition-colors ${
                        solid ? "text-ink" : "text-surface"
                    }`}
                >
                    {village?.name || "Desa"}
                </Link>

                <nav className="hidden items-center gap-1 md:flex">
                    {NAV.map((item) => (
                        <a
                            key={item.name}
                            href={item.href}
                            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                solid
                                    ? "text-ink-soft hover:text-ink"
                                    : "text-surface/85 hover:text-surface"
                            }`}
                        >
                            {item.name}
                        </a>
                    ))}
                </nav>

                <button
                    className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors md:hidden ${
                        solid ? "text-ink" : "text-surface"
                    }`}
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? (
                        <X size={22} weight="bold" />
                    ) : (
                        <List size={22} weight="bold" />
                    )}
                </button>
            </Container>

            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden border-t border-border bg-sand md:hidden"
                    >
                        <Container className="flex flex-col gap-1 py-4">
                            {NAV.map((item) => (
                                <a
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-xl px-4 py-3 text-base font-medium text-ink-soft transition-colors hover:bg-surface"
                                >
                                    {item.name}
                                </a>
                            ))}
                        </Container>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
};

/* ---------------------------------- Hero ----------------------------------- */
const Hero = ({ village }) => {
    const reduce = useReducedMotion();
    const name = village?.name || "Desa";

    return (
        <section className="relative flex min-h-[100dvh] items-center overflow-hidden">
            <div className="absolute inset-0">
                <img
                    src={imageOr(
                        village?.image_url,
                        `${village?.slug || "bayan"}-hero`,
                        1920,
                        1280
                    )}
                    alt={name}
                    className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/25" />
            </div>

            <Container className="relative z-10 flex flex-col items-center pt-[76px] text-center text-surface">
                <motion.h1
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springHero}
                    className="font-display text-6xl font-black leading-[0.95] tracking-tight md:text-8xl"
                >
                    {name}
                </motion.h1>
                {village?.description && (
                    <motion.p
                        initial={reduce ? false : { opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...springHero, delay: 0.1 }}
                        className="mt-6 max-w-[62ch] text-lg leading-relaxed text-surface/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] md:text-xl"
                    >
                        {village.description}
                    </motion.p>
                )}
            </Container>
        </section>
    );
};

/* --------------------------- Tentang Desa (About) --------------------------- */
const AboutSection = ({ village, images, placeStats }) => {
    const name = village?.name || "Desa";
    const [photoA, photoB] = images;

    const body = `Berlokasi di ${village?.address || "Kecamatan Bayan, Lombok Utara"}. ${
        placeStats?.total_places_count
            ? `${placeStats.total_places_count} titik lokasi — dari situs budaya hingga usaha warga —`
            : "Situs budaya dan usaha warga"
    } menjaga tradisi tetap hidup di tengah kehidupan sehari-hari masyarakat Sasak, dari hutan adat dan lanskap persawahan hingga kriya yang masih dibuat dengan tangan.`;

    return (
        <section id="tentang" className="scroll-mt-20 py-20 md:py-28">
            <Container className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <Reveal className="relative lg:col-span-5">
                    <div className="relative aspect-[4/5] w-[82%] overflow-hidden rounded-[1.75rem] border border-border shadow-warm-lg">
                        <img
                            src={imageOr(
                                photoA?.image_url,
                                `${village?.slug}-about-1`,
                                800,
                                1000
                            )}
                            alt={photoA?.caption || name}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="absolute -bottom-8 -right-2 aspect-[4/3] w-[58%] overflow-hidden rounded-[1.5rem] border-4 border-sand shadow-warm-lg sm:-right-4">
                        <img
                            src={imageOr(
                                photoB?.image_url,
                                `${village?.slug}-about-2`,
                                700,
                                525
                            )}
                            alt={photoB?.caption || name}
                            className="h-full w-full object-cover"
                        />
                    </div>
                </Reveal>

                <Reveal delay={0.1} className="flex flex-col justify-center lg:col-span-7">
                    <h2 className="font-display text-4xl font-black leading-[1.02] tracking-tight text-ink md:text-6xl">
                        Tentang {name}
                    </h2>
                    <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-muted md:text-lg">
                        {body}
                    </p>
                    <div className="mt-8">
                        <Button href="/articles" variant="ink">
                            Buka Cerita {name}
                        </Button>
                    </div>
                </Reveal>
            </Container>
        </section>
    );
};

/* -------------------------------- Wilayah Desa ------------------------------ */
const WilayahSection = ({ village, placeStats }) => {
    const name = village?.name || "Desa";
    const gmaps = mapsUrl(village);

    return (
        <section id="wilayah" className="scroll-mt-20 bg-sand-deep py-20 md:py-28">
            <Container>
                <h2 className="font-display text-4xl font-black leading-[1.02] tracking-tight text-ink md:text-6xl">
                    Wilayah Desa
                </h2>

                <Reveal
                    delay={0.05}
                    className="mt-10 grid grid-cols-1 overflow-hidden rounded-[1.75rem] border border-border bg-surface shadow-warm-lg lg:grid-cols-2"
                >
                    <div className="relative aspect-[4/3] lg:aspect-auto">
                        <img
                            src={imageOr(
                                village?.image_url,
                                `${village?.slug || "bayan"}-area`,
                                900,
                                900
                            )}
                            alt={`Kawasan ${name}`}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="flex flex-col justify-center p-8 md:p-14">
                        <h3 className="font-display text-2xl font-semibold tracking-tight text-ink md:text-4xl">
                            {name} dalam Peta
                        </h3>
                        <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted md:text-lg">
                            {village?.address ||
                                "Kecamatan Bayan, Kabupaten Lombok Utara, Nusa Tenggara Barat."}
                            {placeStats?.total_places_count
                                ? `. Total ${placeStats.total_places_count} titik lokasi tersebar di wilayah ini, dari situs adat hingga usaha warga.`
                                : ""}
                        </p>
                        <div className="mt-8">
                            {gmaps ? (
                                <Button href={gmaps} external variant="ink">
                                    Buka Peta {name}
                                </Button>
                            ) : (
                                <Button href="/places" variant="ink">
                                    Buka Peta {name}
                                </Button>
                            )}
                        </div>
                    </div>
                </Reveal>
            </Container>
        </section>
    );
};

/* ----------------------------------- UMKM ----------------------------------- */
const UmkmSection = ({ places, village }) => {
    const railRef = useRef(null);
    const name = village?.name || "Desa";

    if (!places?.length) return null;

    const scrollByCard = (dir) => {
        const el = railRef.current;
        if (!el) return;
        const card = el.querySelector("[data-card]");
        const delta = (card?.offsetWidth || 320) + 24;
        el.scrollBy({ left: dir === "next" ? delta : -delta, behavior: "smooth" });
    };

    return (
        <section id="umkm" className="scroll-mt-20 py-20 md:py-28">
            <Container>
                <SectionIntro
                    title="UMKM"
                    lede={`Usaha dan kriya warga ${name} — dari kain tenun hingga hasil bumi.`}
                    action={
                        <Button href="/smes" variant="ink">
                            Buka Bisnis {name}
                        </Button>
                    }
                />

                <div
                    ref={railRef}
                    className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2"
                >
                    {places.map((place) => (
                        <Link
                            key={place.id}
                            href={`/places/${place.slug}`}
                            data-card
                            className="group w-[280px] shrink-0 snap-start overflow-hidden rounded-[1.25rem] border border-border bg-surface shadow-warm-sm transition-shadow hover:shadow-warm sm:w-[320px]"
                        >
                            <div className="aspect-[4/3] overflow-hidden bg-sand-deep">
                                <img
                                    src={imageOr(
                                        place.image_url,
                                        place.slug || place.id,
                                        640,
                                        480
                                    )}
                                    alt={place.name}
                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                />
                            </div>
                            <div className="p-5">
                                <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                                    {place.name}
                                </h3>
                                {place.description && (
                                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                                        {place.description}
                                    </p>
                                )}
                                {place.smes_count > 0 && (
                                    <span className="mt-3 flex items-center gap-1.5 text-xs font-medium text-clay">
                                        <Storefront size={14} weight="fill" />
                                        {place.smes_count} usaha warga
                                    </span>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>

                {places.length > 1 && (
                    <div className="mt-6 flex items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => scrollByCard("prev")}
                            aria-label="Sebelumnya"
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-ink transition-colors hover:bg-surface"
                        >
                            <CaretLeft size={18} weight="bold" />
                        </button>
                        <button
                            type="button"
                            onClick={() => scrollByCard("next")}
                            aria-label="Berikutnya"
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-ink transition-colors hover:bg-surface"
                        >
                            <CaretRight size={18} weight="bold" />
                        </button>
                    </div>
                )}
            </Container>
        </section>
    );
};

/* ------------------------------- Galeri Desa -------------------------------- */
const ROTATIONS = [
    "rotate-[-6deg]",
    "rotate-[3deg] translate-y-4",
    "rotate-[-2deg] translate-y-8",
    "rotate-[5deg]",
    "rotate-[-4deg] translate-y-6",
    "rotate-[2deg] translate-y-2",
];

const GallerySection = ({ images, village, onOpen }) => {
    const name = village?.name || "Desa";
    if (!images?.length) return null;
    const shown = images.slice(0, 6);

    return (
        <section id="galeri" className="scroll-mt-20 bg-sand-deep py-20 md:py-28">
            <Container>
                <SectionIntro
                    align="center"
                    title={`Galeri ${name}`}
                    lede="Sekilas suasana, wajah, dan tempat yang membentuk keseharian desa."
                    className="mx-auto"
                />

                <div className="mt-8 flex justify-center">
                    <Button href="/gallery" variant="ink">
                        Buka Galeri {name}
                    </Button>
                </div>

                <Reveal
                    stagger
                    className="mt-14 flex flex-wrap items-start justify-center gap-x-6 gap-y-10 px-4"
                >
                    {shown.map((image, i) => (
                        <RevealItem
                            key={image.id}
                            className={`w-[42%] shrink-0 sm:w-[26%] lg:w-[220px] ${ROTATIONS[i % ROTATIONS.length]}`}
                        >
                            <button
                                type="button"
                                onClick={() => onOpen(i)}
                                className="group block w-full overflow-hidden border-8 border-surface bg-surface shadow-warm-lg transition-transform duration-300 hover:z-10 hover:-translate-y-1 hover:rotate-0"
                            >
                                <span className="block aspect-square overflow-hidden bg-sand">
                                    <img
                                        src={imageOr(
                                            image.image_url,
                                            image.id || i,
                                            500,
                                            500
                                        )}
                                        alt={image.caption || `Galeri ${name}`}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                                    />
                                </span>
                            </button>
                        </RevealItem>
                    ))}
                </Reveal>
            </Container>
        </section>
    );
};

/* ---------------------------------- Footer ---------------------------------- */
const LandingFooter = ({ village, socialLinks }) => {
    const name = village?.name || "Desa";
    const year = new Date().getFullYear();

    return (
        <footer id="footer" className="bg-ink text-sand">
            <Container className="py-16 md:py-20">
                <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
                    <div className="md:col-span-5">
                        <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-clay text-surface">
                                {village?.image_url ? (
                                    <img
                                        src={village.image_url}
                                        alt=""
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <span className="font-display text-lg font-semibold">
                                        {name.charAt(0)}
                                    </span>
                                )}
                            </span>
                            <span className="font-display text-2xl font-semibold tracking-tight">
                                {name}
                            </span>
                        </div>
                        <p className="mt-5 max-w-[44ch] text-sm leading-relaxed text-sand/70">
                            {village?.description ||
                                "Sebuah desa Sasak tradisional di kaki Rinjani, menjaga kriya, tempat, dan cerita tetap hidup secara daring."}
                        </p>
                        <div className="mt-6 space-y-2 text-sm text-sand/80">
                            {village?.phone_number && (
                                <a
                                    href={`tel:${village.phone_number}`}
                                    className="flex items-center gap-2.5 transition-colors hover:text-sand"
                                >
                                    <Phone size={16} weight="fill" className="text-clay" />
                                    {village.phone_number}
                                </a>
                            )}
                            {village?.email && (
                                <a
                                    href={`mailto:${village.email}`}
                                    className="flex items-center gap-2.5 transition-colors hover:text-sand"
                                >
                                    <EnvelopeSimple size={16} weight="fill" className="text-clay" />
                                    {village.email}
                                </a>
                            )}
                            {village?.address && (
                                <p className="flex items-start gap-2.5 text-sand/70">
                                    <MapPin size={16} weight="fill" className="mt-0.5 shrink-0 text-clay" />
                                    {village.address}
                                </p>
                            )}
                        </div>
                    </div>

                    <nav className="md:col-span-3 md:col-start-8">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-sand/50">
                            Jelajahi
                        </h2>
                        <ul className="mt-5 space-y-3">
                            {NAV.map((item) => (
                                <li key={item.name}>
                                    <a
                                        href={item.href}
                                        className="text-sm text-sand/80 transition-colors hover:text-clay"
                                    >
                                        {item.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="md:col-span-3">
                        {socialLinks?.length > 0 ? (
                            <>
                                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-sand/50">
                                    Media Sosial
                                </h2>
                                <ul className="mt-5 space-y-3">
                                    {socialLinks.map((link) => {
                                        const Icon = socialIconFor(link);
                                        return (
                                            <li key={link.id}>
                                                <a
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-2.5 text-sm text-sand/80 transition-colors hover:text-clay"
                                                >
                                                    <Icon size={16} weight="fill" className="text-clay" />
                                                    {link.label}
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>
                        ) : (
                            <>
                                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-sand/50">
                                    Wilayah
                                </h2>
                                <p className="mt-5 text-sm leading-relaxed text-sand/70">
                                    Kecamatan Bayan
                                    <br />
                                    Lombok Utara, NTB
                                    <br />
                                    Indonesia
                                </p>
                            </>
                        )}
                        <a
                            href="https://kecamatanbayan.id"
                            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-clay transition-colors hover:text-sand"
                        >
                            kecamatanbayan.id
                            <ArrowUpRight size={14} weight="bold" />
                        </a>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-2 border-t border-sand/15 pt-6 text-xs text-sand/55 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {year} {name}. Bagian dari jaringan Smart Village Kecamatan
                        Bayan.
                    </p>
                    <p>Menjaga warisan Sasak tetap dekat, tetap hidup.</p>
                </div>
            </Container>
        </footer>
    );
};

/* ----------------------------------- Page ------------------------------------ */
const Home = ({
    village,
    featuredPlaces = [],
    featuredImages = [],
    socialLinks = [],
    placeStats = {},
}) => {
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const name = village?.name || "Desa";

    const makerPlaces = useMemo(
        () => featuredPlaces.filter((p) => p.category?.type === "product"),
        [featuredPlaces]
    );

    const galleryImages = useMemo(() => featuredImages.slice(0, 6), [featuredImages]);
    const navigate = (dir) =>
        setLightboxIndex((i) => {
            if (i === null) return i;
            const n = galleryImages.length;
            return dir === "next" ? (i + 1) % n : (i - 1 + n) % n;
        });

    return (
        <div data-village={village?.slug} className="min-h-[100dvh] bg-sand text-ink">
            <Head title={`${name} — Desa Wisata`}>
                <meta
                    name="description"
                    content={
                        village?.description ||
                        `${name}, sebuah desa Sasak tradisional di Kecamatan Bayan, Lombok Utara.`
                    }
                />
            </Head>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-clay focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-surface"
            >
                Langsung ke konten
            </a>

            <LandingHeader village={village} />

            <main id="main">
                <Hero village={village} />
                <AboutSection
                    village={village}
                    images={featuredImages}
                    placeStats={placeStats}
                />
                <WilayahSection village={village} placeStats={placeStats} />
                <UmkmSection places={makerPlaces} village={village} />
                <GallerySection
                    images={galleryImages}
                    village={village}
                    onOpen={(i) => setLightboxIndex(i)}
                />
            </main>

            <LandingFooter village={village} socialLinks={socialLinks} />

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
        </div>
    );
};

export default Home;
