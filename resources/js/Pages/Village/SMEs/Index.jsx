// resources/js/Pages/Village/SMEs/Index.jsx
// "UMKM" subpage — implements the Figma file's UMKM page (node 2045:115)
// and reuses the standalone Navbar component (node 2081:401). See
// Pages/Village/Home.jsx for the sibling landing page this shares its
// visual system with.
//
// The "Baju Adat Kami / Jelajahi Bayan" section has no backing data model
// (no Article/Place maps to "traditional clothing catalog") — it renders
// the one real content item from the Figma file (accurate information
// about Sasak "Londong Abang" cloth) as static content, not fabricated
// placeholder copy.
import { useState } from "react";
import { Head, Link } from "@inertiajs/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Navbar from "@/Components/Landing/Navbar";
import Footer from "@/Components/Landing/Footer";
import SwashHeading from "@/Components/Landing/SwashHeading";
import GoldBlur from "@/Components/Landing/GoldBlur";
import SmeModal from "@/Components/Landing/SmeModal";
import Pagination from "@/Components/Pagination";
import { springHero } from "@/Components/ui/motion";
import HERO_IMG from "@/assets/landing/hero-umkm.jpg";
import TOKO_IMG from "@/assets/landing/toko.jpg";

/* ---------------------------------- Hero ------------------------------------ */
const Hero = () => {
    const reduce = useReducedMotion();

    return (
        <section className="relative flex min-h-[100dvh] items-center overflow-hidden">
            <div className="absolute inset-0">
                <img src={HERO_IMG} alt="UMKM" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
            </div>

            <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-col items-center px-5 pt-[76px] text-center md:px-10">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springHero}
                >
                    <SwashHeading
                        as="h1"
                        className="text-[56px] leading-[0.95] tracking-tight text-white sm:text-[80px] lg:text-[104px]"
                    >
                        UMKM
                    </SwashHeading>
                </motion.div>
                <motion.p
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...springHero, delay: 0.1 }}
                    className="mt-6 max-w-[62ch] font-sans text-lg leading-relaxed text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)] md:text-xl"
                >
                    Usaha dan kriya warga, dari kain tenun turun-temurun hingga hasil bumi Lombok Utara.
                </motion.p>
            </div>
        </section>
    );
};

/* ------------------------------ Katalog Lokal -------------------------------- */
const Katalog = ({ smes, paginationData, onSelectSme }) => {
    if (!smes.length) {
        return (
            <section className="relative overflow-hidden bg-white py-20 md:py-28">
                <div className="mx-auto w-full max-w-[1320px] px-5 md:px-10">
                    <SwashHeading
                        className="text-center text-[42px] sm:text-[64px] lg:text-[78px]"
                        style={{ color: "#363636" }}
                    >
                        Katalog Lokal Kami
                    </SwashHeading>
                    <p className="mt-8 text-center font-publica text-neutral-500">
                        Belum ada usaha warga yang terdaftar.
                    </p>
                </div>
            </section>
        );
    }

    return (
        <section className="relative overflow-hidden bg-white py-20 md:py-28">
            <GoldBlur className="-left-40 top-0 h-[550px] w-[550px]" />
            <GoldBlur className="-right-40 bottom-0 h-[550px] w-[550px]" />

            <div className="relative mx-auto w-full max-w-[1320px] px-5 md:px-10">
                <SwashHeading
                    className="text-center text-[42px] sm:text-[64px] lg:text-[78px]"
                    style={{ color: "#363636" }}
                >
                    Katalog Lokal Kami
                </SwashHeading>

                <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {smes.map((sme) => (
                        <button
                            key={sme.id}
                            type="button"
                            onClick={() => onSelectSme(sme)}
                            className="group block w-full cursor-pointer overflow-hidden rounded-[10px] bg-white text-left shadow-[1px_1px_5px_rgba(0,0,0,0.25)] transition-shadow hover:shadow-[2px_2px_10px_rgba(0,0,0,0.25)]"
                        >
                            <div className="relative aspect-[4/3] overflow-hidden bg-sand-deep">
                                <img
                                    src={sme.logo_url || TOKO_IMG}
                                    alt={sme.name}
                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                />
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-white" />
                            </div>
                            {/* Fixed height with clamped text, so a two-line
                                name cannot make one card taller than its
                                neighbours and knock the photo row out of
                                alignment. 40px padding + 2 title lines (64) +
                                8 gap + 3 body lines (63) ≈ 175. */}
                            <div className="h-[180px] p-5">
                                <SwashHeading as="h3" className="line-clamp-2 text-2xl">
                                    {sme.name}
                                </SwashHeading>
                                {sme.description && (
                                    <p className="mt-2 line-clamp-3 font-publica text-[13px] leading-relaxed text-neutral-700">
                                        {sme.description}
                                    </p>
                                )}
                            </div>
                        </button>
                    ))}
                </div>

                <Pagination paginationData={paginationData} />
            </div>
        </section>
    );
};

/* ----------------------------------- Page ------------------------------------ */
const SMEsIndex = ({ village, smes }) => {
    const [selectedSme, setSelectedSme] = useState(null);
    const smesData = smes?.data || [];

    return (
        <div data-village={village?.slug} className="min-h-[100dvh] bg-white text-black">
            <Head title={`UMKM — ${village?.name || "Desa"}`}>
                <meta
                    name="description"
                    content={`Katalog usaha dan UMKM warga ${village?.name || "desa"}.`}
                />
            </Head>

            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-black focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                Langsung ke konten
            </a>

            <Navbar village={village} active="UMKM" />

            <main id="main">
                <Hero />
                <Katalog
                    smes={smesData}
                    paginationData={smes}
                    onSelectSme={setSelectedSme}
                />
            </main>

            <Footer village={village} socialLinks={[]} />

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

export default SMEsIndex;
