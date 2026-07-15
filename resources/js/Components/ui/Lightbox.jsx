// resources/js/Components/ui/Lightbox.jsx
// Warm-chrome image lightbox shared by Home gallery + Product detail.
// Keyboard: Esc closes, ArrowLeft/Right navigate. Wrap in <AnimatePresence>.
import { useEffect } from "react";
import { motion } from "framer-motion";
import { X, CaretLeft, CaretRight, MapPin } from "@phosphor-icons/react";
import { spring } from "./motion";

const formatDate = (value) => {
    if (!value) return null;
    try {
        return new Date(value).toLocaleDateString("id-ID", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    } catch {
        return null;
    }
};

const Lightbox = ({ images = [], index = 0, onClose, onNavigate }) => {
    const total = images.length;
    const image = images[index] || {};
    const multiple = total > 1;

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onClose?.();
            if (e.key === "ArrowLeft") onNavigate?.("prev");
            if (e.key === "ArrowRight") onNavigate?.("next");
        };
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [onClose, onNavigate]);

    const date = formatDate(image.created_at);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8"
            style={{ backgroundColor: "oklch(0.18 0.012 60 / 0.92)" }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={image.caption || "Image viewer"}
        >
            <button
                onClick={onClose}
                aria-label="Close"
                className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-sand/90 text-ink transition-colors hover:bg-surface"
            >
                <X size={20} weight="bold" />
            </button>

            {multiple && (
                <>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onNavigate?.("prev");
                        }}
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-sand/90 text-ink transition-colors hover:bg-surface md:left-6"
                    >
                        <CaretLeft size={20} weight="bold" />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onNavigate?.("next");
                        }}
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-sand/90 text-ink transition-colors hover:bg-surface md:right-6"
                    >
                        <CaretRight size={20} weight="bold" />
                    </button>
                </>
            )}

            <motion.figure
                key={index}
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={spring}
                className="relative max-h-full max-w-5xl"
                onClick={(e) => e.stopPropagation()}
            >
                <img
                    src={image.image_url}
                    alt={image.caption || "Gallery image"}
                    className="mx-auto max-h-[78vh] w-auto rounded-xl object-contain shadow-warm-lg"
                />
                {(image.caption || image.place || date) && (
                    <figcaption className="absolute inset-x-0 bottom-0 rounded-b-xl bg-gradient-to-t from-ink/85 to-transparent p-5 pt-12 text-surface">
                        <div className="flex items-end justify-between gap-4">
                            <div className="min-w-0">
                                {image.place?.name && (
                                    <span className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-sand/90">
                                        <MapPin size={13} weight="fill" />
                                        {image.place.name}
                                    </span>
                                )}
                                {image.caption && (
                                    <p className="font-display text-lg leading-snug">
                                        {image.caption}
                                    </p>
                                )}
                                {date && (
                                    <p className="mt-1 text-xs text-sand/70">
                                        {date}
                                    </p>
                                )}
                            </div>
                            {multiple && (
                                <span className="shrink-0 text-xs font-medium text-sand/70">
                                    {index + 1} / {total}
                                </span>
                            )}
                        </div>
                    </figcaption>
                )}
            </motion.figure>
        </motion.div>
    );
};

export default Lightbox;
