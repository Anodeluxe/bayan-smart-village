// resources/js/Components/Landing/SponsorSection.jsx
// Sponsor showcase band for KKN-PPM UGM Periode II 2026 — Lembaran Bayan.
// Logos are extracted as transparent PNGs from public/SPONSOR UNTUK WEBSITE.png
// (original kept untouched) and rendered on a light surface so dark navy and
// charcoal wordmarks remain legible at full brand fidelity.
import Container from "@/Components/ui/Container";
import Reveal from "@/Components/ui/Reveal";
import SwashHeading from "@/Components/Landing/SwashHeading";

const PRIMARY_SPONSORS = [
    {
        name: "Pelabuhan Tiga Bersaudara",
        src: "/images/sponsors/pelabuhan-tiga-bersaudara.png",
        width: 934,
        height: 240,
        href: null,
    },
];

const SUPPORTING_SPONSORS = [
    {
        name: "Rentokil Initial",
        src: "/images/sponsors/rentokil-initial.png",
        width: 357,
        height: 160,
        href: null,
    },
    {
        name: "Krakatau Steel Construction Industries",
        src: "/images/sponsors/krakatau-steel.png",
        width: 676,
        height: 160,
        href: null,
    },
];

const SponsorLogo = ({ sponsor, className }) => {
    const img = (
        <img
            src={sponsor.src}
            alt={sponsor.name}
            width={sponsor.width}
            height={sponsor.height}
            loading="lazy"
            decoding="async"
            className={`w-auto max-w-full object-contain ${className}`}
        />
    );

    if (!sponsor.href) return img;

    return (
        <a
            href={sponsor.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={sponsor.name}
            className="inline-flex items-center transition-opacity hover:opacity-80"
        >
            {img}
        </a>
    );
};

const SponsorSection = ({ className = "" }) => (
    <section
        aria-labelledby="sponsors-heading"
        className={`border-t border-black/[0.08] bg-white text-black ${className}`}
    >
        <Container className="py-14 md:py-16">
            <Reveal className="flex flex-col items-center text-center">
                <SwashHeading
                    as="h2"
                    id="sponsors-heading"
                    className="text-[28px] leading-tight tracking-tight sm:text-[36px]"
                >
                    Didukung Oleh
                </SwashHeading>
                <p className="mt-2 font-publica text-sm text-neutral-500">
                    Program KKN-PPM UGM Periode II 2026 — Lembaran Bayan
                </p>

                {/* Primary tier */}
                <div className="mt-9 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
                    {PRIMARY_SPONSORS.map((sponsor) => (
                        <SponsorLogo
                            key={sponsor.name}
                            sponsor={sponsor}
                            className="h-14 sm:h-[72px] md:h-[88px]"
                        />
                    ))}
                </div>

                {/* Supporting tier */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14 md:gap-x-16">
                    {SUPPORTING_SPONSORS.map((sponsor) => (
                        <SponsorLogo
                            key={sponsor.name}
                            sponsor={sponsor}
                            className="h-9 sm:h-11 md:h-[50px]"
                        />
                    ))}
                </div>
            </Reveal>
        </Container>
    </section>
);

export default SponsorSection;
