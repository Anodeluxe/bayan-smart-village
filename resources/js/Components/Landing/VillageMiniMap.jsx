// resources/js/Components/Landing/VillageMiniMap.jsx
// Live map for the landing page's "Wilayah Desa" panel, used by every
// village. Shows a basemap centred on the village with a marker per place
// that has coordinates.
//
// Before this existed, villages with a QGIS delineation SVG export (only
// Bayan) got that static image instead, so villages showed two different
// kinds of map. Now every village gets the same interactive one.
import { useEffect, useRef, useState } from "react";
import { MapPin } from "@phosphor-icons/react";

const STYLE = "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json";

const coord = (value) => {
    // `Number(null)` is 0, not NaN, so a missing coordinate would otherwise
    // pass this check and the map would render centred on Null Island.
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
};

const VillageMiniMap = ({ village, places = [], showPlaceMarkers = true }) => {
    const containerRef = useRef(null);
    const placesRef = useRef(places);
    const [failed, setFailed] = useState(false);

    // Kept in a ref so a new array identity each render does not tear the map
    // down and rebuild it.
    placesRef.current = places;

    const lat = coord(village?.latitude);
    const lng = coord(village?.longitude);
    const hasCentre = lat !== null && lng !== null;

    useEffect(() => {
        if (!hasCentre || !containerRef.current) return undefined;

        let map;
        let cancelled = false;

        (async () => {
            try {
                // Dynamic import on purpose: maplibre-gl is ~1 MB. A static
                // import would put it in the landing page's initial JS
                // payload; loading it only once this section mounts keeps it
                // off the critical path.
                const { default: maplibregl } = await import("maplibre-gl");
                await import("maplibre-gl/dist/maplibre-gl.css");

                if (cancelled || !containerRef.current) return;

                map = new maplibregl.Map({
                    container: containerRef.current,
                    style: STYLE,
                    center: [lng, lat],
                    zoom: 13,
                });
                map.addControl(new maplibregl.NavigationControl(), "top-right");
                map.on("error", (e) =>
                    console.error("[wilayah] maplibre:", e?.error?.message || e)
                );

                new maplibregl.Marker({ color: "#B45A38" })
                    .setLngLat([lng, lat])
                    .addTo(map);

                if (showPlaceMarkers) {
                    placesRef.current.forEach((place) => {
                        const plat = coord(place.latitude);
                        const plng = coord(place.longitude);
                        if (plat === null || plng === null) return;

                        new maplibregl.Marker({ color: "#2B3A55", scale: 0.75 })
                            .setLngLat([plng, plat])
                            .setPopup(
                                new maplibregl.Popup({ offset: 20 }).setText(place.name)
                            )
                            .addTo(map);
                    });
                }

                const ro = new ResizeObserver(() => map.resize());
                ro.observe(containerRef.current);
                map.__ro = ro;
            } catch (err) {
                console.error("[wilayah] gagal memuat peta:", err);
                if (!cancelled) setFailed(true);
            }
        })();

        return () => {
            cancelled = true;
            map?.__ro?.disconnect();
            map?.remove();
        };
    }, [hasCentre, lat, lng, showPlaceMarkers]);

    // No coordinates on the village record, or the map bundle failed to load.
    if (!hasCentre || failed) {
        return (
            <div className="flex min-h-[380px] items-center justify-center bg-gradient-to-br from-sand-deep to-surface p-8">
                <div className="flex flex-col items-center gap-3 text-center">
                    <MapPin size={52} weight="fill" className="text-clay/60" />
                    <p className="max-w-[24ch] font-publica text-sm text-neutral-500">
                        Peta wilayah belum tersedia untuk desa ini.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="min-h-[380px] w-full lg:min-h-[460px]"
            aria-label={`Peta wilayah ${village?.name || "desa"}`}
        />
    );
};

export default VillageMiniMap;
