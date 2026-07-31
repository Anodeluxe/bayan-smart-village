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

export const NAV = [
    { name: "Beranda", href: "/" },
    { name: "Peta", href: "/#wilayah" },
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
