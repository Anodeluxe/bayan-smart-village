import { useEffect, useRef, useState } from "react";
import Navbar, { NAVBAR_COMPACT_H } from "@/Components/Landing/Navbar";
import Seo from "@/Components/Seo";
import { ListBullets, X as XIcon, Info, MapPin } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";

// ── Haversine distance (meters) ────────────────────────────────────────────
function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const RADIUS = 1000;

// ── Sidebar UI pieces ──────────────────────────────────────────────────────
const EmptyState = () => (
    <div
        style={{
            background: "white",
            borderRadius: "18px",
            border: "2px dashed #e5d8c3",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 20px",
            color: "#a78d63",
            textAlign: "center",
        }}
    >
        <img
            src="/webgis/icons/kampu.png"
            alt=""
            style={{ width: "200px", opacity: 0.9, marginBottom: "16px" }}
        />
        <p style={{ margin: 0, fontSize: "15px", fontFamily: "Poppins, sans-serif" }}>
            Klik peta atau ikon untuk melihat fasilitas dalam radius 1 km.
        </p>
    </div>
);

const CATEGORIES = [
    { key: "wisata", icon: "/webgis/icons/wisata.png", label: "Destinasi Wisata" },
    { key: "homestay", icon: "/webgis/icons/homestay.png", label: "Homestay" },
    { key: "umkm", icon: "/webgis/icons/umkm.png", label: "UMKM" },
    { key: "kawasan", icon: "/webgis/icons/adat.png", label: "Kawasan Adat" },
];

const FacilityCard = ({ icon, label, items }) => (
    <div
        style={{
            background: "#ffffff",
            borderRadius: "18px",
            padding: "18px",
            marginBottom: "16px",
            border: "1px solid #eee4d7",
            boxShadow: "0 4px 14px rgba(0,0,0,.06)",
        }}
    >
        <div
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontWeight: 600,
                    fontSize: "15px",
                    color: "#4b3427",
                    fontFamily: "Poppins, sans-serif",
                }}
            >
                <img src={icon} alt="" style={{ width: "24px", height: "24px", objectFit: "contain" }} />
                <span>{label}</span>
            </div>
            <div
                style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    background: "#d49a43",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "13px",
                    fontWeight: 600,
                    fontFamily: "Poppins, sans-serif",
                }}
            >
                {items.length}
            </div>
        </div>
        <div>
            {items.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: "20px" }}>
                    {items.map((item, i) => (
                        <li
                            key={i}
                            style={{
                                fontSize: "14px",
                                color: "#555",
                                marginBottom: "6px",
                                fontFamily: "Poppins, sans-serif",
                            }}
                        >
                            {item.nama}
                        </li>
                    ))}
                </ul>
            ) : (
                <p
                    style={{
                        color: "#999",
                        fontStyle: "italic",
                        margin: 0,
                        fontSize: "14px",
                        fontFamily: "Poppins, sans-serif",
                    }}
                >
                    Tidak ada fasilitas.
                </p>
            )}
        </div>
    </div>
);

// ── Legend ─────────────────────────────────────────────────────────────────
// Always visible at md: and up (unchanged desktop behaviour); on mobile it's
// a dismissible overlay toggled by a collapsed-state button the parent
// renders in the same corner when this is hidden.
const Legend = ({ open, onClose }) => (
    <div
        className={`${open ? "block" : "hidden"} md:block`}
        style={{
            position: "absolute",
            right: "20px",
            bottom: "25px",
            width: "220px",
            background: "rgba(255,255,255,.96)",
            borderRadius: "18px",
            padding: "16px 18px",
            boxShadow: "0 8px 24px rgba(0,0,0,.18)",
            zIndex: 10,
            fontFamily: "Poppins, sans-serif",
        }}
    >
        <button
            type="button"
            onClick={onClose}
            aria-label="Tutup legenda"
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-[#4b3427] md:hidden"
        >
            <XIcon size={16} weight="bold" />
        </button>

        <h3 style={{ margin: "0 0 12px", fontSize: "16px", color: "#4b3427" }}>LEGENDA</h3>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "10px 0", fontSize: "14px", color: "#444" }}>
            <div style={{ width: "16px", height: "16px", borderRadius: "50%", background: "#2b7cff", flexShrink: 0 }} />
            <span>Lokasi Saat Ini</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "10px 0", fontSize: "14px", color: "#444" }}>
            <div style={{ width: "16px", height: "16px", borderRadius: "50%", background: "#9b4dff", flexShrink: 0 }} />
            <span>Lokasi Dipilih</span>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #ececec", margin: "12px 0" }} />

        {CATEGORIES.map((c) => (
            <div
                key={c.key}
                style={{ display: "flex", alignItems: "center", gap: "10px", margin: "10px 0", fontSize: "14px", color: "#444" }}
            >
                <img src={c.icon} alt={c.label} style={{ width: "22px", height: "22px", objectFit: "contain" }} />
                <span>{c.label}</span>
            </div>
        ))}
    </div>
);

// ── MapLibre popup CSS ─────────────────────────────────────────────────────
const POPUP_STYLES = `
/* Capped with min() rather than a fixed 360px so the card never overflows a
   narrow phone viewport; resolves to exactly 360px on anything >= 408px wide,
   so desktop is pixel-identical to before. */
.popup-card { position: relative; width: min(360px, calc(100vw - 48px)); }
.popup-bg { width: 100%; display: block; }
/* Percentages of the card's own box, not px, so the text overlay scales with
   it at any width. Computed from the 360px baseline this card was designed
   at (100/360, 70/360, 30/360, 170/360) — resolve back to the exact original
   pixel values there, so desktop is visually unchanged. cardwisata/homestay/
   umkm share one portrait aspect ratio (1414x2000); cardadat is landscape
   (1920x1080), so its rendered height — and therefore "top" — differs; see
   .popup-card--adat below. */
.popup-content {
    position: absolute; top: 19.64%; left: 19.44%; right: 8.33%; width: 47.22%;
    font-family: 'Poppins', sans-serif; color: #5b4638;
}
.popup-card--adat .popup-content { top: 49.38%; }
.popup-content h2 { margin: 0 0 2px; font-size: 12px; font-weight: 700; color: #7d4ab8; line-height: 1.2; }
.popup-value { margin: 0; font-size: 11px; line-height: 1.2; }
.popup-content strong { display: block; margin-top: 4px; margin-bottom: 2px; font-size: 11px; font-weight: 600; }
.maplibregl-popup-content {
    background: transparent !important; padding: 0 !important;
    box-shadow: none !important; border-radius: 0 !important;
    pointer-events: none;
}
.maplibregl-popup-tip { display: none !important; }
.maplibregl-popup { max-width: none !important; }
.maplibregl-popup-close-button {
    position: absolute !important; top: 4px !important; right: 4px !important;
    font-size: 20px; font-weight: bold; color: #4b3427;
    background: rgba(255,255,255,.8); border-radius: 50%;
    width: 36px; height: 36px; line-height: 32px;
    border: none; cursor: pointer; pointer-events: auto;
    display: flex; align-items: center; justify-content: center;
}
`;

// ── Page ───────────────────────────────────────────────────────────────────
const Peta = ({ village, seo }) => {
    // Survey data is per-village (public/webgis/{slug}/); the marker and popup
    // icons are generic UI and stay shared at /webgis/icons/.
    const base = `/webgis/${village?.slug ?? ""}`;
    const mapDivRef = useRef(null);
    const mapRef = useRef(null);
    const analysisMarkerRef = useRef(null);
    const dataRef = useRef({ wisata: null, homestay: null, umkm: null, kawasan: null });

    const [facilities, setFacilities] = useState(null);
    const [mapFailed, setMapFailed] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [legendOpen, setLegendOpen] = useState(false);

    const calcFacilities = (center) => {
        const { wisata, homestay, umkm, kawasan } = dataRef.current;
        const result = { wisata: [], homestay: [], umkm: [], kawasan: [] };
        const check = (data, key) =>
            data?.features?.forEach((f) => {
                const [lon, lat] = f.geometry.coordinates;
                const d = haversine(center.lat, center.lng, lat, lon);
                if (d <= RADIUS) result[key].push({ nama: f.properties.nama });
            });
        check(wisata, "wisata");
        check(homestay, "homestay");
        check(umkm, "umkm");
        check(kawasan, "kawasan");
        return result;
    };

    const handleReset = () => {
        setFacilities(null);
        setDrawerOpen(false);
        analysisMarkerRef.current?.remove();
        analysisMarkerRef.current = null;
    };

    useEffect(() => {
        if (mapRef.current || !mapDivRef.current) return;

        let map;
        let ro;
        let cancelled = false;

        (async () => {
          try {
            // Dynamic import on purpose (mirrors VillageMiniMap): maplibre-gl
            // is ~1 MB, so loading it only once this page actually mounts
            // keeps it off pages that never render a map.
            const { default: maplibregl } = await import("maplibre-gl");
            await import("maplibre-gl/dist/maplibre-gl.css");
            if (cancelled || !mapDivRef.current) return;

            // Inject popup CSS
            const styleEl = document.createElement("style");
            styleEl.id = "peta-popup-styles";
            styleEl.textContent = POPUP_STYLES;
            document.head.appendChild(styleEl);

            map = new maplibregl.Map({
                container: mapDivRef.current,
                style: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
                center: [116.425, -8.274],
                zoom: 12,
            });
            mapRef.current = map;
            map.addControl(new maplibregl.NavigationControl(), "top-right");

            // Surface style/tile failures instead of rendering a silent blank canvas
            map.on("error", (e) => console.error("[peta] maplibre:", e?.error?.message || e));

            // Keep the canvas in sync with its container (flex layout settles late)
            ro = new ResizeObserver(() => map.resize());
            ro.observe(mapDivRef.current);

            async function loadLayer(url, sourceId, layerId, iconName) {
            const res = await fetch(url);
            const data = await res.json();
            map.addSource(sourceId, { type: "geojson", data });
            map.addLayer({
                id: layerId,
                type: "symbol",
                source: sourceId,
                layout: {
                    "icon-image": iconName,
                    "icon-size": 0.034,
                    "icon-allow-overlap": true,
                    "text-field": ["get", "nama"],
                    "text-font": ["Open Sans Regular"],
                    "text-size": 11,
                    "text-offset": [0, 1.5],
                    "text-anchor": "top",
                    "text-allow-overlap": false,
                },
                paint: {
                    "text-color": "#3b2e2e",
                    "text-halo-color": "#ffffff",
                    "text-halo-width": 1.5,
                },
            });
            return data;
        }

        let hoverPopup = null;
        let clickedLayerId = null;

        function wirePopup(layerId, cardImg, buildHTML, extraClass = "") {
            map.on("mouseenter", layerId, (e) => {
                map.getCanvas().style.cursor = "pointer";
                hoverPopup?.remove();
                const p = e.features[0].properties;
                hoverPopup = new maplibregl.Popup({
                    closeButton: false,
                    closeOnClick: false,
                    closeOnMove: true,
                    offset: 25,
                })
                    .setLngLat(e.features[0].geometry.coordinates)
                    .setHTML(
                        `<div class="popup-card ${extraClass}"><img src="${cardImg}" class="popup-bg"><div class="popup-content">${buildHTML(p)}</div></div>`
                    )
                    .addTo(map);
            });

            map.on("mouseleave", layerId, () => {
                map.getCanvas().style.cursor = "";
                hoverPopup?.remove();
                hoverPopup = null;
            });

            map.on("click", layerId, (e) => {
                clickedLayerId = layerId;
                hoverPopup?.remove();
                hoverPopup = null;
                const p = e.features[0].properties;
                new maplibregl.Popup({ closeButton: true, closeOnClick: false, offset: 25 })
                    .setLngLat(e.lngLat)
                    .setHTML(
                        `<div class="popup-card ${extraClass}"><img src="${cardImg}" class="popup-bg"><div class="popup-content">${buildHTML(p)}</div></div>`
                    )
                    .addTo(map);
            });
        }

        map.on("load", async () => {
          try {
            // Load marker icons
            const [adatImg, homestayImg, umkmImg, wisataImg] = await Promise.all([
                map.loadImage("/webgis/icons/adat.png"),
                map.loadImage("/webgis/icons/homestay.png"),
                map.loadImage("/webgis/icons/umkm.png"),
                map.loadImage("/webgis/icons/wisata.png"),
            ]);
            map.addImage("adat-icon", adatImg.data);
            map.addImage("homestay-icon", homestayImg.data);
            map.addImage("umkm-icon", umkmImg.data);
            map.addImage("wisata-icon", wisataImg.data);

            // Village boundary
            const delineaziRes = await fetch(`${base}/delineasi.geojson`);
            const delineasi = await delineaziRes.json();
            map.addSource("delineasi", { type: "geojson", data: delineasi });
            map.addLayer({ id: "delineasi-fill", type: "fill", source: "delineasi", paint: { "fill-color": "#c1cf9f", "fill-opacity": 0.25 } });
            map.addLayer({ id: "delineasi-outline", type: "line", source: "delineasi", paint: { "line-color": "#477d32", "line-width": 2.5 } });

            // Data layers
            dataRef.current.wisata = await loadLayer(`${base}/wisata.geojson`, "wisata", "wisata-layer", "wisata-icon");
            dataRef.current.homestay = await loadLayer(`${base}/homestay.geojson`, "homestay", "homestay-layer", "homestay-icon");
            dataRef.current.umkm = await loadLayer(`${base}/umkm.geojson`, "umkm", "umkm-layer", "umkm-icon");
            dataRef.current.kawasan = await loadLayer(`${base}/kawasan-adat.geojson`, "kawasan", "kawasan-layer", "adat-icon");

            // Popups
            wirePopup("wisata-layer", "/webgis/icons/cardwisata.png", (p) => `
                <h2>${p.nama}</h2>
                <strong>Jam Operasional</strong><div class="popup-value">${p.deskripsi ?? "-"}</div>
                <strong>Kontak</strong><div class="popup-value">${p.Narahubung ?? "-"}</div>
            `);
            wirePopup("homestay-layer", "/webgis/icons/cardhomestay.png", (p) => `
                <h2>${p.nama}</h2>
                <strong>Nama Pemilik</strong><div class="popup-value">${p["Nama Pemilik"] ?? "-"}</div>
                <strong>Jumlah Kamar</strong><div class="popup-value">${p["Jumlah Kamar"] ?? "-"}</div>
                <strong>Kontak</strong><div class="popup-value">${p.Kontak ?? "-"}</div>
            `);
            wirePopup("umkm-layer", "/webgis/icons/cardumkm.png", (p) => `
                <h2>${p.nama}</h2>
                <strong>Pemilik</strong><div class="popup-value">${p.Pemilik ?? "-"}</div>
                <strong>Jenis Usaha</strong><div class="popup-value">${p.Jenis ?? "-"}</div>
                <strong>Deskripsi</strong><div class="popup-value">${p.Deskripsi ?? "-"}</div>
                <strong>Jam Operasional</strong><div class="popup-value">${p["Jam Operasional"] ?? "-"}</div>
                <strong>Kontak</strong><div class="popup-value">${p.Kontak ?? "-"}</div>
            `);
            wirePopup("kawasan-layer", "/webgis/icons/cardadat.png", (p) => `
                <h2>${p.nama}</h2>
                <strong>Deskripsi</strong><div class="popup-value">${p.Deskripsi ?? "-"}</div>
            `, "popup-card--adat");

            // Map click → radius analysis (skip when clicking on a feature icon)
            const ICON_LAYERS = ["wisata-layer", "homestay-layer", "umkm-layer", "kawasan-layer"];
            map.on("click", (e) => {
                if (clickedLayerId) {
                    clickedLayerId = null;
                    return;
                }
                const hit = map.queryRenderedFeatures(e.point, { layers: ICON_LAYERS });
                if (hit.length > 0) return;

                analysisMarkerRef.current?.remove();
                analysisMarkerRef.current = new maplibregl.Marker({ color: "#6a4fb3" })
                    .setLngLat(e.lngLat)
                    .addTo(map);
                setFacilities((prev) => {
                    if (!prev) {
                        setDrawerOpen(true);
                        setLegendOpen(false);
                    }
                    return calcFacilities({ lat: e.lngLat.lat, lng: e.lngLat.lng });
                });
            });

            // Geolocation
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                    const loc = { lng: pos.coords.longitude, lat: pos.coords.latitude };
                    map.flyTo({ center: [loc.lng, loc.lat], zoom: 15 });
                    new maplibregl.Marker({ color: "#2563eb" })
                        .setLngLat([loc.lng, loc.lat])
                        .addTo(map);
                    setFacilities((prev) => {
                        if (!prev) {
                            setDrawerOpen(true);
                            setLegendOpen(false);
                        }
                        return calcFacilities(loc);
                    });
                });
            }
          } catch (err) {
            console.error("[peta] layer setup failed:", err);
          }
        });
          } catch (err) {
            console.error("[peta] gagal memuat peta:", err);
            if (!cancelled) setMapFailed(true);
          }
        })();

        return () => {
            cancelled = true;
            ro?.disconnect();
            map?.remove();
            mapRef.current = null;
            document.getElementById("peta-popup-styles")?.remove();
        };
    }, []);

    // Shared between the always-visible desktop aside and the mobile bottom
    // sheet — identical content, only the outer wrapper differs per breakpoint.
    const sidebarInner = (
        <>
            {/* Header */}
            <div style={{ padding: "28px 28px 20px" }}>
                <p
                    style={{
                        margin: 0,
                        fontSize: "11px",
                        letterSpacing: "2px",
                        color: "#8b7355",
                        textTransform: "uppercase",
                        fontWeight: 500,
                    }}
                >
                    Lembaran Bayan 2026
                </p>
                <h1 style={{ margin: "8px 0 6px", fontSize: "28px", color: "#4b3427", fontWeight: 700 }}>
                    {village?.name || "Gumi Bayan"}
                </h1>
                <p style={{ margin: 0, fontSize: "14px", color: "#b0a090", lineHeight: 1.6 }}>
                    Klik ikon pada peta untuk melihat detail, atau klik sembarang titik untuk analisis fasilitas terdekat.
                </p>

                {facilities && (
                    <button
                        onClick={handleReset}
                        style={{
                            marginTop: "16px",
                            width: "100%",
                            background: "#9e63a2",
                            color: "white",
                            border: "none",
                            borderRadius: "12px",
                            padding: "12px 16px",
                            fontFamily: "Poppins, sans-serif",
                            fontSize: "14px",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        ↺ Reset
                    </button>
                )}
            </div>

            {/* Body */}
            <div style={{ padding: "0 28px 28px", flex: 1 }}>
                {facilities ? (
                    <>
                        <p
                            style={{
                                fontWeight: 700,
                                fontSize: "20px",
                                color: "#4b3427",
                                marginBottom: "16px",
                            }}
                        >
                            Fasilitas dalam Radius 1 km
                        </p>
                        {CATEGORIES.map((c) => (
                            <FacilityCard
                                key={c.key}
                                icon={c.icon}
                                label={c.label}
                                items={facilities[c.key]}
                            />
                        ))}
                    </>
                ) : (
                    <EmptyState />
                )}
            </div>
        </>
    );

    return (
        <div className="flex h-[100dvh] flex-col overflow-hidden bg-white" style={{ fontFamily: "Poppins, sans-serif" }}>
            <Seo seo={seo} />

            <Navbar village={village} active="Peta" compact />

            {/* Offset the fixed compact bar so the map gets the rest of the viewport */}
            <div className="flex flex-1 overflow-hidden" style={{ paddingTop: `${NAVBAR_COMPACT_H}px` }}>
                {/* ── Sidebar (md: and up — unchanged, always visible) ── */}
                <aside
                    className="hidden md:flex md:w-[360px] md:shrink-0 md:flex-col md:overflow-y-auto"
                    style={{ background: "#F8F1E4", borderRight: "1px solid #e8dfd0" }}
                >
                    {sidebarInner}
                </aside>

                {/* ── Facility sheet (below md — off-canvas, toggled) ── */}
                <AnimatePresence>
                    {drawerOpen && (
                        <div
                            className="fixed inset-0 z-30 bg-black/30 md:hidden"
                            onClick={() => setDrawerOpen(false)}
                        />
                    )}
                </AnimatePresence>
                <AnimatePresence>
                    {drawerOpen && (
                        <motion.aside
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                            className="fixed inset-x-0 bottom-0 z-40 max-h-[75dvh] overflow-y-auto rounded-t-3xl md:hidden"
                            style={{ background: "#F8F1E4", boxShadow: "0 -8px 30px rgba(0,0,0,.18)" }}
                        >
                            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-black/15" />
                            {sidebarInner}
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* ── Facility sheet toggle (below md only) ── */}
                <button
                    type="button"
                    onClick={() => setDrawerOpen((v) => !v)}
                    aria-label={drawerOpen ? "Tutup daftar fasilitas" : "Lihat daftar fasilitas"}
                    className="fixed bottom-5 left-4 z-30 flex h-14 w-14 items-center justify-center rounded-full md:hidden"
                    style={{ background: "#9e63a2", color: "white", boxShadow: "0 8px 24px rgba(0,0,0,.25)" }}
                >
                    {drawerOpen ? (
                        <XIcon size={24} weight="bold" />
                    ) : (
                        <ListBullets size={24} weight="bold" />
                    )}
                    {!drawerOpen && facilities && (
                        <span
                            className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
                            style={{ background: "#d49a43" }}
                        >
                            {CATEGORIES.reduce((n, c) => n + (facilities[c.key]?.length || 0), 0)}
                        </span>
                    )}
                </button>

                {/* ── Map ── */}
                <div className="relative flex-1">
                    {mapFailed ? (
                        <div
                            className="flex h-full items-center justify-center p-8 text-center"
                            style={{ background: "linear-gradient(135deg, #F8F1E4, #ffffff)" }}
                        >
                            <div className="flex flex-col items-center gap-3">
                                <MapPin size={52} weight="fill" style={{ color: "#d49a43" }} />
                                <p
                                    style={{
                                        maxWidth: "28ch",
                                        fontSize: "14px",
                                        color: "#8b7355",
                                        fontFamily: "Poppins, sans-serif",
                                    }}
                                >
                                    Peta gagal dimuat. Periksa koneksi internet Anda dan muat ulang halaman.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div ref={mapDivRef} style={{ position: "absolute", inset: 0 }} />
                            <Legend open={legendOpen} onClose={() => setLegendOpen(false)} />
                            {!legendOpen && (
                                <button
                                    type="button"
                                    onClick={() => setLegendOpen(true)}
                                    aria-label="Tampilkan legenda"
                                    className="absolute z-10 flex h-12 w-12 items-center justify-center rounded-full md:hidden"
                                    style={{
                                        right: "20px",
                                        bottom: "25px",
                                        background: "rgba(255,255,255,.96)",
                                        boxShadow: "0 8px 24px rgba(0,0,0,.18)",
                                    }}
                                >
                                    <Info size={22} weight="bold" style={{ color: "#4b3427" }} />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Peta;
