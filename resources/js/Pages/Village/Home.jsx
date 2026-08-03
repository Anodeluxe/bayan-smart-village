// resources/js/Pages/Village/Home.jsx
// Landing page — literal implementation of the "Bayan Senaru Website" Figma
// file (https://figma.com/design/mDaPeMz47AaV2whJP0NEC2, node 2031:5): exact
// section layout, typography (Beautique Display / okemo / Publica Sans Round
// — see --font-beautique/--font-okemo/--font-publica in app.css), photo
// treatment, and a real sliding UMKM carousel.
//
// Two things were intentionally NOT copied verbatim from the Figma, per
// direct instruction: the "Wilayah Desa" map graphic (it was actually a map
// of East/South Kalimantan, the wrong island — replaced with a placeholder),
// and the footer's unrelated journalism-project copy/logos (kept the same
// column layout, populated with this site's real contact/nav/social data).
// Everything else — hero, about, and gallery photography, and the repeated
// UMKM card photo — is the literal Figma export, resized into
// public/images/landing/.
import { useEffect, useMemo, useRef, useState } from "react";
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
    MapPin,
    CaretLeft,
    CaretRight,
    ArrowRight,
} from "@phosphor-icons/react";
import Container from "@/Components/ui/Container";
import Button from "@/Components/ui/Button";
import Reveal, { RevealItem } from "@/Components/ui/Reveal";
import Lightbox from "@/Components/ui/Lightbox";
import { spring, springHero } from "@/Components/ui/motion";
import SwashHeading from "@/Components/Landing/SwashHeading";
import GoldBlur from "@/Components/Landing/GoldBlur";
import Footer from "@/Components/Landing/Footer";
import SmeModal from "@/Components/Landing/SmeModal";
import { NAV } from "@/Components/Landing/constants";
import HERO_IMG from "@/assets/landing/hero.jpg";
import ABOUT_IMG_1 from "@/assets/landing/about-1.jpg";
import ABOUT_IMG_2 from "@/assets/landing/about-2.jpg";
import TOKO_IMG from "@/assets/landing/toko.jpg";
import GALLERY_IMG_1 from "@/assets/landing/gallery-1.jpg";
import GALLERY_IMG_2 from "@/assets/landing/gallery-2.jpg";
import GALLERY_IMG_3 from "@/assets/landing/gallery-3.jpg";
import GALLERY_IMG_4 from "@/assets/landing/gallery-4.jpg";
import GALLERY_IMG_5 from "@/assets/landing/gallery-5.jpg";
import GALLERY_IMG_6 from "@/assets/landing/gallery-6.jpg";

/* --------------------------- Literal Figma assets -------------------------- */
const GALLERY_IMAGES = [
    { id: "g1", image_url: GALLERY_IMG_1, rotate: -10.76, flip: false, caption: "Suasana desa" },
    { id: "g2", image_url: GALLERY_IMG_2, rotate: -1.14, flip: false, caption: "Pesisir Lombok Utara" },
    { id: "g3", image_url: GALLERY_IMG_3, rotate: -176.87, flip: true, caption: "Lanskap perbukitan" },
    { id: "g4", image_url: GALLERY_IMG_4, rotate: 3.56, flip: false, caption: "Jalur menuju desa" },
    { id: "g5", image_url: GALLERY_IMG_5, rotate: 0, flip: false, caption: "Kegiatan warga" },
    { id: "g6", image_url: GALLERY_IMG_6, rotate: -5.42, flip: false, caption: "Pemandangan dari ketinggian" },
];

const mapsUrl = (village) =>
    village?.latitude && village?.longitude
        ? `https://www.google.com/maps?q=${village.latitude},${village.longitude}`
        : null;

const chunk = (arr, size) => {
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
};

/* --------------------------------- Header ---------------------------------- */
const LandingHeader = ({ village }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

    const solid = scrolled || menuOpen;
    const name = village?.name || "Desa";
    const [firstWord, ...restWords] = name.split(" ");

    return (
        <motion.header
            initial={reduce ? false : { y: -64 }}
            animate={{ y: 0 }}
            transition={spring}
            className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
                solid
                    ? "border-b border-black/10 bg-white/90 backdrop-blur-md"
                    : "border-b border-transparent bg-transparent"
            }`}
        >
            <Container className="flex h-[76px] items-center justify-between">
                <Link
                    href="/"
                    className={`font-sans text-lg tracking-tight transition-colors ${
                        solid ? "text-black" : "text-white"
                    }`}
                >
                    <span className="font-normal">{firstWord}</span>
                    {restWords.length > 0 && (
                        <span className="font-medium"> {restWords.join(" ")}</span>
                    )}
                </Link>

                <nav className="hidden items-center gap-1 md:flex">
                    {NAV.map((item, i) => (
                        <a
                            key={item.name}
                            href={item.href}
                            className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                solid
                                    ? "text-neutral-700 hover:text-black"
                                    : "text-white/90 hover:text-white"
                            }`}
                        >
                            {item.name}
                            {i === 0 && (
                                <span
                                    aria-hidden="true"
                                    className="absolute inset-x-3 -bottom-0.5 h-[3px] rounded-full bg-[#F9CE6C]"
                                />
                            )}
                        </a>
                    ))}
                </nav>

                <button
                    className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors md:hidden ${
                        solid ? "text-black" : "text-white"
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
                        className="overflow-hidden border-t border-black/10 bg-white md:hidden"
                    >
                        <Container className="flex flex-col gap-1 py-4">
                            {NAV.map((item) => (
                                <a
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-xl px-4 py-3 text-base font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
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

/* ---------------------------------- Hero ------------------------------------ */
const Hero = ({ village }) => {
    const reduce = useReducedMotion();
    const name = village?.name || "Desa";

    return (
        <section className="relative flex min-h-[100dvh] items-center overflow-hidden">
            <div className="absolute inset-0">
                <img src={HERO_IMG} alt={name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
            </div>

            <Container className="relative z-10 flex flex-col items-center pt-[76px] text-center">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springHero}
                >
                    <SwashHeading
                        as="h1"
                        className="text-[56px] leading-[0.95] tracking-tight text-white sm:text-[80px] lg:text-[104px]"
                    >
                        {name}
                    </SwashHeading>
                </motion.div>
                {village?.description && (
                    <motion.p
                        initial={reduce ? false : { opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...springHero, delay: 0.1 }}
                        className="mt-6 max-w-[62ch] font-sans text-lg leading-relaxed text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] md:text-xl"
                    >
                        {village.description}
                    </motion.p>
                )}
            </Container>
        </section>
    );
};

/* --------------------------- Tentang Desa (About) --------------------------- */
const AboutSection = ({ village, placeStats }) => {
    const name = village?.name || "Desa";

    const body = `Berlokasi di ${village?.address || "Kecamatan Bayan, Lombok Utara"}. ${
        placeStats?.total_places_count
            ? `${placeStats.total_places_count} titik lokasi — dari situs budaya hingga usaha warga —`
            : "Situs budaya dan usaha warga"
    } menjaga tradisi tetap hidup di tengah kehidupan sehari-hari masyarakat Sasak, dari hutan adat dan lanskap persawahan hingga kriya yang masih dibuat dengan tangan.`;

    return (
        <section id="tentang" className="relative scroll-mt-20 overflow-hidden bg-white py-20 md:py-28">
            <GoldBlur className="-left-40 -top-40 h-[550px] w-[550px]" />
            <Container className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <Reveal className="relative lg:col-span-5">
                    <div className="relative aspect-[4/5] w-[82%] overflow-hidden rounded-[1.75rem] border border-black/5 shadow-[2px_2px_24px_rgba(0,0,0,0.2)]">
                        <img
                            src={ABOUT_IMG_1}
                            alt=""
                            className="h-full w-full scale-[2.2] object-cover"
                        />
                    </div>
                    <div className="absolute -bottom-8 -right-2 aspect-square w-[58%] overflow-hidden rounded-[1.5rem] border-4 border-white shadow-[2px_2px_16px_rgba(0,0,0,0.2)] sm:-right-4">
                        <img
                            src={ABOUT_IMG_2}
                            alt=""
                            className="h-full w-full scale-[2.4] object-cover"
                        />
                    </div>
                </Reveal>

                <Reveal delay={0.1} className="flex flex-col justify-center lg:col-span-7">
                    <SwashHeading className="text-[42px] leading-[1.02] tracking-tight sm:text-[64px] lg:text-[82px]">
                        {`Tentang ${name}`}
                    </SwashHeading>
                    <p className="mt-6 max-w-[62ch] font-publica text-base leading-relaxed text-neutral-700 md:text-lg">
                        {body}
                    </p>
                    <div className="mt-8">
                        <Button href="/articles" variant="ink">
                            {`Buka Cerita ${name}`}
                        </Button>
                    </div>
                </Reveal>
            </Container>
        </section>
    );
};

/* ------------------------------- Wilayah Desa -------------------------------- */
const WilayahPlaceholder = () => (
    <div className="texture-forest relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-sand-deep to-surface lg:aspect-auto">
        <div className="flex flex-col items-center gap-3 text-center">
            <MapPin size={64} weight="fill" className="text-clay/70" />
            <p className="max-w-[20ch] text-sm font-medium text-muted">
                Peta interaktif segera hadir
            </p>
        </div>
    </div>
);

const WilayahSection = ({ village, placeStats }) => {
    const name = village?.name || "Desa";
    const gmaps = mapsUrl(village);

    return (
        <section id="wilayah" className="relative scroll-mt-20 overflow-hidden bg-neutral-50 py-20 md:py-28">
            <GoldBlur className="-right-32 top-1/3 h-[500px] w-[500px]" />
            <Container className="relative">
                <SwashHeading className="text-[42px] leading-[1.02] tracking-tight sm:text-[64px] lg:text-[82px]">
                    Wilayah Desa
                </SwashHeading>

                <Reveal
                    delay={0.05}
                    className="mt-10 grid grid-cols-1 overflow-hidden rounded-[1.75rem] border border-black/5 bg-white shadow-[2px_2px_24px_rgba(0,0,0,0.12)] lg:grid-cols-2"
                >
                    <WilayahPlaceholder />
                    <div className="flex flex-col justify-center p-8 md:p-14">
                        <SwashHeading as="h3" className="text-2xl tracking-tight md:text-4xl">
                            {`${name} dalam Peta`}
                        </SwashHeading>
                        <p className="mt-5 max-w-[46ch] font-publica text-base leading-relaxed text-neutral-700 md:text-lg">
                            {village?.address ||
                                "Kecamatan Bayan, Kabupaten Lombok Utara, Nusa Tenggara Barat."}
                            {placeStats?.total_places_count
                                ? `. Total ${placeStats.total_places_count} titik lokasi tersebar di wilayah ini, dari situs adat hingga usaha warga.`
                                : ""}
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <Button href="/peta" variant="ink">
                                {`Buka Peta ${name}`}
                            </Button>
                            {gmaps && (
                                <a
                                    href={gmaps}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-publica text-sm text-neutral-500 underline-offset-2 hover:text-black hover:underline"
                                >
                                    Buka Google Maps ↗
                                </a>
                            )}
                        </div>
                    </div>
                </Reveal>
            </Container>
        </section>
    );
};

/* ----------------------------------- UMKM ------------------------------------ */
const UmkmCarousel = ({ smes, village, onSelectSme }) => {
    const name = village?.name || "Desa";
    const [perView, setPerView] = useState(4);
    const [page, setPage] = useState(0);
    const reduce = useReducedMotion();

    useEffect(() => {
        const calc = () => {
            const w = window.innerWidth;
            setPerView(w >= 1024 ? 4 : w >= 640 ? 2 : 1);
        };
        calc();
        window.addEventListener("resize", calc);
        return () => window.removeEventListener("resize", calc);
    }, []);

    // Append a CTA "see all" pseudo-item as the last slide
    const allItems = useMemo(
        () => [...smes, { __cta: true, id: "__cta" }],
        [smes]
    );
    const groups = useMemo(() => chunk(allItems, perView), [allItems, perView]);
    const totalPages = groups.length || 1;

    useEffect(() => setPage(0), [perView, smes.length]);

    if (!smes?.length) return null;

    const next = () => setPage((p) => (p + 1) % totalPages);
    const prev = () => setPage((p) => (p - 1 + totalPages) % totalPages);

    return (
        <section id="umkm" className="relative scroll-mt-20 overflow-hidden bg-white py-20 md:py-28">
            <GoldBlur className="-left-32 bottom-0 h-[600px] w-[600px]" />
            <Container className="relative">
                {/* Heading + CTA button */}
                <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <SwashHeading className="text-[42px] leading-[1.02] tracking-tight sm:text-[64px] lg:text-[82px]">
                        UMKM
                    </SwashHeading>
                    <Button href="/smes" variant="ink" className="shrink-0 self-start md:self-auto">
                        {`Buka Bisnis ${name}`}
                    </Button>
                </div>

                {/* Slide track */}
                <div className="mt-10 overflow-hidden">
                    <div
                        className="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                            transform: `translateX(-${page * 100}%)`,
                            ...(reduce ? { transition: "none" } : {}),
                        }}
                    >
                        {groups.map((group, gi) => (
                            <div key={gi} className="flex w-full shrink-0 gap-5 md:gap-6">
                                {group.map((item) =>
                                    item.__cta ? (
                                        /* ── "See all" CTA card ── */
                                        <Link
                                            key="__cta"
                                            href="/smes"
                                            className="group flex flex-1 flex-col overflow-hidden rounded-[1.25rem] bg-neutral-900 shadow-[1.3px_1.3px_6.5px_rgba(0,0,0,0.15)] transition-shadow hover:shadow-[2px_2px_14px_rgba(0,0,0,0.25)]"
                                        >
                                            {/* Mirror 4:3 image area */}
                                            <div className="flex aspect-[4/3] items-center justify-center bg-neutral-800">
                                                <ArrowRight
                                                    size={52}
                                                    weight="bold"
                                                    className="text-white/60 transition-transform duration-300 group-hover:translate-x-2 group-hover:text-white"
                                                />
                                            </div>
                                            {/* Mirror text area */}
                                            <div className="p-5">
                                                <SwashHeading
                                                    as="span"
                                                    className="block text-xl text-white"
                                                >
                                                    Lihat Semua UMKM
                                                </SwashHeading>
                                                <p className="mt-2 line-clamp-3 font-publica text-[13px] leading-relaxed text-white/50">
                                                    Temukan semua usaha warga desa.
                                                </p>
                                            </div>
                                        </Link>
                                    ) : (
                                        /* ── SME card ── */
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => onSelectSme(item)}
                                            className="group flex flex-1 cursor-pointer flex-col overflow-hidden rounded-[1.25rem] border border-black/5 bg-white text-left shadow-[1.3px_1.3px_6.5px_rgba(0,0,0,0.15)] transition-shadow hover:shadow-[2px_2px_12px_rgba(0,0,0,0.2)]"
                                        >
                                            <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                                                <img
                                                    src={item.logo_url || TOKO_IMG}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                                />
                                            </div>
                                            <div className="p-5">
                                                <SwashHeading as="h3" className="text-xl">
                                                    {item.name}
                                                </SwashHeading>
                                                {item.description && (
                                                    <p className="mt-2 line-clamp-3 font-publica text-[13px] leading-relaxed text-neutral-600">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </div>
                                        </button>
                                    )
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Pill navigation — matches Figma: both arrows in one capsule */}
                {totalPages > 1 && (
                    <div className="mt-8 flex justify-center">
                        <div className="inline-flex items-center overflow-hidden rounded-full bg-white shadow-[0_2px_14px_rgba(0,0,0,0.10)]">
                            <button
                                type="button"
                                onClick={prev}
                                aria-label="Sebelumnya"
                                className="flex h-14 w-14 items-center justify-center text-black transition-colors hover:bg-neutral-50 active:bg-neutral-100"
                            >
                                <CaretLeft size={20} weight="bold" />
                            </button>
                            <div className="h-5 w-px bg-black/10" />
                            <button
                                type="button"
                                onClick={next}
                                aria-label="Berikutnya"
                                className="flex h-14 w-14 items-center justify-center text-black transition-colors hover:bg-neutral-50 active:bg-neutral-100"
                            >
                                <CaretRight size={20} weight="bold" />
                            </button>
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
};

/* -------------------------------- Galeri Desa --------------------------------- */
const GallerySection = ({ village, onOpen }) => {
    const name = village?.name || "Desa";

    return (
        <section id="galeri" className="relative scroll-mt-20 overflow-hidden bg-neutral-50 py-20 md:py-28">
            <GoldBlur className="right-1/4 -top-24 h-[500px] w-[500px]" />
            <Container className="relative flex flex-col items-center text-center">
                <SwashHeading className="text-[42px] leading-[1.02] tracking-tight sm:text-[64px] lg:text-[82px]">
                    {`Galeri ${name}`}
                </SwashHeading>
                <p className="mt-4 max-w-[60ch] font-publica text-base leading-relaxed text-neutral-600 md:text-lg">
                    Sekilas suasana, wajah, dan tempat yang membentuk keseharian desa.
                </p>

                <div className="mt-8">
                    <Button href="/gallery" variant="ink">
                        {`Buka Galeri ${name}`}
                    </Button>
                </div>

                <Reveal
                    stagger
                    className="mt-14 flex flex-wrap items-start justify-center gap-x-6 gap-y-10 px-4"
                >
                    {GALLERY_IMAGES.map((image, i) => (
                        <RevealItem
                            key={image.id}
                            className="w-[42%] shrink-0 sm:w-[26%] lg:w-[220px]"
                        >
                            <button
                                type="button"
                                onClick={() => onOpen(i)}
                                className="group block w-full origin-center overflow-hidden border-8 border-white bg-white shadow-[1px_1px_4px_rgba(0,0,0,0.25)] transition-transform duration-300 hover:z-10 hover:-translate-y-1 hover:!rotate-0"
                                style={{
                                    transform: `rotate(${image.rotate}deg)${image.flip ? " scaleY(-1)" : ""}`,
                                }}
                            >
                                <span className="block aspect-square overflow-hidden bg-sand">
                                    <img
                                        src={image.image_url}
                                        alt={image.caption}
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

/* ----------------------------------- Page ------------------------------------ */
const Home = ({
    village,
    featuredPlaces = [],
    featuredSmes = [],
    socialLinks = [],
    placeStats = {},
}) => {
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const [selectedSme, setSelectedSme] = useState(null);

    const navigate = (dir) =>
        setLightboxIndex((i) => {
            if (i === null) return i;
            const n = GALLERY_IMAGES.length;
            return dir === "next" ? (i + 1) % n : (i - 1 + n) % n;
        });

    return (
        <div data-village={village?.slug} className="min-h-[100dvh] bg-white text-black">
            <Head title={`${village?.name || "Desa"} — Desa Wisata`}>
                <meta
                    name="description"
                    content={
                        village?.description ||
                        `${village?.name || "Desa"}, sebuah desa Sasak tradisional di Kecamatan Bayan, Lombok Utara.`
                    }
                />
            </Head>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                Langsung ke konten
            </a>

            <LandingHeader village={village} />

            <main id="main">
                <Hero village={village} />
                <AboutSection village={village} placeStats={placeStats} />
                <WilayahSection village={village} placeStats={placeStats} />
                <UmkmCarousel
                    smes={featuredSmes}
                    village={village}
                    onSelectSme={setSelectedSme}
                />
                <GallerySection village={village} onOpen={(i) => setLightboxIndex(i)} />
            </main>

            <Footer village={village} socialLinks={socialLinks} />

            {/* Gallery lightbox */}
            <AnimatePresence>
                {lightboxIndex !== null && (
                    <Lightbox
                        images={GALLERY_IMAGES}
                        index={lightboxIndex}
                        onClose={() => setLightboxIndex(null)}
                        onNavigate={navigate}
                    />
                )}
            </AnimatePresence>

            {/* SME detail modal */}
            <AnimatePresence>
                {selectedSme && (
                    <SmeModal
                        sme={selectedSme}
                        onClose={() => setSelectedSme(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Home;
