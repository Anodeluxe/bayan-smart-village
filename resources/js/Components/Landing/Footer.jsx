// resources/js/Components/Landing/Footer.jsx
// Shared footer for the Figma-driven pages (Home, SMEs/Index, ...). Same
// column layout as the Figma file's footer; populated with this site's real
// contact/nav/social data rather than the Figma's unrelated project copy.
import { Phone, EnvelopeSimple, MapPin, ArrowUpRight } from "@phosphor-icons/react";
import Container from "@/Components/ui/Container";
import { NAV, socialIconFor } from "./constants";

const Footer = ({ village, socialLinks }) => {
    const name = village?.name || "Desa";
    const year = new Date().getFullYear();

    return (
        <footer id="footer" className="text-[#fff9f4]" style={{ backgroundColor: "#363231" }}>
            <Container className="py-16 md:py-20">
                <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
                    <div className="md:col-span-5">
                        <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-clay text-white">
                                {village?.image_url ? (
                                    <img src={village.image_url} alt="" className="h-full w-full object-cover" />
                                ) : (
                                    <span className="font-beautique font-black text-lg">{name.charAt(0)}</span>
                                )}
                            </span>
                            <span className="font-beautique text-2xl font-black tracking-tight">{name}</span>
                        </div>
                        <p className="mt-5 max-w-[44ch] font-publica text-sm leading-relaxed text-[#fff9f4]/70">
                            {village?.description ||
                                "Sebuah desa Sasak tradisional di kaki Rinjani, menjaga kriya, tempat, dan cerita tetap hidup secara daring."}
                        </p>
                        <div className="mt-6 space-y-2 text-sm text-[#fff9f4]/80">
                            {village?.phone_number && (
                                <a href={`tel:${village.phone_number}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                                    <Phone size={16} weight="fill" className="text-[#F9CE6C]" />
                                    {village.phone_number}
                                </a>
                            )}
                            {village?.email && (
                                <a href={`mailto:${village.email}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                                    <EnvelopeSimple size={16} weight="fill" className="text-[#F9CE6C]" />
                                    {village.email}
                                </a>
                            )}
                            {village?.address && (
                                <p className="flex items-start gap-2.5 text-[#fff9f4]/70">
                                    <MapPin size={16} weight="fill" className="mt-0.5 shrink-0 text-[#F9CE6C]" />
                                    {village.address}
                                </p>
                            )}
                        </div>
                    </div>

                    <nav className="md:col-span-3 md:col-start-8">
                        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#fff9f4]/50">
                            Jelajahi
                        </h2>
                        <ul className="mt-5 space-y-3">
                            {NAV.map((item) => (
                                <li key={item.name}>
                                    <a href={item.href} className="text-sm text-[#fff9f4]/80 transition-colors hover:text-[#F9CE6C]">
                                        {item.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="md:col-span-3">
                        {socialLinks?.length > 0 ? (
                            <>
                                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#fff9f4]/50">
                                    Media Sosial
                                </h2>
                                <ul className="mt-5 space-y-3">
                                    {socialLinks.map((link) => {
                                        const Icon = socialIconFor(link);
                                        return (
                                            <li key={link.id}>
                                                <a
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-2.5 text-sm text-[#fff9f4]/80 transition-colors hover:text-[#F9CE6C]"
                                                >
                                                    <Icon size={16} weight="fill" className="text-[#F9CE6C]" />
                                                    {link.label}
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>
                        ) : (
                            <>
                                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#fff9f4]/50">
                                    Wilayah
                                </h2>
                                <p className="mt-5 text-sm leading-relaxed text-[#fff9f4]/70">
                                    Kecamatan Bayan
                                    <br />
                                    Lombok Utara, NTB
                                    <br />
                                    Indonesia
                                </p>
                            </>
                        )}
                        <a
                            href="https://kecamatanbayan.id"
                            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#F9CE6C] transition-colors hover:text-white"
                        >
                            kecamatanbayan.id
                            <ArrowUpRight size={14} weight="bold" />
                        </a>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-2 border-t border-[#fff9f4]/15 pt-6 text-xs text-[#fff9f4]/55 sm:flex-row sm:items-center sm:justify-between">
                    <p>© {year} {name}. Bagian dari jaringan Smart Village Kecamatan Bayan.</p>
                    <p>Menjaga warisan Sasak tetap dekat, tetap hidup.</p>
                </div>
            </Container>
        </footer>
    );
};

export default Footer;
