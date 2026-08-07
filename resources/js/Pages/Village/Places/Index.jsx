// resources/js/Pages/Village/Places/Index.jsx
// "Pariwisata" — the tourism catalogue, on the Figma system (Navbar + Footer +
// SwashHeading) rather than MainLayout. See DESIGN.md, "Landing page exception".
//
// Two sections, deliberately different in shape:
//   SEE       — photo cards in a 2-up grid, per the supplied design. Detail that
//               does not fit on the card (ticket price, facilities, coordinates)
//               opens in PlaceModal.
//   DO & LEARN— alternating photo/text rows. Activities carry structured lists
//               (duration, best time, highlights, what to bring) that would be
//               unreadable buried in a photo overlay, so everything sits inline
//               and there is no modal.
import { useState } from "react";
import { Head } from "@inertiajs/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
    Clock,
    Sun,
    MapPin,
    Storefront,
    Backpack,
    Sparkle,
    Compass,
} from "@phosphor-icons/react";
import Navbar from "@/Components/Landing/Navbar";
import Footer from "@/Components/Landing/Footer";
import SwashHeading from "@/Components/Landing/SwashHeading";
import GoldBlur from "@/Components/Landing/GoldBlur";
import PlaceModal from "@/Components/Landing/PlaceModal";
import Container from "@/Components/ui/Container";
import Reveal, { RevealItem } from "@/Components/ui/Reveal";
import { springHero } from "@/Components/ui/motion";

// Space in the filename must be encoded or the request 404s.
const HERO_IMG = "/DSC_2571%201.png";

// "Desa Bayan" → "Bayan", so the panel reads "Katalog Pesona Bayan".
const shortName = (village) =>
    (village?.name || "Desa").replace(/^Desa\s+/i, "");

/* ---------------------------------- Hero ------------------------------------ */
const Hero = () => {
    const reduce = useReducedMotion();

    return (
        <section className="relative flex min-h-[78dvh] items-center overflow-hidden">
            <div className="absolute inset-0">
                <img src={HERO_IMG} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/25" />
            </div>

            <Container className="relative z-10 flex flex-col items-center pt-[76px] text-center">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springHero}
                >
                    <SwashHeading
                        as="h1"
                        className="text-[52px] leading-[0.95] tracking-tight text-white sm:text-[80px] lg:text-[104px]"
                    >
                        Pariwisata
                    </SwashHeading>
                </motion.div>
                {/* The mockup's English subtitle is placeholder copy, and that
                    exact phrasing is banned in DESIGN.md (Brand voice). */}
                <motion.p
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...springHero, delay: 0.1 }}
                    className="mt-5 max-w-[56ch] font-sans text-base leading-relaxed text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] md:text-lg"
                >
                    Situs adat, air terjun, dan jalur hutan di kaki Rinjani — beserta
                    hal-hal yang bisa Anda lakukan dan pelajari bersama warga.
                </motion.p>
            </Container>
        </section>
    );
};

/* ------------------------------ Katalog panel -------------------------------- */
// White panel that rides up over the hero, with the small grip bar above the
// heading exactly as in the design.
const KatalogPanel = ({ village }) => (
    <div className="relative z-20 -mt-12 rounded-t-[2.5rem] bg-white pb-10 pt-7 md:-mt-16 md:rounded-t-[3rem]">
        <div className="mx-auto mb-6 h-[5px] w-[120px] rounded-full bg-neutral-300" />
        <Container>
            <SwashHeading className="text-center text-[34px] leading-tight tracking-tight sm:text-[52px] lg:text-[62px]">
                {`Katalog Pesona ${shortName(village)}`}
            </SwashHeading>
        </Container>
    </div>
);

/* --------------------------------- SEE card ---------------------------------- */
const PlaceCard = ({ place, onOpen }) => (
    <button
        type="button"
        onClick={onOpen}
        className="group relative block w-full overflow-hidden rounded-[1.25rem] bg-neutral-800 text-left shadow-[2px_2px_12px_rgba(0,0,0,0.18)] transition-shadow hover:shadow-[3px_6px_22px_rgba(0,0,0,0.28)]"
    >
        <div className="relative aspect-[3/2] w-full overflow-hidden">
            {place.image_url ? (
                <img
                    src={place.image_url}
                    alt={place.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
            ) : (
                <div className="h-full w-full bg-neutral-300" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

            {place.category?.name && (
                <span className="absolute right-4 top-4 rounded-xl bg-black/80 px-3.5 py-1.5 font-sans text-xs font-medium text-white backdrop-blur-sm">
                    {place.category.name}
                </span>
            )}

            {/* Name + contact on the left, address + hours on the right */}
            <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex items-end justify-between gap-4">
                    <div className="min-w-0">
                        <SwashHeading
                            as="h3"
                            className="text-[24px] leading-tight text-white sm:text-[30px]"
                        >
                            {place.name}
                        </SwashHeading>
                        {(place.phone_number || place.contact_name) && (
                            <p className="mt-0.5 font-sans text-xs text-white/80 sm:text-sm">
                                {[place.phone_number, place.contact_name]
                                    .filter(Boolean)
                                    .join("  |  ")}
                            </p>
                        )}
                    </div>

                    {(place.address || place.opening_hours) && (
                        <div className="shrink-0 text-right font-sans text-white">
                            {place.address && (
                                <p className="text-[11px] leading-snug sm:text-sm">
                                    {place.address}
                                </p>
                            )}
                            {place.opening_hours && (
                                <p className="text-[11px] font-bold leading-snug sm:text-sm">
                                    {place.opening_hours}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {place.description && (
                    <p className="mt-3 line-clamp-4 font-publica text-[12px] leading-relaxed text-white/85 sm:text-[13px]">
                        {place.description}
                    </p>
                )}
            </div>
        </div>
    </button>
);

/* ------------------------------ DO & LEARN row -------------------------------- */
const Meta = ({ icon: Icon, label, value }) =>
    value ? (
        <div className="flex items-center gap-2">
            <Icon size={17} className="shrink-0 text-clay" />
            <span className="font-sans text-sm text-neutral-700">
                <span className="text-neutral-400">{label}: </span>
                {value}
            </span>
        </div>
    ) : null;

// Alternating photo/text rows. `flip` swaps the sides on odd rows; on mobile the
// photo is always first (order utilities only kick in at lg).
const ActivityRow = ({ activity, flip }) => {
    const isDo = activity.type === "do";

    return (
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <div
                className={`lg:col-span-6 ${flip ? "lg:order-2" : "lg:order-1"}`}
            >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-neutral-200 shadow-[2px_2px_18px_rgba(0,0,0,0.14)]">
                    {activity.image_url ? (
                        <img
                            src={activity.image_url}
                            alt={activity.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center">
                            <Compass size={48} className="text-neutral-400" />
                        </div>
                    )}
                </div>
            </div>

            <div
                className={`lg:col-span-6 ${flip ? "lg:order-1" : "lg:order-2"}`}
            >
                <span
                    className={`inline-block rounded-full px-3.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-widest ${
                        isDo
                            ? "bg-neutral-900 text-white"
                            : "border border-neutral-900 text-neutral-900"
                    }`}
                >
                    {isDo ? "Do" : "Learn"}
                </span>

                <SwashHeading
                    as="h3"
                    className="mt-3 text-[28px] leading-tight tracking-tight sm:text-[38px]"
                >
                    {activity.name}
                </SwashHeading>

                {activity.short_description && (
                    <p className="mt-2 font-publica text-base italic leading-relaxed text-neutral-500">
                        {activity.short_description}
                    </p>
                )}

                {activity.description && (
                    <p className="mt-4 max-w-[58ch] font-publica text-[15px] leading-relaxed text-neutral-700">
                        {activity.description}
                    </p>
                )}

                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Meta icon={Clock} label="Durasi" value={activity.duration} />
                    <Meta icon={Sun} label="Waktu terbaik" value={activity.best_time} />
                    <Meta icon={MapPin} label="Lokasi" value={activity.place?.name} />
                    <Meta
                        icon={Storefront}
                        label="Penyelenggara"
                        value={activity.sme?.name}
                    />
                </div>

                {activity.highlights?.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <Sparkle size={16} weight="fill" className="text-clay" />
                        {activity.highlights.map((h) => (
                            <span
                                key={h}
                                className="rounded-full bg-neutral-100 px-3 py-1 font-sans text-[12.5px] text-neutral-700"
                            >
                                {h}
                            </span>
                        ))}
                    </div>
                )}

                {activity.what_to_bring?.length > 0 && (
                    <div className="mt-4 flex items-start gap-2">
                        <Backpack size={17} className="mt-0.5 shrink-0 text-clay" />
                        <p className="font-sans text-sm text-neutral-600">
                            <span className="text-neutral-400">Bawa: </span>
                            {activity.what_to_bring.join(", ")}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ----------------------------------- Page ------------------------------------ */
const PlacesPage = ({ village, places = [], activities = [] }) => {
    const [selectedPlace, setSelectedPlace] = useState(null);
    const name = village?.name || "Desa";

    return (
        <div data-village={village?.slug} className="min-h-[100dvh] bg-white text-black">
            <Head title={`Pariwisata — ${name}`}>
                <meta
                    name="description"
                    content={`Destinasi, situs adat, dan aktivitas wisata di ${name}.`}
                />
            </Head>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                Langsung ke konten
            </a>

            <Navbar village={village} active="Pariwisata" />

            <main id="main">
                <Hero />
                <KatalogPanel village={village} />

                {/* ── SEE ── */}
                <section id="see" className="texture-forest relative scroll-mt-20 overflow-hidden bg-sand py-14 md:py-20">
                    <GoldBlur className="-left-40 top-0 h-[550px] w-[550px]" />
                    <Container className="relative">
                        {places.length === 0 ? (
                            <p className="py-16 text-center font-publica text-neutral-500">
                                Belum ada destinasi yang terdaftar.
                            </p>
                        ) : (
                            <Reveal stagger className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {places.map((place) => (
                                    <RevealItem key={place.id}>
                                        <PlaceCard
                                            place={place}
                                            onOpen={() => setSelectedPlace(place)}
                                        />
                                    </RevealItem>
                                ))}
                            </Reveal>
                        )}
                    </Container>
                </section>

                {/* ── DO & LEARN ── */}
                {activities.length > 0 && (
                    <section
                        id="do-learn"
                        className="relative scroll-mt-20 overflow-hidden bg-white py-20 md:py-28"
                    >
                        <GoldBlur className="-right-32 top-1/4 h-[500px] w-[500px]" />
                        <Container className="relative">
                            <SwashHeading className="text-[38px] leading-[1.02] tracking-tight sm:text-[56px] lg:text-[72px]">
                                Do &amp; Learn
                            </SwashHeading>
                            <p className="mt-4 max-w-[60ch] font-publica text-base leading-relaxed text-neutral-600 md:text-lg">
                                Kegiatan yang bisa diikuti langsung, dari menyusuri hutan
                                hingga belajar menenun bersama pengrajin desa.
                            </p>

                            <div className="mt-14 space-y-20 md:space-y-24">
                                {activities.map((activity, i) => (
                                    <Reveal key={activity.id}>
                                        <ActivityRow activity={activity} flip={i % 2 === 1} />
                                    </Reveal>
                                ))}
                            </div>
                        </Container>
                    </section>
                )}
            </main>

            <Footer village={village} socialLinks={[]} />

            <AnimatePresence>
                {selectedPlace && (
                    <PlaceModal
                        place={selectedPlace}
                        onClose={() => setSelectedPlace(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default PlacesPage;
