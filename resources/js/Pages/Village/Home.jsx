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
import { NAV, BRAND_MARKS } from "@/Components/Landing/constants";
import HERO_IMG from "@/assets/landing/hero.jpg";
import TOKO_IMG from "@/assets/landing/toko.jpg";
import ADAT_IMG from "@/assets/landing/adat-2.jpg";
import GALLERY_IMG_1 from "@/assets/landing/gallery-1.jpg";
import GALLERY_IMG_2 from "@/assets/landing/gallery-2.jpg";
import GALLERY_IMG_3 from "@/assets/landing/gallery-3.jpg";
import GALLERY_IMG_4 from "@/assets/landing/gallery-4.jpg";
import GALLERY_IMG_5 from "@/assets/landing/gallery-5.jpg";
import GALLERY_IMG_6 from "@/assets/landing/gallery-6.jpg";

// Served straight from public/ rather than bundled — these are full-resolution
// photographs, so keeping them out of the JS asset graph avoids inlining them.
const ABOUT_IMG_1 = "/masjidbeliq.png";
const ABOUT_IMG_2 = "/DSC05974.JPG";

// Downscaled from tanji.png (8.1 MB, 2731x4096) to match its carousel partner
// adat-2.jpg (683x1024). The original is kept in public/ untouched.
const TANJI_IMG = "/tanji-web.jpg";

/* --------------------------- Literal Figma assets -------------------------- */
// Galeri collage, laid out exactly as in the Figma frame. Every number is a
// percentage of a 1324x936 stage: `left`/`top` are the card's UN-rotated
// top-left corner, `w` its width, `ar` its aspect ratio (w/h), `z` its stacking
// order (the two centre photos sit on top of their neighbours). Rotation is
// kept out of `transform` shorthand and passed as a --rot custom property so
// the card can straighten itself on hover.
//
// g3 is stored as rotate 3.13 + mirrorX. Figma writes the same transform as
// rotate(-176.87deg) scaleY(-1), which reduces to rotate(3.13deg) scaleX(-1);
// the reduced form is used so hovering straightens it instead of flipping it
// upside down.
const GALLERY_IMAGES = [
    { id: "g1", image_url: GALLERY_IMG_1, caption: "Suasana desa",
      left: 17.89, top: 22.92, w: 22.0, ar: 1.55, rotate: -10.76, z: 1 },
    { id: "g2", image_url: GALLERY_IMG_2, caption: "Pesisir Lombok Utara",
      left: 37.73, top: 11.12, w: 23.4, ar: 1.25, rotate: -1.14, z: 2 },
    { id: "g3", image_url: GALLERY_IMG_3, caption: "Lanskap perbukitan",
      left: 62.63, top: 23.43, w: 23.6, ar: 1.56, rotate: 3.13, mirrorX: true, z: 1 },
    { id: "g4", image_url: GALLERY_IMG_4, caption: "Jalur menuju desa",
      left: 19.16, top: 59.27, w: 22.7, ar: 1.47, rotate: 3.56, z: 1 },
    { id: "g5", image_url: GALLERY_IMG_5, caption: "Kegiatan warga",
      left: 38.69, top: 66.81, w: 26.4, ar: 1.48, rotate: 0, z: 2 },
    { id: "g6", image_url: GALLERY_IMG_6, caption: "Pemandangan dari ketinggian",
      left: 64.59, top: 60.34, w: 22.4, ar: 1.34, rotate: -5.42, z: 1 },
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
            <Container className="flex h-[64px] items-center justify-between">
                <Link href="/" className="flex items-center gap-2.5">
                    {/* Sits over the hero photo before the header turns solid,
                        so the marks get a shadow to stay readable there. */}
                    <span
                        className={`flex shrink-0 items-center gap-2 transition-[filter] ${
                            solid ? "" : "[filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.5))]"
                        }`}
                    >
                        <img src={BRAND_MARKS.village} alt="" className="h-10 w-auto object-contain" />
                        <img src={BRAND_MARKS.project} alt="" className="h-10 w-auto object-contain" />
                    </span>
                    <span
                        className={`font-sans text-lg tracking-tight transition-colors ${
                            solid ? "text-black" : "text-white"
                        }`}
                    >
                        <span className="font-normal">{firstWord}</span>
                        {restWords.length > 0 && (
                            <span className="font-medium"> {restWords.join(" ")}</span>
                        )}
                    </span>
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
                {/* `muted` + `playsInline` are what actually make autoplay work
                    (browsers block sound-on autoplay; iOS otherwise hijacks the
                    video fullscreen). The still is the poster, so the hero never
                    flashes black while the clip buffers — and it stands in
                    entirely for anyone who prefers reduced motion. */}
                {reduce ? (
                    <img src={HERO_IMG} alt={name} className="h-full w-full object-cover" />
                ) : (
                    <video
                        src="/video/videobackground.mp4"
                        poster={HERO_IMG}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        className="h-full w-full object-cover"
                    />
                )}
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
                            alt="Masjid Kuno Bayan Beleq"
                            loading="lazy"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="absolute -bottom-8 -right-2 aspect-square w-[58%] overflow-hidden rounded-[1.5rem] border-4 border-white shadow-[2px_2px_16px_rgba(0,0,0,0.2)] sm:-right-4">
                        <img
                            src={ABOUT_IMG_2}
                            alt={`Suasana keseharian di ${name}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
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
// QGIS export of the Bayan delineation (public/peta basic bayan ano.svg). It
// is an A4 *portrait* page render, so it is capped by height and centred with
// generous padding — matching the Figma, where the map sits as a modest plate
// with white space around it rather than filling its half of the card.
const WilayahMap = ({ name }) => (
    <div className="flex items-center justify-center bg-white p-8 sm:p-10 lg:p-12">
        <img
            src="/peta%20basic%20bayan%20ano.svg"
            alt={`Peta wilayah ${name}`}
            loading="lazy"
            className="max-h-[300px] w-auto max-w-full object-contain sm:max-h-[360px]"
        />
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
                    <WilayahMap name={name} />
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
    // Gap lives in state alongside perView so the card-width math below can
    // subtract it exactly — a `gap-5 md:gap-6` class alone can't be measured.
    const [{ perView, gap }, setLayout] = useState({ perView: 4, gap: 24 });
    const [page, setPage] = useState(0);
    const reduce = useReducedMotion();

    useEffect(() => {
        const calc = () => {
            const w = window.innerWidth;
            if (w >= 1024) setLayout({ perView: 4, gap: 24 });
            else if (w >= 640) setLayout({ perView: 2, gap: 20 });
            else setLayout({ perView: 1, gap: 20 });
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

    // Fixed width rather than flex-1, so a partial last page (one SME + the
    // CTA) keeps the same card size instead of stretching to fill the row.
    const cardStyle = {
        width: `calc((100% - ${(perView - 1) * gap}px) / ${perView})`,
        flexGrow: 0,
        flexShrink: 0,
    };

    // Image is a fixed 4:3 of a fixed width, and the text block is a fixed
    // height with clamped title/description — so every card is identical and
    // the section height never jumps between pages.
    const bodyClass = "h-[172px] p-5";

    // Must match the `px-4` bleed on the clipping wrapper below (1rem = 16px).
    const BLEED = 16;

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
                        {`Lihat Semua UMKM ${name}`}
                    </Button>
                </div>

                {/* Slide track — the negative margin + padding pair gives the
                    cards' drop shadows room inside `overflow-hidden` while
                    keeping them flush with the Container's edges. That widened
                    clip window would otherwise expose the next slide's leading
                    edge, so each slide carries a matching gutter and the
                    translate adds that gutter back per page. */}
                <div className="-mx-4 mt-6 overflow-hidden px-4 py-4">
                    <div
                        className="flex items-start transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                            transform: `translateX(calc(-${page * 100}% - ${page * BLEED * 2}px))`,
                            ...(reduce ? { transition: "none" } : {}),
                        }}
                    >
                        {groups.map((group, gi) => (
                            <div
                                key={gi}
                                className="flex w-full shrink-0 items-start"
                                style={{ gap: `${gap}px`, marginRight: `${BLEED * 2}px` }}
                            >
                                {group.map((item) =>
                                    item.__cta ? (
                                        /* ── "See all" CTA card ── */
                                        <Link
                                            key="__cta"
                                            href="/smes"
                                            style={cardStyle}
                                            className="group flex flex-col overflow-hidden rounded-[1.25rem] bg-neutral-900 shadow-[1.3px_1.3px_6.5px_rgba(0,0,0,0.15)] transition-shadow hover:shadow-[2px_2px_14px_rgba(0,0,0,0.25)]"
                                        >
                                            {/* Mirror 4:3 image area */}
                                            <div className="flex aspect-[4/3] w-full items-center justify-center bg-neutral-800">
                                                <ArrowRight
                                                    size={52}
                                                    weight="bold"
                                                    className="text-white/60 transition-transform duration-300 group-hover:translate-x-2 group-hover:text-white"
                                                />
                                            </div>
                                            {/* Mirror text area */}
                                            <div className={bodyClass}>
                                                <SwashHeading
                                                    as="span"
                                                    className="line-clamp-2 block text-xl text-white"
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
                                            style={cardStyle}
                                            className="group flex cursor-pointer flex-col overflow-hidden rounded-[1.25rem] border border-black/5 bg-white text-left shadow-[1.3px_1.3px_6.5px_rgba(0,0,0,0.15)] transition-shadow hover:shadow-[2px_2px_12px_rgba(0,0,0,0.2)]"
                                        >
                                            <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                                                <img
                                                    src={item.logo_url || TOKO_IMG}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                                />
                                            </div>
                                            <div className={bodyClass}>
                                                <SwashHeading as="h3" className="line-clamp-2 text-xl">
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

/* --------------------------- Baju Adat Kami ----------------------------------- */
// Moved here from the UMKM page — traditional cloth belongs with the village's
// culture, not its business catalogue. Two slides, and unlike the old version
// the arrows actually work (they were rendered aria-disabled placeholders).
const ADAT_SLIDES = [
    { image: ADAT_IMG, label: "Londong Abang" },
    { image: TANJI_IMG, label: "Tanji" },
];

const BajuAdat = () => {
    const [index, setIndex] = useState(0);
    const reduce = useReducedMotion();
    const slide = ADAT_SLIDES[index];

    const go = (dir) =>
        setIndex((i) => (i + dir + ADAT_SLIDES.length) % ADAT_SLIDES.length);

    return (
        <section className="relative mx-4 my-4 overflow-hidden rounded-[3.75rem] bg-[#0d0d0d] py-20 md:mx-8 md:py-28">
            <GoldBlur className="-left-32 top-1/4 h-[500px] w-[500px] opacity-70" />
            <GoldBlur className="right-0 top-0 h-[450px] w-[450px] opacity-70" />

            <div className="relative mx-auto w-full max-w-[1320px] px-5 md:px-10">
                <p
                    className="bg-clip-text text-center font-beautique text-[42px] font-black tracking-tight text-transparent sm:text-[64px] lg:text-[78px]"
                    style={{
                        backgroundImage:
                            "linear-gradient(91deg, rgb(243,243,211) 6%, rgb(255,255,255) 30%, rgb(239,227,197) 52%, rgb(255,255,255) 83%)",
                    }}
                >
                    <span className="font-okemo font-normal">B</span>aju{" "}
                    <span className="font-okemo font-normal">A</span>dat{" "}
                    <span className="font-okemo font-normal">K</span>ami
                </p>

                <div className="mt-16 grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
                    <div className="relative mx-auto aspect-[4/5] w-full max-w-[380px]">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={slide.label}
                                className="absolute inset-0 overflow-hidden rounded-[1.6rem] shadow-[4px_4px_12px_rgba(0,0,0,0.4)]"
                                initial={reduce ? false : { opacity: 0, scale: 1.03 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={reduce ? {} : { opacity: 0 }}
                                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <img
                                    src={slide.image}
                                    alt={slide.label}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                />
                                {/* The shared copy no longer names a single cloth,
                                    so each slide identifies itself. */}
                                <span className="absolute bottom-4 left-4 rounded-full bg-black/55 px-3.5 py-1.5 font-sans text-xs text-white backdrop-blur-sm">
                                    {slide.label}
                                </span>
                            </motion.div>
                        </AnimatePresence>

                        <div className="absolute -bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-4">
                            <button
                                type="button"
                                aria-label="Kain sebelumnya"
                                onClick={() => go(-1)}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                            >
                                <CaretLeft size={18} weight="bold" />
                            </button>
                            <button
                                type="button"
                                aria-label="Kain berikutnya"
                                onClick={() => go(1)}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                            >
                                <CaretRight size={18} weight="bold" />
                            </button>
                        </div>
                    </div>

                    <div>
                        <SwashHeading as="h3" className="text-[32px] text-white sm:text-[42px]">
                            Jelajahi Bayan
                        </SwashHeading>
                        <p className="mt-6 font-publica text-base leading-relaxed text-white/90 md:text-lg">
                            Kain tenun Bayan dikerjakan dengan alat tenun bukan mesin,
                            bermotif garis dan kotak yang diwariskan turun-temurun.
                            Kain-kain ini dikenakan pada acara adat dan upacara
                            tradisional, dan sebagian di antaranya masih ditenun oleh
                            pengrajin desa hingga hari ini.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

/* -------------------------------- Galeri Desa --------------------------------- */
// One polaroid. `--rot` comes from the positioning wrapper so that hovering the
// card can override it locally and straighten the photo.
const GalleryPhoto = ({ image, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        aria-label={`Perbesar foto: ${image.caption}`}
        className="group relative block w-full origin-center overflow-hidden border-8 border-white bg-sand shadow-[1px_1px_4px_rgba(0,0,0,0.25)] transition-[transform,translate,box-shadow] duration-300 hover:z-10 hover:-translate-y-1 hover:shadow-[2px_6px_18px_rgba(0,0,0,0.28)] hover:[--rot:0deg]"
        style={{
            aspectRatio: image.ar,
            transform: `rotate(var(--rot,0deg))${image.mirrorX ? " scaleX(-1)" : ""}`,
        }}
    >
        <img
            src={image.image_url}
            alt={image.caption}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
    </button>
);

// `collage` sizes the title in cqw so it tracks the stage exactly as in Figma;
// the stacked fallback has no query container, so it uses plain breakpoints.
const GalleryHeading = ({ name, collage = false, className = "", style }) => (
    <div
        className={`flex flex-col items-center text-center ${collage ? "gap-3" : "gap-4"} ${className}`}
        style={style}
    >
        <SwashHeading
            className={collage ? "tracking-tight" : "text-[42px] leading-[1.02] tracking-tight sm:text-[56px]"}
            style={collage ? { fontSize: "4.67cqw", lineHeight: 1.0 } : undefined}
        >
            {`Galeri ${name}`}
        </SwashHeading>
        <div className="pointer-events-auto">
            <Button href="/gallery" variant="ink">
                {`Buka Galeri ${name}`}
            </Button>
        </div>
    </div>
);

const GallerySection = ({ village, onOpen }) => {
    const name = village?.name || "Desa";

    return (
        <section id="galeri" className="relative scroll-mt-20 overflow-hidden bg-neutral-50 py-20 md:py-28">
            <GoldBlur className="right-1/4 -top-24 h-[500px] w-[500px]" />
            <Container className="relative">
                {/* ── Figma collage (lg+) — photos absolutely placed around the title ── */}
                <Reveal
                    stagger
                    className="relative hidden aspect-[1324/936] w-full lg:block"
                    style={{ containerType: "inline-size" }}
                >
                    {GALLERY_IMAGES.map((image, i) => (
                        <RevealItem
                            key={image.id}
                            className="absolute"
                            style={{
                                left: `${image.left}%`,
                                top: `${image.top}%`,
                                width: `${image.w}%`,
                                zIndex: image.z,
                                "--rot": `${image.rotate}deg`,
                            }}
                        >
                            <GalleryPhoto image={image} onClick={() => onOpen(i)} />
                        </RevealItem>
                    ))}

                    <GalleryHeading
                        name={name}
                        collage
                        className="pointer-events-none absolute inset-x-0 z-[3]"
                        style={{ top: "52%", transform: "translateY(-50%)" }}
                    />
                </Reveal>

                {/* ── Stacked fallback below lg, where the collage would be unreadable ── */}
                <div className="lg:hidden">
                    <GalleryHeading name={name} />
                    <Reveal
                        stagger
                        className="mt-14 flex flex-wrap items-start justify-center gap-x-6 gap-y-10 px-4"
                    >
                        {GALLERY_IMAGES.map((image, i) => (
                            <RevealItem
                                key={image.id}
                                className="w-[46%] shrink-0 sm:w-[30%]"
                                style={{ "--rot": `${image.rotate}deg` }}
                            >
                                <GalleryPhoto image={image} onClick={() => onOpen(i)} />
                            </RevealItem>
                        ))}
                    </Reveal>
                </div>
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
                <BajuAdat />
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
