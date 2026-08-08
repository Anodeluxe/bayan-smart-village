// resources/js/Components/Landing/Navbar.jsx
// Solid floating navbar — Figma node 2081:401 ("Navbar"). Distinct from the
// Home page's transparent-over-hero header: this one is always solid, for
// interior pages that don't have a full-bleed hero directly behind the top
// of the viewport.
//
// `compact` swaps the floating pill for a flush full-bleed bar (NAVBAR_H tall,
// pinned to the top edge). Used by the Peta page, where the map needs every
// pixel of viewport it can get.
import { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { motion, AnimatePresence } from "framer-motion";
import { List, X } from "@phosphor-icons/react";
import Container from "@/Components/ui/Container";
import { navFor, BRAND_MARKS, villageMark } from "./constants";

const edgeGlow = (side) => ({
    background: `radial-gradient(ellipse 260px 140% at ${side}, rgba(199,152,5,0.35), rgba(199,152,5,0) 70%)`,
});

const BrandMarks = ({ slug, compact = false }) => {
    const size = compact ? "h-7" : "h-8";
    const crest = villageMark(slug);

    return (
        <span className="flex shrink-0 items-center gap-2">
            {crest && (
                <img src={crest} alt="" className={`${size} w-auto object-contain`} />
            )}
            <img
                src={BRAND_MARKS.project}
                alt=""
                className={`${size} w-auto object-contain`}
            />
        </span>
    );
};

// Height of the compact bar — exported so pages can offset content by it.
export const NAVBAR_COMPACT_H = 56;

const Navbar = ({ village, active = "Beranda", compact = false }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const nav = navFor(usePage().props.mapAssets?.hasWebgis);
    const name = village?.name || "Desa";
    const [firstWord, ...restWords] = name.split(" ");

    return (
        <header
            className={
                compact
                    ? "fixed inset-x-0 top-0 z-50"
                    : "fixed inset-x-4 top-4 z-50 md:inset-x-8 md:top-6"
            }
        >
            <div
                className={
                    compact
                        ? "relative w-full overflow-hidden border-b border-black/10 bg-white"
                        : "relative mx-auto max-w-[1320px] overflow-hidden rounded-full bg-white shadow-[2px_2px_9px_rgba(0,0,0,0.2)]"
                }
            >
                <div aria-hidden="true" className="absolute inset-0" style={edgeGlow("0% 50%")} />
                <div aria-hidden="true" className="absolute inset-0" style={edgeGlow("100% 50%")} />

                <Container
                    className={`relative flex items-center justify-between ${
                        compact ? "max-w-none px-4 md:px-6" : "h-[64px]"
                    }`}
                    style={compact ? { height: `${NAVBAR_COMPACT_H}px` } : undefined}
                >
                    <Link href="/" className="flex items-center gap-2.5">
                        <BrandMarks slug={village?.slug} compact={compact} />
                        <span
                            className={`font-sans tracking-tight text-black ${compact ? "text-base" : "text-lg"}`}
                        >
                            <span className="font-normal">{firstWord}</span>
                            {restWords.length > 0 && (
                                <span className="font-medium"> {restWords.join(" ")}</span>
                            )}
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-1 md:flex">
                        {nav.map((item) => (
                            <a
                                key={item.name}
                                href={item.href}
                                className="relative rounded-full px-4 py-2 text-sm font-medium text-black transition-colors hover:text-neutral-600"
                            >
                                {item.name}
                                {item.name === active && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-x-3 -bottom-0.5 h-[3px] rounded-full bg-[#F9CE6C]"
                                    />
                                )}
                            </a>
                        ))}
                    </nav>

                    <button
                        className="flex h-11 w-11 items-center justify-center rounded-full text-black md:hidden"
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
                    </button>
                </Container>
            </div>

            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className={
                            compact
                                ? "w-full overflow-hidden border-b border-black/10 bg-white shadow-[0_6px_12px_rgba(0,0,0,0.08)] md:hidden"
                                : "mx-auto mt-2 max-w-[1320px] overflow-hidden rounded-3xl bg-white shadow-[2px_2px_9px_rgba(0,0,0,0.2)] md:hidden"
                        }
                    >
                        <div className="flex flex-col gap-1 p-3">
                            {nav.map((item) => (
                                <a
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-xl px-4 py-3 text-base font-medium text-black transition-colors hover:bg-neutral-100"
                                >
                                    {item.name}
                                </a>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};

export default Navbar;
