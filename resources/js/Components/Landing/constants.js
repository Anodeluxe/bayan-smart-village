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

// Village crest, then the Lembaran Bayan mark. The mark is a 160px PNG pulled
// out of LogoLembaranBayan.svg — that file wraps a 3904x3905 raster and weighs
// 13.1 MB, which the header would otherwise load on every page.
export const BRAND_MARKS = {
    village: "/LogoBayan.png",
    project: "/logo-lembaran-mark.png",
};

export const NAV = [
    { name: "Beranda", href: "/" },
    { name: "Peta", href: "/peta" },
    { name: "Pariwisata", href: "/places" },
    { name: "UMKM", href: "/smes" },
    { name: "Galeri", href: "/gallery" },
];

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
