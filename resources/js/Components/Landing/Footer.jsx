// resources/js/Components/Landing/Footer.jsx
// Shared footer for the Figma-driven pages (Home, SMEs, Places, Gallery).
// Carries the KKN-PPM UGM project identity rather than the village's own
// contact details — the village is the subject of the site, the KKN team is
// its author.
import {
    TiktokLogo,
    InstagramLogo,
    LinkedinLogo,
    EnvelopeSimple,
} from "@phosphor-icons/react";
import { usePage } from "@inertiajs/react";
import Container from "@/Components/ui/Container";
import { navFor } from "./constants";
import SponsorSection from "./SponsorSection";

// Optimised copy of "logo teks lembaran bayan.svg": the original wraps a
// 3904x3905 PNG and weighs 13.5 MB, which the footer would pull on every page.
const LOGO = "/logo-lembaran-bayan.svg";

// TODO: isi URL asli begitu akun media sosialnya siap.
const SOCIALS = [
    { name: "TikTok", icon: TiktokLogo, href: "#" },
    { name: "Instagram", icon: InstagramLogo, href: "#" },
    { name: "LinkedIn", icon: LinkedinLogo, href: "#" },
    { name: "Email", icon: EnvelopeSimple, href: "#" },
];

const ColumnHeading = ({ children }) => (
    <h2 className="font-sans text-lg font-bold uppercase tracking-wide text-white">
        {children}
    </h2>
);

// `socialLinks` is accepted but unused for now — the icon row is fixed to the
// four channels in the design. Kept in the signature so the four callers do
// not need touching when real links arrive.
const Footer = ({ village, showSponsors = true }) => {
    const name = village?.name || "Desa";
    const nav = navFor(usePage().props.mapAssets?.hasWebgis);

    return (
        <footer id="footer">
            {showSponsors && <SponsorSection />}
            <div className="text-[#fff9f4]" style={{ backgroundColor: "#363231" }}>
                <Container className="py-14 md:py-16">
                    <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
                        {/* ── Identity ── */}
                        <div className="md:col-span-5">
                            <img
                                src={LOGO}
                                alt="Lembaran Bayan 2026 — KKN PPM UGM Periode II"
                                className="h-[76px] w-auto"
                            />
                            <p className="mt-6 max-w-[52ch] font-sans text-[15px] leading-relaxed text-[#fff9f4]/80">
                                {`Merupakan salah satu program kerja Tim KKN-PPM UGM Periode II 2026 yang bertujuan menghadirkan media digital untuk mengangkat potensi, budaya, dan aktivitas masyarakat ${name}.`}
                            </p>
                        </div>

                        {/* ── Jelajahi ── */}
                        <nav className="md:col-span-3 md:col-start-7">
                            <ColumnHeading>Jelajahi</ColumnHeading>
                            <ul className="mt-5 space-y-3">
                                {nav.map((item) => (
                                    <li key={item.name}>
                                        <a
                                            href={item.href}
                                            className="font-sans text-[15px] text-[#fff9f4]/80 transition-colors hover:text-white"
                                        >
                                            {item.name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        {/* ── Media sosial ── */}
                        <div className="md:col-span-3">
                            <ColumnHeading>Media Sosial</ColumnHeading>
                            <ul className="mt-5 flex items-center gap-4">
                                {SOCIALS.map(({ name: label, icon: Icon, href }) => (
                                    <li key={label}>
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label={label}
                                            className="flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
                                        >
                                            <Icon size={26} weight="fill" />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <p className="mt-12 text-center font-sans text-[15px] text-[#fff9f4]/75">
                        KKN PPM UGM Lembaran Bayan 2026
                    </p>
                </Container>
            </div>
        </footer>
    );
};

export default Footer;
