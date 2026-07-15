// resources/js/Components/PlaceExplorer.jsx
// Editorial map + selectable place list. Used by Home for tourism & maker places.
// Calm auto-advance that pauses on interaction and is disabled under reduced motion.
import { useEffect, useRef, useState } from "react";
import { Link } from "@inertiajs/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { MapPin, Phone, ArrowUpRight, ArrowRight } from "@phosphor-icons/react";
import { imageOr } from "@/lib/image";
import { spring } from "@/Components/ui/motion";

const ADVANCE_MS = 7000;

const PlaceExplorer = ({ places = [], mapSide = "left", accent = "clay" }) => {
    const reduce = useReducedMotion();
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const timer = useRef(null);

    const list = places.slice(0, 6);
    const place = list[active];

    useEffect(() => {
        if (reduce || paused || list.length <= 1) return undefined;
        timer.current = setInterval(
            () => setActive((i) => (i + 1) % list.length),
            ADVANCE_MS
        );
        return () => clearInterval(timer.current);
    }, [reduce, paused, list.length]);

    if (!place) return null;

    const accentText = accent === "indigo" ? "text-indigo" : "text-clay";
    const hasCoords = place.latitude && place.longitude;

    const mapPanel = (
        <div
            className="relative overflow-hidden rounded-2xl border border-border bg-sand-deep shadow-warm-sm"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={place.id}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="aspect-[4/3] w-full md:aspect-square lg:aspect-[4/3]"
                >
                    {hasCoords ? (
                        <iframe
                            title={`Map of ${place.name}`}
                            src={`https://maps.google.com/maps?q=${place.latitude},${place.longitude}&z=15&output=embed`}
                            className="h-full w-full"
                            style={{ border: 0 }}
                            loading="lazy"
                        />
                    ) : (
                        <img
                            src={imageOr(
                                place.image_url,
                                place.slug || place.id,
                                900,
                                700
                            )}
                            alt={place.name}
                            className="h-full w-full object-cover"
                        />
                    )}
                </motion.div>
            </AnimatePresence>

            {hasCoords && (
                <a
                    href={`https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-sand/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-warm-sm transition-colors hover:bg-surface"
                >
                    Open in Maps
                    <ArrowUpRight size={13} weight="bold" />
                </a>
            )}
        </div>
    );

    const detailPanel = (
        <div className="flex flex-col">
            <AnimatePresence mode="wait">
                <motion.div
                    key={place.id}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -8 }}
                    transition={spring}
                >
                    {place.category?.name && (
                        <span
                            className={`text-xs font-semibold uppercase tracking-[0.16em] ${accentText}`}
                        >
                            {place.category.name}
                        </span>
                    )}
                    <h3 className="mt-2 font-display text-2xl leading-tight tracking-tight text-ink md:text-3xl">
                        {place.name}
                    </h3>
                    <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted md:text-base">
                        {place.description ||
                            "A place that holds a piece of the village's daily life and heritage."}
                    </p>

                    <dl className="mt-5 space-y-2.5 text-sm text-ink-soft">
                        {place.address && (
                            <div className="flex items-start gap-2.5">
                                <MapPin
                                    size={16}
                                    weight="fill"
                                    className={`mt-0.5 shrink-0 ${accentText}`}
                                />
                                <span>{place.address}</span>
                            </div>
                        )}
                        {place.phone_number && (
                            <div className="flex items-center gap-2.5">
                                <Phone
                                    size={16}
                                    weight="fill"
                                    className={`shrink-0 ${accentText}`}
                                />
                                <a
                                    href={`tel:${place.phone_number}`}
                                    className="hover:text-ink"
                                >
                                    {place.phone_number}
                                </a>
                            </div>
                        )}
                    </dl>

                    {place.slug && (
                        <Link
                            href={`/places/${place.slug}`}
                            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-clay transition-transform hover:translate-x-0.5"
                        >
                            Visit this place
                            <ArrowRight size={15} weight="bold" />
                        </Link>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );

    const listPanel = (
        <ul className="flex max-h-[26rem] flex-col gap-2 overflow-y-auto pr-1 no-scrollbar">
            {list.map((p, i) => {
                const selected = i === active;
                return (
                    <li key={p.id}>
                        <button
                            type="button"
                            onClick={() => {
                                setActive(i);
                                setPaused(true);
                            }}
                            aria-pressed={selected}
                            className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                                selected
                                    ? "border-clay/30 bg-clay-tint"
                                    : "border-transparent bg-surface hover:border-border"
                            }`}
                        >
                            <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sand-deep">
                                <img
                                    src={imageOr(
                                        p.image_url,
                                        p.slug || p.id,
                                        120,
                                        120
                                    )}
                                    alt=""
                                    className="h-full w-full object-cover"
                                />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium text-ink">
                                    {p.name}
                                </span>
                                {p.category?.name && (
                                    <span className="block truncate text-xs text-muted">
                                        {p.category.name}
                                    </span>
                                )}
                            </span>
                            <span
                                className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                                    selected ? "bg-clay" : "bg-border-strong"
                                }`}
                            />
                        </button>
                    </li>
                );
            })}
        </ul>
    );

    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {mapSide === "left" ? (
                <>
                    <div className="lg:col-span-5">{mapPanel}</div>
                    <div className="lg:col-span-4">{detailPanel}</div>
                    <div className="lg:col-span-3">{listPanel}</div>
                </>
            ) : (
                <>
                    <div className="order-3 lg:order-1 lg:col-span-3">
                        {listPanel}
                    </div>
                    <div className="order-2 lg:col-span-4">{detailPanel}</div>
                    <div className="order-1 lg:order-3 lg:col-span-5">
                        {mapPanel}
                    </div>
                </>
            )}
        </div>
    );
};

export default PlaceExplorer;
