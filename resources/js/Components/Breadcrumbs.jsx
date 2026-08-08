// resources/js/Components/Breadcrumbs.jsx
// Visual breadcrumb nav. The matching BreadcrumbList JSON-LD is built
// server-side from the same items (see VillagePageController::breadcrumbs())
// and shipped through the `seo.jsonld` array, so the two never drift apart.
import { Link } from "@inertiajs/react";

const Breadcrumbs = ({ items = [], className = "" }) => {
    if (!items.length) return null;

    return (
        <nav aria-label="Breadcrumb" className={className}>
            <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
                {items.map((item, i) => {
                    const isLast = i === items.length - 1;
                    return (
                        <li key={i} className="flex items-center gap-2">
                            {i > 0 && <span aria-hidden="true">/</span>}
                            {isLast || !item.href ? (
                                <span
                                    aria-current={isLast ? "page" : undefined}
                                    className="text-ink"
                                >
                                    {item.label}
                                </span>
                            ) : (
                                <Link href={item.href} className="transition-colors hover:text-clay">
                                    {item.label}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
};

export default Breadcrumbs;
