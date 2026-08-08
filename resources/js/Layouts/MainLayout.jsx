// resources/js/Layouts/MainLayout.jsx
// Sasak Heritage Editorial chrome — light sand header + editorial footer.
import { useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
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
} from "@phosphor-icons/react";
import Container from "@/Components/ui/Container";
import { spring } from "@/Components/ui/motion";

const NAV = [
    { name: "Home", href: "/" },
    { name: "Places", href: "/places" },
    { name: "Makers", href: "/smes" },
    { name: "Market", href: "/products" },
    { name: "Stories", href: "/articles" },
    { name: "Gallery", href: "/gallery" },
];

// Activities (DO & LEARN) only exists for villages that have any — the server
// sends `villageHasActivities` (see AppServiceProvider) so the menu stays
// defined once here rather than every page checking for it.
const navFor = (villageHasActivities) => {
    if (!villageHasActivities) return NAV;
    const withActivities = [...NAV];
    withActivities.splice(2, 0, { name: "Activities", href: "/activities" });
    return withActivities;
};

const isActivePath = (href) => {
    if (typeof window === "undefined") return false;
    const path = window.location.pathname;
    return href === "/" ? path === "/" : path.startsWith(href);
};

export default function MainLayout({ children, title = "", description = "" }) {
    const { props } = usePage();
    const village = props.village;
    const navItems = navFor(props.villageHasActivities);
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const reduce = useReducedMotion();

    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

    const villageName = village?.name || "Bayan";
    const year = new Date().getFullYear();

    return (
        <div data-village={village?.slug} className="flex min-h-[100dvh] flex-col bg-sand text-ink">
            <Head>
                <title>
                    {title
                        ? `${title} — ${villageName}`
                        : `${villageName} — Sasak Heritage Village`}
                </title>
                <meta
                    name="description"
                    content={
                        description ||
                        village?.description ||
                        `${villageName}, a traditional Sasak village in the foothills of Rinjani, North Lombok.`
                    }
                />
            </Head>

            {/* Skip link for keyboard users */}
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-clay focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-surface"
            >
                Skip to content
            </a>

            {/* Header */}
            <motion.header
                initial={reduce ? false : { y: -64 }}
                animate={{ y: 0 }}
                transition={spring}
                className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
                    scrolled
                        ? "border-b border-border bg-sand/85 backdrop-blur-md"
                        : "border-b border-transparent bg-transparent"
                }`}
            >
                <Container className="flex h-[72px] items-center justify-between">
                    <Link
                        href="/"
                        className="group flex items-center gap-3"
                        aria-label={`${villageName} — home`}
                    >
                        <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-clay text-surface">
                            {village?.image_url ? (
                                <img
                                    src={village.image_url}
                                    alt=""
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="font-display text-lg font-semibold">
                                    {villageName.charAt(0)}
                                </span>
                            )}
                        </span>
                        <span className="flex flex-col leading-none">
                            <span className="font-display text-xl font-semibold tracking-tight text-ink">
                                {villageName}
                            </span>
                            <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                                Smart Village
                            </span>
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden items-center gap-1 md:flex">
                        {navItems.map((item) => {
                            const active = isActivePath(item.href);
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                        active
                                            ? "text-clay"
                                            : "text-ink-soft hover:text-ink"
                                    }`}
                                >
                                    {item.name}
                                    {active && (
                                        <motion.span
                                            layoutId="nav-active"
                                            className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-clay"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <button
                        className="flex h-11 w-11 items-center justify-center rounded-full text-ink md:hidden"
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? (
                            <X size={22} weight="bold" />
                        ) : (
                            <List size={22} weight="bold" />
                        )}
                    </button>
                </Container>

                {/* Mobile sheet */}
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
                                {navItems.map((item) => {
                                    const active = isActivePath(item.href);
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            onClick={() => setMenuOpen(false)}
                                            className={`rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                                                active
                                                    ? "bg-clay-tint text-clay-deep"
                                                    : "text-ink-soft hover:bg-surface"
                                            }`}
                                        >
                                            {item.name}
                                        </Link>
                                    );
                                })}
                                {(village?.phone_number || village?.email) && (
                                    <div className="mt-2 border-t border-border px-4 pt-4 text-sm text-muted">
                                        {village?.phone_number && (
                                            <a
                                                href={`tel:${village.phone_number}`}
                                                className="flex items-center gap-2 py-1"
                                            >
                                                <Phone size={16} />
                                                {village.phone_number}
                                            </a>
                                        )}
                                        {village?.email && (
                                            <a
                                                href={`mailto:${village.email}`}
                                                className="flex items-center gap-2 py-1"
                                            >
                                                <EnvelopeSimple size={16} />
                                                {village.email}
                                            </a>
                                        )}
                                    </div>
                                )}
                            </Container>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.header>

            <main id="main" className="flex-1">
                {children}
            </main>

            {/* Footer */}
            <footer className="mt-auto bg-ink text-sand">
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
                                            {villageName.charAt(0)}
                                        </span>
                                    )}
                                </span>
                                <span className="font-display text-2xl font-semibold tracking-tight">
                                    {villageName}
                                </span>
                            </div>
                            <p className="mt-5 max-w-[44ch] text-sm leading-relaxed text-sand/70">
                                {village?.description ||
                                    "A traditional Sasak village in the foothills of Rinjani, keeping its crafts, places, and stories alive online."}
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
                                Explore
                            </h2>
                            <ul className="mt-5 space-y-3">
                                {navItems.map((item) => (
                                    <li key={item.name}>
                                        <Link
                                            href={item.href}
                                            className="text-sm text-sand/80 transition-colors hover:text-clay"
                                        >
                                            {item.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <div className="md:col-span-2">
                            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-sand/50">
                                Region
                            </h2>
                            <p className="mt-5 text-sm leading-relaxed text-sand/70">
                                Kecamatan Bayan
                                <br />
                                North Lombok, NTB
                                <br />
                                Indonesia
                            </p>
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
                            © {year} {villageName}. Part of the Kecamatan Bayan
                            Smart Village network.
                        </p>
                        <p>Built to keep Sasak heritage close at hand.</p>
                    </div>
                </Container>
            </footer>
        </div>
    );
}
