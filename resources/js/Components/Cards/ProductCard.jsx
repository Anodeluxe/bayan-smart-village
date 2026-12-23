// resources/js/Components/Cards/ProductCard.jsx
// Sasak Heritage Editorial product card. See DESIGN.md.
import { Storefront, Star, ArrowRight } from "@phosphor-icons/react";
import BaseCard from "./BaseCard";
import ImageCard from "./ImageCard";
import Badge, { AvailabilityBadge } from "@/Components/ui/Badge";

const formatRp = (n) => new Intl.NumberFormat("id-ID").format(n);

const ProductCard = ({ product, index }) => {
    const displayPrice = () => {
        if (product.price) return `Rp${formatRp(product.price)}`;
        if (product.price_range_min && product.price_range_max)
            return `Rp${formatRp(product.price_range_min)}–${formatRp(
                product.price_range_max
            )}`;
        if (product.price_range_min)
            return `From Rp${formatRp(product.price_range_min)}`;
        return "Price on request";
    };

    const badges = [];
    if (product.availability) {
        badges.push({
            node: <AvailabilityBadge availability={product.availability} />,
            position: "left-3 top-3",
        });
    }
    if (product.is_featured) {
        badges.push({
            node: (
                <Badge tone="clay" icon={Star}>
                    Featured
                </Badge>
            ),
            position: "right-3 top-3",
        });
    }

    const description =
        product.short_description ||
        product.description?.replace(/<[^>]*>/g, "");

    return (
        <BaseCard href={`/products/${product.slug}`} index={index}>
            <ImageCard
                imageUrl={product.primary_image_url}
                // A product may have no name — it can be nothing but a photo.
                // Fall back to the maker so the image still has meaningful alt
                // text rather than an empty string.
                title={product.name || `Produk ${product.sme?.name ?? ""}`.trim()}
                seed={product.slug || product.id || product.name}
                badges={badges}
                aspectRatio="aspect-[4/3]"
            />

            <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                    {product.category?.name && (
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-clay">
                            {product.category.name}
                        </span>
                    )}
                    {product.sme?.name && (
                        <span className="flex items-center gap-1 truncate text-xs text-muted">
                            <Storefront size={13} />
                            {product.sme.name}
                        </span>
                    )}
                </div>

                {/* Nameless products show the photo only — no empty heading. */}
                {product.name && (
                    <h3 className="font-display text-xl leading-snug tracking-tight text-ink transition-colors group-hover:text-clay-deep">
                        {product.name}
                    </h3>
                )}

                {description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                        {description}
                    </p>
                )}

                {product.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {product.tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag.id}
                                className="rounded-full bg-sand px-2.5 py-0.5 text-xs text-ink-soft"
                            >
                                {tag.name}
                            </span>
                        ))}
                    </div>
                )}

                <div className="mt-auto flex items-end justify-between pt-5">
                    <div>
                        <span className="font-display text-lg font-semibold text-ink">
                            {displayPrice()}
                        </span>
                        {product.price_unit && (
                            <span className="ml-1 text-xs text-muted">
                                /{product.price_unit}
                            </span>
                        )}
                    </div>
                    <span className="flex items-center gap-1 text-sm font-medium text-clay transition-transform group-hover:translate-x-0.5">
                        View
                        <ArrowRight size={15} weight="bold" />
                    </span>
                </div>
            </div>
        </BaseCard>
    );
};

export default ProductCard;
