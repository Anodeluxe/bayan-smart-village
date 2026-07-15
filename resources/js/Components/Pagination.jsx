// resources/js/Components/Pagination.jsx
// Light editorial pagination. `theme` prop accepted but ignored (clay everywhere).
import { Link } from "@inertiajs/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

const Pagination = ({ paginationData, baseUrl = "" }) => {
    const { current_page, last_page, per_page, total } = paginationData || {};
    if (!last_page || last_page <= 1) return null;

    const pageNumbers = () => {
        const delta = 2;
        const range = [];
        for (
            let i = Math.max(2, current_page - delta);
            i <= Math.min(last_page - 1, current_page + delta);
            i++
        ) {
            range.push(i);
        }
        const out = [];
        out.push(1);
        if (current_page - delta > 2) out.push("…");
        out.push(...range);
        if (current_page + delta < last_page - 1) out.push("…");
        if (last_page > 1) out.push(last_page);
        return out;
    };

    const buildUrl = (page) => {
        if (typeof window === "undefined") return `${baseUrl}?page=${page}`;
        const url = new URL(window.location);
        url.searchParams.set("page", page);
        return url.pathname + url.search;
    };

    const navBtn =
        "flex h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-medium text-ink-soft transition-colors hover:border-clay/40 hover:text-clay";

    return (
        <nav
            className="mt-14 flex flex-col items-center gap-5"
            aria-label="Pagination"
        >
            <div className="flex items-center gap-2">
                {current_page > 1 && (
                    <Link href={buildUrl(current_page - 1)} className={navBtn}>
                        <CaretLeft size={15} weight="bold" />
                        <span className="hidden sm:inline">Previous</span>
                    </Link>
                )}

                <div className="flex items-center gap-1.5">
                    {pageNumbers().map((page, i) =>
                        page === "…" ? (
                            <span
                                key={`dots-${i}`}
                                className="px-2 text-muted"
                            >
                                …
                            </span>
                        ) : (
                            <Link
                                key={page}
                                href={buildUrl(page)}
                                aria-current={
                                    page === current_page ? "page" : undefined
                                }
                                className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                                    page === current_page
                                        ? "bg-clay text-surface"
                                        : "border border-border bg-surface text-ink-soft hover:border-clay/40 hover:text-clay"
                                }`}
                            >
                                {page}
                            </Link>
                        )
                    )}
                </div>

                {current_page < last_page && (
                    <Link href={buildUrl(current_page + 1)} className={navBtn}>
                        <span className="hidden sm:inline">Next</span>
                        <CaretRight size={15} weight="bold" />
                    </Link>
                )}
            </div>

            <p className="text-xs text-muted">
                {(current_page - 1) * per_page + 1}–
                {Math.min(current_page * per_page, total)} of {total}
            </p>
        </nav>
    );
};

export default Pagination;
