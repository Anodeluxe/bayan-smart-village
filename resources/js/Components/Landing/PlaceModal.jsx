// resources/js/Components/Landing/PlaceModal.jsx
// Detail popup for a SEE entry on the Pariwisata page. Built to mirror
// SmeModal: same hero framing, same enter/exit motion, so the two popups on the
// site feel like one component family.
//
// It exists because three SEE fields have nowhere to live on the card itself —
// ticket price, facilities, and the map coordinates.
import { motion, useReducedMotion } from "framer-motion";
import { X, MapPin, Ticket, Clock, Phone, ArrowSquareOut } from "@phosphor-icons/react";
import SwashHeading from "@/Components/Landing/SwashHeading";
import { springHero } from "@/Components/ui/motion";

export const mapsUrl = (place) =>
    place?.latitude && place?.longitude
        ? `https://www.google.com/maps?q=${place.latitude},${place.longitude}`
        : null;

const MetaRow = ({ icon: Icon, label, children }) => (
    <div className="flex items-start gap-3">
        <Icon size={18} className="mt-0.5 shrink-0 text-neutral-400" />
        <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                {label}
            </p>
            <div className="mt-0.5 font-sans text-sm text-neutral-800">{children}</div>
        </div>
    </div>
);

const PlaceModal = ({ place, onClose }) => {
    const reduce = useReducedMotion();

    const gmaps = mapsUrl(place);
    const facilities = place.facilities || [];
    const contactLine = [place.phone_number, place.contact_name]
        .filter(Boolean)
        .join("  |  ");

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
        >
            <div
                className="absolute inset-0 bg-black/65 backdrop-blur-sm"
                onClick={onClose}
            />

            <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={place.name}
                className="relative z-10 max-h-[92dvh] w-full max-w-[900px] overflow-y-auto overflow-x-hidden rounded-[1.75rem] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.40)] md:rounded-[2.25rem]"
                initial={reduce ? false : { opacity: 0, scale: 0.96, y: 28 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={springHero}
            >
                {/* ── Hero ── */}
                <div className="relative h-[260px] sm:h-[340px]">
                    {place.image_url ? (
                        <img
                            src={place.image_url}
                            alt={place.name}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="h-full w-full bg-neutral-200" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
                    >
                        <X size={17} weight="bold" />
                    </button>

                    {place.category?.name && (
                        <span className="absolute left-5 top-5 rounded-full bg-black/70 px-3.5 py-1.5 font-sans text-xs font-medium text-white backdrop-blur-sm">
                            {place.category.name}
                        </span>
                    )}

                    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:p-8">
                        <div className="min-w-0">
                            <SwashHeading
                                as="h2"
                                className="text-[30px] leading-[1.05] text-white sm:text-[42px]"
                            >
                                {place.name}
                            </SwashHeading>
                            {contactLine && (
                                <p className="mt-1.5 font-sans text-sm text-white/85">
                                    {contactLine}
                                </p>
                            )}
                        </div>

                        {(place.address || place.opening_hours) && (
                            <div className="shrink-0 font-sans text-white sm:text-right">
                                {place.address && (
                                    <p className="text-sm leading-snug sm:text-base">
                                        {place.address}
                                    </p>
                                )}
                                {place.opening_hours && (
                                    <p className="text-sm font-semibold leading-snug sm:text-base">
                                        {place.opening_hours}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Body ── */}
                <div className="space-y-7 px-6 py-7 sm:px-8">
                    {place.description && (
                        <p className="font-publica text-[15px] leading-relaxed text-neutral-700">
                            {place.description}
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-5 border-t border-black/5 pt-6 sm:grid-cols-2">
                        {place.ticket_price && (
                            <MetaRow icon={Ticket} label="Harga Tiket">
                                {place.ticket_price}
                            </MetaRow>
                        )}
                        {place.opening_hours && (
                            <MetaRow icon={Clock} label="Jam Buka">
                                {place.opening_hours}
                            </MetaRow>
                        )}
                        {place.phone_number && (
                            <MetaRow icon={Phone} label="Kontak Pengelola">
                                <a
                                    href={`https://wa.me/${place.phone_number.replace(/\D/g, "")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline-offset-2 hover:underline"
                                >
                                    {place.phone_number}
                                </a>
                            </MetaRow>
                        )}
                        {place.address && (
                            <MetaRow icon={MapPin} label="Lokasi">
                                {place.address}
                            </MetaRow>
                        )}
                    </div>

                    {facilities.length > 0 && (
                        <div className="border-t border-black/5 pt-6">
                            <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                                Fasilitas
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {facilities.map((facility) => (
                                    <span
                                        key={facility}
                                        className="rounded-full bg-neutral-100 px-3.5 py-1.5 font-sans text-[13px] text-neutral-700"
                                    >
                                        {facility}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {gmaps && (
                        <div className="border-t border-black/5 pt-6">
                            <a
                                href={gmaps}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-3 font-sans text-sm font-medium text-white transition-colors hover:bg-neutral-700"
                            >
                                <MapPin size={17} weight="fill" />
                                Buka di Google Maps
                                <ArrowSquareOut size={15} />
                            </a>
                            <p className="mt-2 font-publica text-xs text-neutral-400">
                                {`${place.latitude}, ${place.longitude}`}
                            </p>
                        </div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default PlaceModal;
