// resources/js/Pages/Village/Products/Show.jsx
// Sasak Heritage Editorial product detail. See ./DESIGN.md.
import { useState } from "react";
import { Link } from "@inertiajs/react";
import { AnimatePresence } from "framer-motion";
import {
    Storefront,
    Tag,
    ArrowUpRight,
    ArrowRight,
    MagnifyingGlassPlus,
    CaretLeft,
    CaretRight,
} from "@phosphor-icons/react";
import MainLayout from "@/Layouts/MainLayout";
import Container from "@/Components/ui/Container";
import Eyebrow from "@/Components/ui/Eyebrow";
import Reveal from "@/Components/ui/Reveal";
import Lightbox from "@/Components/ui/Lightbox";
import { AvailabilityBadge } from "@/Components/ui/Badge";
import { ProductCard } from "@/Components/Cards/Index";
import { imageOr } from "@/lib/image";

const formatRp = (n) => new Intl.NumberFormat("id-ID").format(n);

const PLATFORM_LABEL = {
    tokopedia: "Tokopedia",
    shopee: "Shopee",
    tiktok_shop: "TikTok Shop",
    tiktok: "TikTok Shop",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    website: "Website",
    email: "Email",
};

const SpecRow = ({ label, values }) => {
    if (!values || values.length === 0) return null;
    return (
        <div className="border-t border-border py-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {label}
            </dt>
            <dd className="mt-2 flex flex-wrap gap-2">
                {values.map((v, i) => (
                    <span
                        key={i}
                        className="rounded-full bg-sand px-3 py-1 text-sm text-ink-soft"
                    >
                        {v}
                    </span>
                ))}
            </dd>
        </div>
    );
};

const ProductShowPage = ({ village, product, relatedProducts = [], productLabel }) => {
    // Unlike the cards elsewhere — which simply omit the title for a nameless,
    // photo-only product — this page always needs a real heading: exactly one
    // <h1>, a non-empty tab title, and a breadcrumb that doesn't look broken.
    // The server sends the same label it used for <title>, OpenGraph and
    // schema.org, so they can't drift apart.
    const label =
        product.name ||
        productLabel ||
        `Produk ${product.sme?.name || village?.name || ""}`.trim();
    const allImages = [
        ...(product.primary_image_url
            ? [{ image_url: product.primary_image_url, caption: label }]
            : []),
        ...(product.additional_images || []).map((img) => ({
            image_url: img.image_url,
            caption: img.alt_text || label,
        })),
    ];
    const images = allImages.length
        ? allImages
        : [
              {
                  image_url: imageOr(
                      null,
                      product.slug || product.id,
                      1000,
                      1000
                  ),
                  caption: label,
              },
          ];

    const [current, setCurrent] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const multiple = images.length > 1;

    const navigate = (dir) =>
        setCurrent((i) =>
            dir === "next"
                ? (i + 1) % images.length
                : (i - 1 + images.length) % images.length
        );

    const displayPrice = () => {
        if (product.price) return `Rp${formatRp(product.price)}`;
        if (product.price_range_min && product.price_range_max)
            return `Rp${formatRp(product.price_range_min)} – Rp${formatRp(
                product.price_range_max
            )}`;
        if (product.price_range_min)
            return `From Rp${formatRp(product.price_range_min)}`;
        return "Price on request";
    };

    const platformLabel = (link) =>
        link.platform_display_name ||
        PLATFORM_LABEL[link.platform?.toLowerCase()] ||
        link.platform;

    const handleLinkClick = async (link) => {
        if (!link.product_url) return;
        try {
            const res = await fetch(
                `/products/${product.id}/links/${link.id}/click`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRF-TOKEN":
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute("content") || "",
                    },
                }
            );
            if (res.ok) {
                const data = await res.json();
                window.open(data.redirect_url || link.product_url, "_blank");
            } else {
                window.open(link.product_url, "_blank");
            }
        } catch {
            window.open(link.product_url, "_blank");
        }
    };

    const links = product.ecommerce_links || [];

    return (
        <MainLayout title={label}>
            {/* Breadcrumb band */}
            <div className="border-b border-border bg-sand-deep pt-[72px]">
                <Container className="py-5">
                    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted">
                        <Link href="/" className="hover:text-clay">
                            {village?.name || "Bayan"}
                        </Link>
                        <span aria-hidden="true">/</span>
                        <Link href="/products" className="hover:text-clay">
                            Market
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="text-ink">{label}</span>
                    </nav>
                </Container>
            </div>

            <section className="py-12 md:py-16">
                <Container>
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
                        {/* Gallery */}
                        <Reveal>
                            <div className="lg:sticky lg:top-24">
                                <div className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-sand-deep">
                                    <img
                                        src={images[current].image_url}
                                        alt={images[current].caption}
                                        className="h-full w-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setLightboxOpen(true)}
                                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-sand/90 text-ink opacity-0 transition-opacity hover:bg-surface group-hover:opacity-100"
                                        aria-label="Enlarge image"
                                    >
                                        <MagnifyingGlassPlus size={18} />
                                    </button>

                                    {multiple && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => navigate("prev")}
                                                aria-label="Previous image"
                                                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-sand/90 text-ink opacity-0 transition-opacity hover:bg-surface group-hover:opacity-100"
                                            >
                                                <CaretLeft size={18} weight="bold" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => navigate("next")}
                                                aria-label="Next image"
                                                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-sand/90 text-ink opacity-0 transition-opacity hover:bg-surface group-hover:opacity-100"
                                            >
                                                <CaretRight size={18} weight="bold" />
                                            </button>
                                            <span className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-medium text-surface">
                                                {current + 1} / {images.length}
                                            </span>
                                        </>
                                    )}
                                </div>

                                {multiple && (
                                    <div className="mt-3 grid grid-cols-5 gap-2">
                                        {images.slice(0, 5).map((img, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setCurrent(i)}
                                                aria-label={`View image ${i + 1}`}
                                                className={`aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                                                    current === i
                                                        ? "border-clay"
                                                        : "border-transparent hover:border-border-strong"
                                                }`}
                                            >
                                                <img
                                                    src={img.image_url}
                                                    alt=""
                                                    className="h-full w-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Reveal>

                        {/* Details */}
                        <Reveal delay={0.05} className="flex flex-col">
                            <div className="flex flex-wrap items-center gap-3">
                                {product.category?.name && (
                                    <Eyebrow>{product.category.name}</Eyebrow>
                                )}
                                {product.availability && (
                                    <AvailabilityBadge
                                        availability={product.availability}
                                    />
                                )}
                            </div>

                            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink md:text-5xl">
                                {label}
                            </h1>

                            {product.sme?.name && (
                                <Link
                                    href={
                                        product.sme.slug
                                            ? `/smes/${product.sme.slug}`
                                            : "/smes"
                                    }
                                    className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-clay"
                                >
                                    <Storefront size={15} />
                                    Made by {product.sme.name}
                                </Link>
                            )}

                            <div className="mt-6 flex items-baseline gap-2">
                                <span className="font-display text-3xl font-semibold text-clay">
                                    {displayPrice()}
                                </span>
                                {product.price_unit && (
                                    <span className="text-sm text-muted">
                                        / {product.price_unit}
                                    </span>
                                )}
                            </div>

                            {product.short_description && (
                                <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-muted">
                                    {product.short_description}
                                </p>
                            )}

                            {/* Buy links */}
                            {links.length > 0 && (
                                <div className="mt-8">
                                    <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                                        Where to buy
                                    </h2>
                                    <div className="mt-3 flex flex-col gap-2.5">
                                        {links.map((link) => (
                                            <button
                                                key={link.id}
                                                type="button"
                                                onClick={() =>
                                                    handleLinkClick(link)
                                                }
                                                className="group flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:border-clay/40"
                                            >
                                                <span className="flex items-center gap-3">
                                                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-clay-tint text-clay">
                                                        <Storefront size={18} />
                                                    </span>
                                                    <span>
                                                        <span className="block font-medium text-ink">
                                                            {platformLabel(link)}
                                                        </span>
                                                        {link.store_name && (
                                                            <span className="block text-xs text-muted">
                                                                {link.store_name}
                                                            </span>
                                                        )}
                                                    </span>
                                                </span>
                                                <span className="flex items-center gap-3">
                                                    {link.price_on_platform && (
                                                        <span className="hidden font-medium text-ink sm:block">
                                                            Rp
                                                            {formatRp(
                                                                link.price_on_platform
                                                            )}
                                                        </span>
                                                    )}
                                                    <ArrowUpRight
                                                        size={18}
                                                        weight="bold"
                                                        className="text-muted transition-colors group-hover:text-clay"
                                                    />
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Specs */}
                            <dl className="mt-8">
                                <SpecRow
                                    label="Materials"
                                    values={product.materials}
                                />
                                <SpecRow label="Colours" values={product.colors} />
                                <SpecRow label="Sizes" values={product.sizes} />
                                {product.minimum_order && (
                                    <div className="border-t border-border py-4">
                                        <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                                            Minimum order
                                        </dt>
                                        <dd className="mt-2 text-sm text-ink-soft">
                                            {product.minimum_order} pcs
                                        </dd>
                                    </div>
                                )}
                                {product.production_time && (
                                    <div className="border-t border-border py-4">
                                        <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                                            Production time
                                        </dt>
                                        <dd className="mt-2 text-sm text-ink-soft">
                                            {product.production_time}
                                        </dd>
                                    </div>
                                )}
                            </dl>

                            {product.tags?.length > 0 && (
                                <div className="mt-6 flex flex-wrap items-center gap-2">
                                    <Tag size={15} className="text-muted" />
                                    {product.tags.map((t) => (
                                        <span
                                            key={t.id}
                                            className="rounded-full bg-sand px-3 py-1 text-sm text-ink-soft"
                                        >
                                            {t.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </Reveal>
                    </div>

                    {/* Full description */}
                    {product.description && (
                        <Reveal className="mt-16 max-w-[68ch]">
                            <h2 className="font-display text-2xl tracking-tight text-ink">
                                About this product
                            </h2>
                            <div
                                className="richtext mt-5"
                                dangerouslySetInnerHTML={{
                                    __html: product.description,
                                }}
                            />
                        </Reveal>
                    )}
                </Container>
            </section>

            {/* Related */}
            {relatedProducts.length > 0 && (
                <section className="border-t border-border bg-sand-deep py-16 md:py-24">
                    <Container>
                        <div className="flex items-end justify-between">
                            <div>
                                <Eyebrow>More from the market</Eyebrow>
                                <h2 className="mt-4 font-display text-3xl tracking-tight text-ink md:text-4xl">
                                    You might also like
                                </h2>
                            </div>
                            <Link
                                href="/products"
                                className="hidden items-center gap-1.5 text-sm font-semibold text-clay transition-transform hover:translate-x-0.5 sm:flex"
                            >
                                View all
                                <ArrowRight size={15} weight="bold" />
                            </Link>
                        </div>
                        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {relatedProducts.slice(0, 4).map((p, i) => (
                                <ProductCard key={p.id} product={p} index={i} />
                            ))}
                        </div>
                    </Container>
                </section>
            )}

            <AnimatePresence>
                {lightboxOpen && (
                    <Lightbox
                        images={images}
                        index={current}
                        onClose={() => setLightboxOpen(false)}
                        onNavigate={navigate}
                    />
                )}
            </AnimatePresence>
        </MainLayout>
    );
};

export default ProductShowPage;
