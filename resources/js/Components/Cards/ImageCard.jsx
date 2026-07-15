// resources/js/Components/Cards/ImageCard.jsx
// Media wrapper for cards. Light editorial: deterministic picsum fallback (never
// an emoji/broken tile), gentle warm hover scale. Badges are positioned nodes.
import { imageOr } from "@/lib/image";

const ImageCard = ({
    imageUrl,
    title,
    seed = "bayan",
    badges = [],
    aspectRatio = "aspect-[4/3]",
    overlayContent,
}) => {
    return (
        <div className={`relative ${aspectRatio} overflow-hidden bg-sand-deep`}>
            <img
                src={imageOr(imageUrl, seed, 800, 600)}
                alt={title || ""}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />

            {/* Subtle warm wash on hover for legibility of overlay nodes */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

            {badges.map((badge, i) => (
                <div
                    key={i}
                    className={`absolute ${badge.position || "left-3 top-3"}`}
                >
                    {badge.node}
                </div>
            ))}

            {overlayContent && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-4">
                    {overlayContent}
                </div>
            )}
        </div>
    );
};

export default ImageCard;
