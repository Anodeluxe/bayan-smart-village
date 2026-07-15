// resources/js/Components/FilterControls.jsx
// Light editorial filter bar. Prop contract preserved for all listing pages.
import { MagnifyingGlass, X, CaretDown } from "@phosphor-icons/react";

const fieldCls =
    "h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm text-ink transition-colors placeholder:text-muted focus:border-clay";

const Select = ({ id, label, value, onChange, children }) => (
    <div className="relative min-w-[150px]">
        <label htmlFor={id} className="sr-only">
            {label}
        </label>
        <select
            id={id}
            value={value}
            onChange={onChange}
            className={`${fieldCls} cursor-pointer appearance-none pr-9`}
        >
            {children}
        </select>
        <CaretDown
            size={15}
            weight="bold"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />
    </div>
);

const FilterControls = ({
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    categories = [],
    selectedPlace,
    setSelectedPlace,
    places = [],
    selectedCommunity,
    setSelectedCommunity,
    communities = [],
    selectedSme,
    setSelectedSme,
    smes = [],
    sortBy,
    setSortBy,
    sortOptions,
    searchPlaceholder = "Search…",
    className = "",
    showSortBy = true,
}) => {
    const clearAll = () => {
        setSearchTerm?.("");
        setSelectedCategory?.("");
        setSelectedPlace?.("");
        setSelectedCommunity?.("");
        setSelectedSme?.("");
        setSortBy?.(sortOptions?.[0]?.value || "featured");
    };

    const hasActive =
        searchTerm ||
        selectedCategory ||
        selectedPlace ||
        selectedCommunity ||
        selectedSme;

    const resolvedSort = sortOptions || [
        { value: "newest", label: "Newest" },
        { value: "oldest", label: "Oldest" },
        { value: "featured", label: "Featured" },
        { value: "title", label: "A–Z" },
        { value: "popular", label: "Popular" },
    ];

    return (
        <div className={className}>
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                    <label htmlFor="filter-search" className="sr-only">
                        Search
                    </label>
                    <MagnifyingGlass
                        size={18}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        id="filter-search"
                        type="search"
                        value={searchTerm || ""}
                        onChange={(e) => setSearchTerm?.(e.target.value)}
                        placeholder={searchPlaceholder}
                        className={`${fieldCls} pl-11`}
                    />
                </div>

                {categories.length > 0 && (
                    <Select
                        id="filter-category"
                        label="Category"
                        value={selectedCategory || ""}
                        onChange={(e) => setSelectedCategory?.(e.target.value)}
                    >
                        <option value="">All categories</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </Select>
                )}

                {places.length > 0 && (
                    <Select
                        id="filter-place"
                        label="Place"
                        value={selectedPlace || ""}
                        onChange={(e) => setSelectedPlace?.(e.target.value)}
                    >
                        <option value="">All places</option>
                        {places.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </Select>
                )}

                {communities.length > 0 && (
                    <Select
                        id="filter-community"
                        label="Community"
                        value={selectedCommunity || ""}
                        onChange={(e) => setSelectedCommunity?.(e.target.value)}
                    >
                        <option value="">All communities</option>
                        {communities.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </Select>
                )}

                {smes.length > 0 && (
                    <Select
                        id="filter-sme"
                        label="Maker"
                        value={selectedSme || ""}
                        onChange={(e) => setSelectedSme?.(e.target.value)}
                    >
                        <option value="">All makers</option>
                        {smes.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.name}
                            </option>
                        ))}
                    </Select>
                )}

                {showSortBy && setSortBy && (
                    <Select
                        id="filter-sort"
                        label="Sort by"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        {resolvedSort.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </Select>
                )}

                {hasActive && (
                    <button
                        type="button"
                        onClick={clearAll}
                        className="inline-flex h-12 items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-medium text-ink-soft transition-colors hover:border-clay/40 hover:text-clay"
                    >
                        <X size={15} weight="bold" />
                        Clear
                    </button>
                )}
            </div>
        </div>
    );
};

export default FilterControls;
