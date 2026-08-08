// resources/js/Components/Landing/PlaceCard.jsx
// The "SEE" card for a tourism Place. Lives here rather than inside a page
// because two places render it: the Pariwisata catalogue
// (Pages/Village/Places/Index.jsx) and the Pariwisata section on the landing
// page (Pages/Village/Home.jsx). Both open PlaceModal on click.
//
// Everything that does not fit on the card — ticket price, facilities,
// coordinates — lives in PlaceModal, its sibling in this directory.
//
// Two layouts on purpose. With a photo it keeps the Figma's text-over-image
// treatment; without one it becomes a plain dark card, because the mockup's
// design only reads correctly on top of an image (an empty grey box under a
// dark gradient does not).
//
// NOTE: not to be confused with Components/Cards/PlaceCard.jsx, which belongs
// to the older MainLayout system.
import SwashHeading from "@/Components/Landing/SwashHeading";

const CategoryBadge = ({ name, floating = false }) => (
    <span
        className={`rounded-xl bg-black/80 px-3.5 py-1.5 font-sans text-xs font-medium text-white backdrop-blur-sm ${
            floating ? "absolute right-4 top-4" : ""
        }`}
    >
        {name}
    </span>
);

// The address used to sit in a `shrink-0` column opposite the name, which is
// fine for the mockup's "Jl. Sindang No. 1" but not for a real one — it refused
// to shrink and overlapped the phone number. It now gets its own full-width
// line; only the short opening hours stay beside the heading.
const Details = ({ place }) => {
    const contact = [place.phone_number, place.contact_name]
        .filter(Boolean)
        .join("  |  ");

    return (
        <>
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <SwashHeading
                        as="h3"
                        className="text-[24px] leading-tight text-white sm:text-[30px]"
                    >
                        {place.name}
                    </SwashHeading>
                    {contact && (
                        <p className="mt-1 font-sans text-xs text-white/80 sm:text-sm">
                            {contact}
                        </p>
                    )}
                </div>

                {place.opening_hours && (
                    <p className="shrink-0 whitespace-nowrap pt-1 text-right font-sans text-xs font-bold text-white sm:text-sm">
                        {place.opening_hours}
                    </p>
                )}
            </div>

            {place.address && (
                <p className="mt-2 line-clamp-2 font-sans text-xs leading-snug text-white/70 sm:text-[13px]">
                    {place.address}
                </p>
            )}

            {place.description && (
                <p className="mt-2.5 line-clamp-3 font-publica text-[12px] leading-relaxed text-white/85 sm:text-[13px]">
                    {place.description}
                </p>
            )}
        </>
    );
};

const PlaceCard = ({ place, onOpen }) => {
    const hasPhoto = Boolean(place.image_url);

    return (
        <button
            type="button"
            onClick={onOpen}
            className="group relative block w-full overflow-hidden rounded-[1.25rem] bg-neutral-900 text-left shadow-[2px_2px_12px_rgba(0,0,0,0.18)] transition-shadow hover:shadow-[3px_6px_22px_rgba(0,0,0,0.28)]"
        >
            {hasPhoto ? (
                <div className="relative aspect-[3/2] w-full overflow-hidden">
                    <img
                        src={place.image_url}
                        alt={place.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

                    {place.category?.name && (
                        <CategoryBadge name={place.category.name} floating />
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-5">
                        <Details place={place} />
                    </div>
                </div>
            ) : (
                <div className="p-5">
                    {place.category?.name && (
                        <div className="mb-3">
                            <CategoryBadge name={place.category.name} />
                        </div>
                    )}
                    <Details place={place} />
                </div>
            )}
        </button>
    );
};

export default PlaceCard;
