// resources/js/Pages/Village/Products/Index.jsx
// Sasak Heritage Editorial product catalogue. See ./DESIGN.md.
import { useEffect, useMemo, useRef, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import { Basket } from "@phosphor-icons/react";
import MainLayout from "@/Layouts/MainLayout";
import Container from "@/Components/ui/Container";
import Button from "@/Components/ui/Button";
import Eyebrow from "@/Components/ui/Eyebrow";
import Reveal from "@/Components/ui/Reveal";
import FilterControls from "@/Components/FilterControls";
import Pagination from "@/Components/Pagination";
import { ProductCard } from "@/Components/Cards/Index";

const SORT_OPTIONS = [
    { value: "featured", label: "Featured" },
    { value: "newest", label: "Newest" },
    { value: "oldest", label: "Oldest" },
    { value: "name", label: "Name A–Z" },
    { value: "price_low", label: "Price: low to high" },
    { value: "price_high", label: "Price: high to low" },
    { value: "popular", label: "Most viewed" },
];

const priceOf = (p, hi = false) =>
    p.price ||
    (hi ? p.price_range_max : p.price_range_min) ||
    p.price_range_min ||
    0;

const ProductCardSkeleton = () => (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="aspect-[4/3] animate-pulse bg-sand-deep" />
        <div className="space-y-3 p-5">
            <div className="h-3 w-20 animate-pulse rounded bg-sand-deep" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-sand-deep" />
            <div className="h-3 w-full animate-pulse rounded bg-sand-deep" />
            <div className="flex justify-between pt-3">
                <div className="h-5 w-20 animate-pulse rounded bg-sand-deep" />
                <div className="h-5 w-12 animate-pulse rounded bg-sand-deep" />
            </div>
        </div>
    </div>
);

const ProductsPage = ({ village, products, categories = [], filters = {} }) => {
    const malformed = !products || !Array.isArray(products.data);
    const items = malformed ? [] : products.data;

    const [searchInput, setSearchInput] = useState(filters.search || "");
    const [searchTerm, setSearchTerm] = useState(filters.search || "");
    const [selectedCategory, setSelectedCategory] = useState(
        filters.category || ""
    );
    const [sortBy, setSortBy] = useState(filters.sort || "featured");
    const [pending, setPending] = useState(false);
    const firstRun = useRef(true);

    // Debounced search → drives a real, brief loading state.
    useEffect(() => {
        if (firstRun.current) {
            firstRun.current = false;
            return undefined;
        }
        setPending(true);
        const t = setTimeout(() => {
            setSearchTerm(searchInput);
            setPending(false);
        }, 220);
        return () => clearTimeout(t);
    }, [searchInput]);

    const filtered = useMemo(() => {
        let out = [...items];
        const q = searchTerm.trim().toLowerCase();
        if (q) {
            out = out.filter((p) =>
                [p.name, p.description, p.short_description]
                    .filter(Boolean)
                    .some((f) => f.toLowerCase().includes(q))
            );
        }
        if (selectedCategory) {
            out = out.filter((p) => p.category?.id === selectedCategory);
        }
        switch (sortBy) {
            case "name":
                out.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "price_low":
                out.sort((a, b) => priceOf(a) - priceOf(b));
                break;
            case "price_high":
                out.sort((a, b) => priceOf(b, true) - priceOf(a, true));
                break;
            case "popular":
                out.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
                break;
            case "newest":
                out.sort(
                    (a, b) => new Date(b.created_at) - new Date(a.created_at)
                );
                break;
            case "oldest":
                out.sort(
                    (a, b) => new Date(a.created_at) - new Date(b.created_at)
                );
                break;
            default:
                out.sort((a, b) => {
                    if (a.is_featured !== b.is_featured)
                        return a.is_featured ? -1 : 1;
                    return new Date(b.created_at) - new Date(a.created_at);
                });
        }
        return out;
    }, [items, searchTerm, selectedCategory, sortBy]);

    const clearFilters = () => {
        setSearchInput("");
        setSearchTerm("");
        setSelectedCategory("");
        setSortBy("featured");
    };

    return (
        <MainLayout title="Market">
            <Head title={`Market — ${village?.name || "Bayan"}`} />

            {/* Header band */}
            <section className="border-b border-border bg-sand-deep pt-[72px]">
                <Container className="py-14 md:py-20">
                    <Reveal>
                        <nav className="mb-6 flex items-center gap-2 text-sm text-muted">
                            <Link href="/" className="hover:text-clay">
                                {village?.name || "Bayan"}
                            </Link>
                            <span aria-hidden="true">/</span>
                            <span className="text-ink">Market</span>
                        </nav>
                        <Eyebrow>From the makers</Eyebrow>
                        <h1 className="mt-5 max-w-[16ch] font-display text-4xl font-semibold leading-[1.02] tracking-tight text-ink md:text-6xl">
                            The village market
                        </h1>
                        <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-muted md:text-lg">
                            Handwoven cloth, kitchen staples, and craft from
                            Bayan's small businesses — every listing tied to the
                            maker behind it.
                        </p>
                    </Reveal>

                    <div className="mt-10">
                        <FilterControls
                            searchTerm={searchInput}
                            setSearchTerm={setSearchInput}
                            selectedCategory={selectedCategory}
                            setSelectedCategory={setSelectedCategory}
                            categories={categories}
                            sortBy={sortBy}
                            setSortBy={setSortBy}
                            sortOptions={SORT_OPTIONS}
                            searchPlaceholder="Search the market…"
                        />
                    </div>
                </Container>
            </section>

            {/* Results */}
            <section className="py-14 md:py-20">
                <Container>
                    <div className="mb-8 flex items-center justify-between">
                        <p className="text-sm text-muted">
                            {pending
                                ? "Searching…"
                                : `${filtered.length} ${
                                      filtered.length === 1
                                          ? "product"
                                          : "products"
                                  }`}
                        </p>
                    </div>

                    {malformed ? (
                        <div className="rounded-2xl border border-error/25 bg-error-tint/40 p-8 text-center">
                            <h2 className="font-display text-xl text-ink">
                                We couldn't load the market
                            </h2>
                            <p className="mx-auto mt-2 max-w-[42ch] text-sm text-muted">
                                Something went wrong fetching products. Please
                                refresh the page, or head back home and try
                                again.
                            </p>
                            <Button
                                href="/"
                                variant="outline"
                                className="mt-5"
                            >
                                Back to home
                            </Button>
                        </div>
                    ) : pending ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <ProductCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : filtered.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {filtered.map((product, i) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        index={i}
                                    />
                                ))}
                            </div>
                            <Pagination paginationData={products} />
                        </>
                    ) : (
                        <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-10 text-center">
                            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-clay-tint text-clay">
                                <Basket size={26} weight="regular" />
                            </span>
                            <h2 className="mt-5 font-display text-xl text-ink">
                                Nothing matches that search
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                {searchTerm || selectedCategory
                                    ? "Try a different keyword or clear the filters to see the whole market."
                                    : "There aren't any products listed here just yet — check back soon."}
                            </p>
                            {(searchTerm || selectedCategory) && (
                                <Button
                                    onClick={clearFilters}
                                    variant="outline"
                                    className="mt-6"
                                >
                                    Clear filters
                                </Button>
                            )}
                        </div>
                    )}
                </Container>
            </section>
        </MainLayout>
    );
};

export default ProductsPage;
