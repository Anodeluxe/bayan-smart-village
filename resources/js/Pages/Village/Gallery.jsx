// resources/js/Pages/Village/Gallery.jsx
// "Galeri" subpage, on the same Figma system as Home / SMEs / Peta (Navbar +
// Footer + SwashHeading rather than MainLayout — see DESIGN.md, "Landing page
// exception").
//
// Every photo the village has is reachable from this one page: there is no
// filter UI and no pager, just a masonry wall that grows as you scroll. The
// controller returns `photos` through Inertia::merge, so each fetch appends to
// the list instead of replacing it.
import { useState } from "react";
import { Head, WhenVisible } from "@inertiajs/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ImageSquare, CircleNotch } from "@phosphor-icons/react";
import Navbar from "@/Components/Landing/Navbar";
import Footer from "@/Components/Landing/Footer";
import SwashHeading from "@/Components/Landing/SwashHeading";
import GoldBlur from "@/Components/Landing/GoldBlur";
import Container from "@/Components/ui/Container";
import Reveal, { RevealItem } from "@/Components/ui/Reveal";
import Lightbox from "@/Components/ui/Lightbox";
import { springHero } from "@/Components/ui/motion";
import HERO_FALLBACK from "@/assets/landing/hero.jpg";

/* ---------------------------------- Hero ------------------------------------ */
// Deliberately ~60dvh, not a full-height hero: the first row of photos should
// already be peeking above the fold. Never h-screen (DESIGN.md).
const Hero = ({ village, photo }) => {
    const reduce = useReducedMotion();
    const name = village?.name || "Desa";
    const background = photo?.image_url || village?.image_url || HERO_FALLBACK;

    return (
        <section className="relative flex min-h-[60dvh] items-center overflow-hidden">
            <div className="absolute inset-0">
                <img src={background} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/30" />
            </div>

            <Container className="relative z-10 flex flex-col items-center pt-[76px] text-center">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springHero}
                >
                    <SwashHeading
                        as="h1"
                        className="text-[48px] leading-[0.95] tracking-tight text-white sm:text-[72px] lg:text-[92px]"
                    >
                        {`Galeri ${name}`}
                    </SwashHeading>
                </motion.div>
                <motion.p
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...springHero, delay: 0.1 }}
                    className="mt-5 max-w-[58ch] font-sans text-base leading-relaxed text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] md:text-lg"
                >
                    Suasana, wajah, dan tempat yang membentuk keseharian desa.
                </motion.p>
            </Container>
        </section>
    );
};

/* ------------------------------- Photo card ---------------------------------- */
// `break-inside-avoid` is what keeps a card from being split across two masonry
// columns. Height is left to the image's own ratio so nothing gets cropped.
const PhotoCard = ({ photo, villageName, onOpen }) => (
    <button
        type="button"
        onClick={onOpen}
        aria-label={`Perbesar foto: ${photo.caption || "foto desa"}`}
        className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-neutral-100 shadow-[1px_1px_6px_rgba(0,0,0,0.14)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[2px_6px_20px_rgba(0,0,0,0.22)]"
    >
        <div className="relative overflow-hidden">
            <img
                src={photo.image_url}
                alt={
                    photo.alt_text ||
                    photo.caption ||
                    photo.place?.name ||
                    `Foto ${villageName}`
                }
                loading="lazy"
                className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            {(photo.caption || photo.place?.name) && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <p className="text-left font-sans text-sm text-white">
                        {photo.caption || photo.place?.name}
                    </p>
                </div>
            )}
        </div>
    </button>
);

const LoadingRow = () => (
    <div className="flex justify-center py-10" role="status" aria-label="Memuat foto">
        <CircleNotch size={26} className="animate-spin text-neutral-400" />
    </div>
);

const EmptyState = ({ name }) => (
    <div className="flex flex-col items-center gap-4 rounded-[1.75rem] border-2 border-dashed border-black/10 px-6 py-20 text-center">
        <ImageSquare size={52} className="text-neutral-300" />
        <p className="max-w-[34ch] font-publica text-base text-neutral-500">
            {`Belum ada foto yang diunggah untuk ${name}.`}
        </p>
    </div>
);

/* ----------------------------------- Page ------------------------------------ */
const GalleryPage = ({ village, photos = [], pagination = {} }) => {
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const name = village?.name || "Desa";

    const navigate = (dir) =>
        setLightboxIndex((i) => {
            if (i === null) return i;
            const n = photos.length;
            return dir === "next" ? (i + 1) % n : (i - 1 + n) % n;
        });

    return (
        <div data-village={village?.slug} className="min-h-[100dvh] bg-white text-black">
            <Head title={`Galeri — ${name}`}>
                <meta
                    name="description"
                    content={`Kumpulan foto suasana, tempat, dan kegiatan di ${name}.`}
                />
            </Head>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                Langsung ke konten
            </a>

            <Navbar village={village} active="Galeri" />

            <main id="main">
                <Hero village={village} photo={photos[0]} />

                <section className="relative overflow-hidden bg-white py-16 md:py-24">
                    <GoldBlur className="-left-40 top-0 h-[550px] w-[550px]" />
                    <GoldBlur className="-right-40 bottom-0 h-[550px] w-[550px]" />

                    <Container className="relative">
                        {photos.length === 0 ? (
                            <EmptyState name={name} />
                        ) : (
                            <>
                                {pagination.total > 0 && (
                                    <p className="mb-8 font-publica text-sm text-neutral-500">
                                        {`Menampilkan ${photos.length} dari ${pagination.total} foto`}
                                    </p>
                                )}

                                {/* CSS columns masonry — no JS layout pass needed */}
                                <Reveal
                                    stagger
                                    className="columns-2 gap-4 md:columns-3 lg:columns-4"
                                >
                                    {photos.map((photo, i) => (
                                        <RevealItem key={photo.id} className="break-inside-avoid">
                                            <PhotoCard
                                                photo={photo}
                                                villageName={name}
                                                onOpen={() => setLightboxIndex(i)}
                                            />
                                        </RevealItem>
                                    ))}
                                </Reveal>

                                {/* Sentinel: fetching the next page appends to `photos` */}
                                {pagination.hasMore && (
                                    <WhenVisible
                                        always
                                        params={{
                                            data: { page: (pagination.page || 1) + 1 },
                                            only: ["photos", "pagination"],
                                        }}
                                        fallback={<LoadingRow />}
                                    >
                                        <LoadingRow />
                                    </WhenVisible>
                                )}
                            </>
                        )}
                    </Container>
                </section>
            </main>

            <Footer village={village} socialLinks={[]} />

            <AnimatePresence>
                {lightboxIndex !== null && (
                    <Lightbox
                        images={photos}
                        index={lightboxIndex}
                        onClose={() => setLightboxIndex(null)}
                        onNavigate={navigate}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default GalleryPage;
