// resources/js/Components/Landing/constants.js
// Shared nav model + social-icon lookup for the Figma-driven landing pages
// (Home, SMEs/Index, and any future page built from the same Figma file).
import {
    InstagramLogo,
    FacebookLogo,
    YoutubeLogo,
    TiktokLogo,
    WhatsappLogo,
    LinkedinLogo,
    XLogo,
    Globe,
} from "@phosphor-icons/react";

// The Lembaran Bayan mark is shared by every village — it identifies the KKN
// project, not the place. It is a 160px PNG pulled out of
// LogoLembaranBayan.svg, which wraps a 3904x3905 raster and weighs 13.1 MB;
// the header would otherwise load that on every page.
export const BRAND_MARKS = {
    project: "/logo-lembaran-mark.png",
};

// The crest, by contrast, belongs to one village only.
const VILLAGE_MARKS = {
    bayan: "/LogoBayan.png",
    senaru: "/logo-Desa-Wisata-Senaru.png",
};

// Returns null rather than falling back to another village's crest — showing
// Bayan's seal on a different village's site would be plainly wrong. The
// header simply renders the project mark alone until a crest is supplied.
export const villageMark = (slug) => VILLAGE_MARKS[slug] ?? null;

export const NAV = [
    { name: "Beranda", href: "/" },
    { name: "Peta", href: "/peta" },
    { name: "Pariwisata", href: "/places" },
    { name: "UMKM", href: "/smes" },
    { name: "Galeri", href: "/gallery" },
];

// The Peta page only exists for villages with a WebGIS survey. The menu stays
// defined once here; the server sends only the boolean (see the `mapAssets`
// shared prop in HandleInertiaRequests).
export const navFor = (hasWebgis) =>
    hasWebgis ? NAV : NAV.filter((item) => item.name !== "Peta");

const SOCIAL_ICONS = [
    [/instagram/i, InstagramLogo],
    [/facebook|fb\.com/i, FacebookLogo],
    [/youtu/i, YoutubeLogo],
    [/tiktok/i, TiktokLogo],
    [/whatsapp|wa\.me/i, WhatsappLogo],
    [/linkedin/i, LinkedinLogo],
    [/twitter|x\.com/i, XLogo],
];

export const socialIconFor = (link) => {
    const hay = `${link.icon || ""} ${link.url || ""} ${link.label || ""}`;
    const match = SOCIAL_ICONS.find(([re]) => re.test(hay));
    return match ? match[1] : Globe;
};
