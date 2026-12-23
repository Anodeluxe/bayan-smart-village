// resources/js/Pages/VillageDirectory.jsx
// Landing page for the bare main domain (kecamatanbayan.id/) — a picker
// linking out to each village's own subdomain. Deliberately not built on
// MainLayout/Navbar: those assume "the current village" (relative nav links
// like /peta, /places that only resolve within one village's subdomain),
// which doesn't apply here — there is no single village to navigate within.
import { ArrowUpRight, MapPin } from "@phosphor-icons/react";
import Container from "@/Components/ui/Container";
import Reveal, { RevealItem } from "@/Components/ui/Reveal";
import SwashHeading from "@/Components/Landing/SwashHeading";
import GoldBlur from "@/Components/Landing/GoldBlur";
import SponsorSection from "@/Components/Landing/SponsorSection";
import Button from "@/Components/ui/Button";
import Seo from "@/Components/Seo";
import { BRAND_MARKS, villageMark } from "@/Components/Landing/constants";

const VillageCard = ({ village }) => {
    const crest = villageMark(village.slug);

    return (
        <RevealItem>
            <div className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-black/5 bg-white shadow-[2px_2px_24px_rgba(0,0,0,0.08)] transition-shadow hover:shadow-[4px_8px_32px_rgba(0,0,0,0.14)]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                    {village.image_url ? (
                        <img
                            src={village.image_url}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center">
                            <MapPin size={40} weight="fill" className="text-clay/40" />
                        </div>
                    )}
                </div>

                <div className="flex flex-1 flex-col p-7 md:p-8">
                    <div className="flex items-center gap-2.5">
                        {crest && (
                            <img src={crest} alt="" className="h-8 w-auto object-contain" />
                        )}
                        <SwashHeading as="h2" className="text-2xl tracking-tight md:text-3xl">
                            {village.name}
                        </SwashHeading>
                    </div>

                    {village.description && (
                        <p className="mt-4 line-clamp-3 flex-1 font-publica text-sm leading-relaxed text-neutral-600 md:text-base">
                            {village.description}
                        </p>
                    )}

                    <div className="mt-6">
                        <Button href={village.url} external variant="ink" icon={ArrowUpRight}>
                            {`Kunjungi ${village.name}`}
                        </Button>
                    </div>
                </div>
            </div>
        </RevealItem>
    );
};

const VillageDirectory = ({ villages = [], seo }) => {
    return (
        <div className="min-h-[100dvh] bg-white text-black">
            <Seo seo={seo} />

            <header className="border-b border-black/5">
                <Container className="flex h-20 items-center gap-3">
                    <img src={BRAND_MARKS.project} alt="" className="h-9 w-auto object-contain" />
                    <span className="font-sans text-lg tracking-tight">
                        <span className="font-normal">Kecamatan</span>{" "}
                        <span className="font-medium">Bayan</span>
                    </span>
                </Container>
            </header>

            <main>
                <section className="relative overflow-hidden py-20 md:py-28">
                    <GoldBlur className="-left-40 -top-40 h-[550px] w-[550px]" />
                    <GoldBlur className="-right-32 top-1/3 h-[450px] w-[450px]" />

                    <Container className="relative">
                        <SwashHeading className="text-[42px] leading-[1.02] tracking-tight sm:text-[64px] lg:text-[76px]">
                            Pilih Desa
                        </SwashHeading>
                        <p className="mt-6 max-w-[62ch] font-publica text-base leading-relaxed text-neutral-700 md:text-lg">
                            Kecamatan Bayan, Lombok Utara — jelajahi wisata, UMKM, dan
                            kehidupan sehari-hari tiap desa lewat situsnya masing-masing.
                        </p>

                        <Reveal
                            stagger
                            className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2"
                        >
                            {villages.map((village) => (
                                <VillageCard key={village.slug} village={village} />
                            ))}
                        </Reveal>
                    </Container>
                </section>
                <SponsorSection />
            </main>

            <footer className="border-t border-black/5 py-10">
                <Container>
                    <p className="font-publica text-sm text-neutral-500">
                        © {new Date().getFullYear()} Kecamatan Bayan. Bagian dari jaringan
                        Smart Village.
                    </p>
                </Container>
            </footer>
        </div>
    );
};

export default VillageDirectory;
