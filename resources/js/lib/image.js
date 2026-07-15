// resources/js/lib/image.js
// Deterministic placeholder fallback so empty media never shows a broken/emoji tile.

export const seededImage = (seed = "bayan", w = 800, h = 600) =>
    `https://picsum.photos/seed/${encodeURIComponent(String(seed))}/${w}/${h}`;

// Returns a usable image url, falling back to a deterministic placeholder.
export const imageOr = (url, seed, w, h) => url || seededImage(seed, w, h);
