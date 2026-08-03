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
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import Navbar from "@/Components/Landing/Navbar";
import Footer from "@/Components/Landing/Footer";
import SwashHeading from "@/Components/Landing/SwashHeading";
import GoldBlur from "@/Components/Landing/GoldBlur";
import SmeModal from "@/Components/Landing/SmeModal";
import Pagination from "@/Components/Pagination";
import { springHero } from "@/Components/ui/motion";
import HERO_IMG from "@/assets/landing/hero-umkm.jpg";
import TOKO_IMG from "@/assets/landing/toko.jpg";
import ADAT_IMG_1 from "@/assets/landing/adat-1.jpg";
import ADAT_IMG_2 from "@/assets/landing/adat-2.jpg";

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
                            <div className="p-5">
                                <SwashHeading as="h3" className="text-2xl">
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

/* --------------------------- Baju Adat Kami / Jelajahi ------------------------ */
const BajuAdat = () => (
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
                    <div className="absolute inset-0 -translate-x-6 rotate-[-6deg] overflow-hidden rounded-[1.3rem] opacity-60">
                        <img src={ADAT_IMG_1} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="absolute inset-0 translate-x-6 rotate-[6deg] overflow-hidden rounded-[1.3rem] opacity-60">
                        <img src={ADAT_IMG_1} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="absolute inset-0 overflow-hidden rounded-[1.6rem] shadow-[4px_4px_12px_rgba(0,0,0,0.4)]">
                        <img src={ADAT_IMG_2} alt="Londong Abang" className="h-full w-full object-cover" />
                    </div>

                    <div className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4">
                        <button
                            type="button"
                            aria-label="Sebelumnya"
                            aria-disabled="true"
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                        >
                            <CaretLeft size={18} weight="bold" />
                        </button>
                        <button
                            type="button"
                            aria-label="Berikutnya"
                            aria-disabled="true"
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                        >
                            <CaretRight size={18} weight="bold" />
                        </button>
                    </div>
                </div>

                <div>
                    <SwashHeading as="h3" className="text-[32px] text-white sm:text-[42px]">
                        Jelajahi Bayan
                    </SwashHeading>
                    <p className="mt-6 font-['Inter'] text-base leading-relaxed text-white/90 md:text-lg">
                        Kain bermotif garis atau kotak-kotak dengan dominasi warna merah hati
                        yang digunakan sebagai bawahan atau sarung. Londong Abang umumnya
                        dikenakan oleh kaum laki-laki, khususnya dalam acara adat atau
                        upacara tradisional, dengan fungsi utamanya adalah penutup bagian
                        bawah tubuh, menyerupai sarung.
                    </p>
                </div>
            </div>
        </div>
    </section>
);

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
                <BajuAdat />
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
