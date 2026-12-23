// resources/js/Components/Landing/SmeModal.jsx
// Shared popup — used on the UMKM index page (quick preview) and the home
// page UMKM carousel. Layout follows the Figma popup: a tall hero photo with
// the business name + "phone | owner" bottom-left and location / price range /
// opening hours bottom-right, over a product carousel with large chevrons.
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import SwashHeading from "@/Components/Landing/SwashHeading";
import { springHero } from "@/Components/ui/motion";
import TOKO_IMG from "@/assets/landing/toko.jpg";

const formatRp = (n) => new Intl.NumberFormat("id-ID").format(Math.round(n));

export const getPriceRange = (offers) => {
    if (!offers?.length) return null;
    const prices = offers.flatMap((o) =>
        [
            o.price_range_min && parseFloat(o.price_range_min),
            o.price_range_max && parseFloat(o.price_range_max),
            o.price && parseFloat(o.price),
        ].filter(Boolean)
    );
    if (!prices.length) return null;
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    if (min === max) return `Rp. ${formatRp(min)}`;
    return `Rp. ${formatRp(min)} – Rp. ${formatRp(max)}`;
};

// `business_hours` is a JSON column, so it arrives as either a parsed object or
// a raw string. Shapes handled: { text } for businesses with no fixed hours
// ("Online"), a flat { open, close } with an optional { note }, or a per-day
// map — take the first day that has both. Indonesian writes times with dots.
export const getHours = (businessHours) => {
    if (!businessHours) return null;

    let h = businessHours;
    if (typeof h === "string") {
        try {
            h = JSON.parse(h);
        } catch {
            return null;
        }
    }
    if (!h || typeof h !== "object") return null;

    if (h.text) return h.text;

    const pair =
        h.open && h.close
            ? h
            : Object.values(h).find((v) => v && v.open && v.close);

    if (!pair) return null;

    const range = `${pair.open} - ${pair.close}`.replace(/:/g, ".");
    return pair.note ? `${range} (${pair.note})` : range;
};

const SmeModal = ({ sme, onClose }) => {
    const reduce = useReducedMotion();
    const carouselRef = useRef(null);

    const offers = sme.offers || [];
    const heroImage = sme.logo_url || offers[0]?.primary_image_url || TOKO_IMG;
    const priceRange = getPriceRange(offers);
    const hours = getHours(sme.business_hours);
    const placeName =
        sme.location_label || sme.place?.name || sme.community?.name;
    const contactLine = [sme.contact_phone, sme.owner_name]
        .filter(Boolean)
        .join("  |  ");

    const scroll = (dir) =>
        carouselRef.current?.scrollBy({ left: dir * 216, behavior: "smooth" });

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/65 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Card */}
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={sme.name}
                className="relative z-10 max-h-[92dvh] w-full max-w-[960px] overflow-y-auto overflow-x-hidden rounded-[1.75rem] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.40)] md:rounded-[2.25rem]"
                initial={reduce ? false : { opacity: 0, scale: 0.96, y: 28 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={springHero}
            >
                {/* ── Hero ── */}
                <div className="relative h-[300px] sm:h-[380px]">
                    <img
                        src={heroImage}
                        alt={sme.name}
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
                    >
                        <X size={17} weight="bold" />
                    </button>

                    {/* Name + contact (left) and place / price / hours (right),
                        sharing one bottom baseline as in the Figma popup. */}
                    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:p-8">
                        <div className="min-w-0">
                            <SwashHeading
                                as="h2"
                                className="text-[32px] leading-[1.05] text-white sm:text-[46px]"
                            >
                                {sme.name}
                            </SwashHeading>
                            {contactLine && (
                                <p className="mt-1.5 font-sans text-sm text-white/85 sm:text-base">
                                    {contactLine}
                                </p>
                            )}
                        </div>

                        {(placeName || priceRange || hours) && (
                            <div className="shrink-0 font-sans text-white sm:text-right">
                                {placeName && (
                                    <p className="text-sm leading-snug sm:text-lg">
                                        {placeName}
                                    </p>
                                )}
                                {priceRange && (
                                    <p className="text-sm leading-snug sm:text-lg">
                                        {priceRange}
                                    </p>
                                )}
                                {hours && (
                                    <p className="text-sm leading-snug sm:text-lg">
                                        {hours}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Description ── */}
                {sme.description && (
                    <div className="bg-white px-6 pt-7 sm:px-8">
                        <p className="font-publica text-sm leading-relaxed text-neutral-700 sm:text-base">
                            {sme.description.replace(/<[^>]*>/g, "")}
                        </p>
                    </div>
                )}

                {/* ── Product carousel ── */}
                {offers.length > 0 ? (
                    <div className="relative bg-white py-7">
                        <div
                            ref={carouselRef}
                            className="no-scrollbar flex items-start gap-4 overflow-x-auto scroll-smooth px-16 py-3"
                        >
                            {offers.map((offer) => (
                                <div
                                    key={offer.id}
                                    className="block min-w-[240px] max-w-[240px] overflow-hidden rounded-xl bg-white shadow-[1px_1px_5px_rgba(0,0,0,0.18)] transition-shadow hover:shadow-[2px_4px_14px_rgba(0,0,0,0.22)]"
                                >
                                    <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                                        <img
                                            src={offer.primary_image_url || TOKO_IMG}
                                            alt={offer.name || `Produk ${sme.name}`}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.05]"
                                        />
                                    </div>
                                    {/* A product may be a photo and nothing else —
                                        skip the whole text block then, so the card
                                        does not end in an empty padded strip. */}
                                    {(offer.name ||
                                        offer.short_description ||
                                        offer.description) && (
                                        <div className="p-4">
                                            <SwashHeading
                                                as="h3"
                                                className="line-clamp-1 text-[19px] leading-tight"
                                            >
                                                {offer.name}
                                            </SwashHeading>
                                            {(offer.short_description ||
                                                offer.description) && (
                                                <p className="mt-1.5 font-publica text-[11.5px] leading-relaxed text-neutral-600">
                                                    {(
                                                        offer.short_description ||
                                                        offer.description
                                                    ).replace(/<[^>]*>/g, "")}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Large chevrons floating over the strip, per the Figma */}
                        <button
                            type="button"
                            aria-label="Sebelumnya"
                            onClick={() => scroll(-1)}
                            className="absolute left-1 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center text-white transition-transform hover:scale-110 [filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.6))]"
                        >
                            <CaretLeft size={46} weight="light" />
                        </button>
                        <button
                            type="button"
                            aria-label="Berikutnya"
                            onClick={() => scroll(1)}
                            className="absolute right-1 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center text-white transition-transform hover:scale-110 [filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.6))]"
                        >
                            <CaretRight size={46} weight="light" />
                        </button>
                    </div>
                ) : (
                    <div className="bg-white px-6 py-8 text-center">
                        <p className="font-publica text-sm text-neutral-400">
                            Belum ada produk terdaftar.
                        </p>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

export default SmeModal;
