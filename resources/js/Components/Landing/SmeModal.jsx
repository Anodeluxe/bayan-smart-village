// resources/js/Components/Landing/SmeModal.jsx
// Shared popup — used on the UMKM index page (quick preview) and the home
// page UMKM carousel. Shows the SME hero image + product carousel.
import { useRef } from "react";
import { Link } from "@inertiajs/react";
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

export const getHours = (businessHours) => {
    if (!businessHours) return null;
    const h =
        typeof businessHours === "string"
            ? JSON.parse(businessHours)
            : businessHours;
    if (h?.open && h?.close) return `${h.open} - ${h.close}`;
    return null;
};

const SmeModal = ({ sme, onClose }) => {
    const reduce = useReducedMotion();
    const carouselRef = useRef(null);

    const offers = sme.offers || [];
    const heroImage = sme.logo_url || offers[0]?.primary_image_url || TOKO_IMG;
    const priceRange = getPriceRange(offers);
    const hours = getHours(sme.business_hours);
    const placeName = sme.place?.name || sme.community?.name;

    const scroll = (dir) => {
        carouselRef.current?.scrollBy({
            left: dir * (216 + 16),
            behavior: "smooth",
        });
    };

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
                className="relative z-10 w-full max-w-[880px] overflow-hidden rounded-[2rem] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.40)] md:rounded-[2.5rem]"
                initial={reduce ? false : { opacity: 0, scale: 0.96, y: 28 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={springHero}
            >
                {/* ── Hero image ── */}
                <div className="relative h-[240px] sm:h-[300px]">
                    <img
                        src={heroImage}
                        alt={sme.name}
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />

                    {/* Close */}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/55"
                    >
                        <X size={17} weight="bold" />
                    </button>

                    {/* Top-right meta */}
                    {(placeName || priceRange || hours) && (
                        <div className="absolute right-5 top-14 space-y-0.5 text-right sm:right-16 sm:top-5">
                            {placeName && (
                                <p className="text-[11px] font-semibold uppercase tracking-widest text-white/70">
                                    {placeName}
                                </p>
                            )}
                            {priceRange && (
                                <p className="font-sans text-sm font-semibold text-white">
                                    {priceRange}
                                </p>
                            )}
                            {hours && (
                                <p className="font-sans text-xs text-white/65">
                                    {hours}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Bottom-left: name + contact */}
                    <div className="absolute bottom-5 left-5 sm:bottom-6 sm:left-7">
                        <SwashHeading
                            as="h2"
                            className="text-[26px] leading-tight text-white sm:text-[36px]"
                        >
                            {sme.name}
                        </SwashHeading>
                        {(sme.contact_phone || sme.owner_name) && (
                            <p className="mt-1 font-sans text-sm text-white/80">
                                {[sme.contact_phone, sme.owner_name]
                                    .filter(Boolean)
                                    .join("  |  ")}
                            </p>
                        )}
                    </div>
                </div>

                {/* ── Product carousel ── */}
                {offers.length > 0 ? (
                    <div className="relative bg-white py-7">
                        <button
                            type="button"
                            aria-label="Sebelumnya"
                            onClick={() => scroll(-1)}
                            className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a1a1a] text-white shadow-lg transition-colors hover:bg-neutral-700"
                        >
                            <CaretLeft size={18} weight="bold" />
                        </button>

                        <div
                            ref={carouselRef}
                            className="no-scrollbar flex gap-4 overflow-x-auto px-[3.75rem]"
                        >
                            {offers.map((offer) => (
                                <Link
                                    key={offer.id}
                                    href={`/products/${offer.slug}`}
                                    onClick={onClose}
                                    className="block min-w-[200px] max-w-[200px] overflow-hidden rounded-xl bg-white shadow-[1px_1px_5px_rgba(0,0,0,0.18)] transition-shadow hover:shadow-[2px_4px_14px_rgba(0,0,0,0.22)]"
                                >
                                    <div className="aspect-[3/4] overflow-hidden bg-neutral-100">
                                        <img
                                            src={offer.primary_image_url || TOKO_IMG}
                                            alt={offer.name}
                                            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.05]"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <SwashHeading
                                            as="h3"
                                            className="text-[19px] leading-tight"
                                        >
                                            {offer.name}
                                        </SwashHeading>
                                        {(offer.short_description ||
                                            offer.description) && (
                                            <p className="mt-1.5 line-clamp-3 font-publica text-[11.5px] leading-relaxed text-neutral-600">
                                                {(
                                                    offer.short_description ||
                                                    offer.description
                                                ).replace(/<[^>]*>/g, "")}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <button
                            type="button"
                            aria-label="Berikutnya"
                            onClick={() => scroll(1)}
                            className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a1a1a] text-white shadow-lg transition-colors hover:bg-neutral-700"
                        >
                            <CaretRight size={18} weight="bold" />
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
