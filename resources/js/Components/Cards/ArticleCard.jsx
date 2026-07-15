// resources/js/Components/Cards/ArticleCard.jsx
// Sasak Heritage Editorial story card. See DESIGN.md.
import { MapPin, ArrowRight } from "@phosphor-icons/react";
import BaseCard from "./BaseCard";
import ImageCard from "./ImageCard";
import Badge from "@/Components/ui/Badge";

const ArticleCard = ({ article, index }) => {
    const plain = article.content?.replace(/<[^>]*>/g, "") || "";
    const readingTime = Math.max(1, Math.ceil(plain.split(/\s+/).length / 200));
    const date = article.published_at || article.created_at;

    const badges = [];
    if (article.place?.name) {
        badges.push({
            node: (
                <Badge tone="indigo" icon={MapPin}>
                    {article.place.name}
                </Badge>
            ),
            position: "left-3 top-3",
        });
    }

    return (
        <BaseCard href={`/articles/${article.slug}`} index={index}>
            <ImageCard
                imageUrl={article.cover_image_url}
                title={article.title}
                seed={article.slug || article.id || article.title}
                badges={badges}
                aspectRatio="aspect-[16/10]"
            />

            <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center gap-2 text-xs text-muted">
                    <time dateTime={date}>
                        {date
                            ? new Date(date).toLocaleDateString("id-ID", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                              })
                            : ""}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{readingTime} min read</span>
                </div>

                <h3 className="font-display text-xl leading-snug tracking-tight text-ink transition-colors group-hover:text-clay-deep">
                    {article.title}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                    {plain}
                </p>

                <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-medium text-clay transition-transform group-hover:translate-x-0.5">
                    Read the story
                    <ArrowRight size={15} weight="bold" />
                </span>
            </div>
        </BaseCard>
    );
};

export default ArticleCard;
