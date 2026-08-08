# DESIGN SYSTEM — Bayan Smart Village (Frontend)

> Panduan agar UI baru konsisten dengan yang sudah dibangun. Diambil dari komponen aktual
> (`MainLayout`, `BaseCard`, `ImageCard`, `ProductCard`, `SectionHeader`, `Home.jsx`, `Places/Show.jsx`).
> Saat membuat halaman/section baru, PAKAI ULANG komponen di sini — jangan bikin gaya baru.

---

## 1. Bahasa Visual Umum

Dua konteks tampilan yang dipakai konsisten:

- **Halaman "immersive" (Home, Index list, hero):** tema **gelap + glassmorphism** di atas `MediaBackground`. Teks putih, kartu semi-transparan.
- **Halaman detail (Show):** hero gelap di atas, lalu **konten di panel terang** (`bg-white`) untuk keterbacaan teks panjang.

Prinsip: gerak halus (Framer Motion), banyak `backdrop-blur`, gradient hijau→biru sebagai aksen utama.

---

## 2. Palet Warna (Tailwind)

| Peran | Kelas | Catatan |
|---|---|---|
| Aksen utama | `green-400`, `green-300` | link aktif, hover judul, harga |
| Gradient brand | `from-green-400 to-blue-500` | logo, avatar, tombol |
| Gradient section header | `from-blue-400 to-purple-400` | garis bawah judul (default) |
| Latar gelap | `bg-black`, `bg-black/95`, `bg-black/90` | header saat scroll, footer, lightbox |
| Kartu (glass) | `bg-white/5` + `backdrop-blur-md` + `border-white/10` | hover: `border-white/30` |
| Teks utama (gelap) | `text-white`, `text-white/80` | |
| Teks sekunder (gelap) | `text-gray-300`, `text-gray-400` | |
| Panel terang (Show) | `bg-white`, `text-gray-900`, `text-gray-600` | konten detail |
| Badge status | `bg-green-500` / `red-500` / `yellow-500` / `blue-500` | ketersediaan, dsb |
| Kategori pill | `bg-green-500/20 text-green-300 border-green-500/30` | |

Gradient placeholder per tipe konten (dipakai `ImageCard` saat tak ada foto):
`Produk` → `from-green-500 to-emerald-600` (📦) · `Tempat/SME` → `from-orange-400 to-red-500` (🏪) · `Artikel` → `from-slate-500 to-gray-600` (📰). Untuk **Activity** gunakan gradient baru yang selaras, mis. DO `from-teal-500 to-cyan-600` (🥾), LEARN `from-indigo-500 to-purple-600` (🎓).

---

## 3. Tipografi & Ikon

- Judul section: `text-4xl font-bold` (putih di tema gelap, `text-gray-900` di panel terang).
- Judul hero: `text-5xl`–`text-7xl font-bold`, sering pakai gradient teks: `bg-gradient-to-r from-white via-green-200 to-blue-200 bg-clip-text text-transparent`.
- Judul kartu: `text-xl font-bold`, hover `group-hover:text-green-300`.
- Body: `leading-relaxed`, potong teks dengan `line-clamp-1/2/3`.
- **Ikon = emoji** (🏞️ 🏪 📍 🛍️ 📖 📸 📞 🗺️ ⭐). Konsisten dengan seluruh app; jangan tambah icon library.

---

## 4. Layout & Spacing

- Kontainer: `container mx-auto px-6` (footer pakai `px-4 md:px-6`).
- Jarak antar-section: `py-20`.
- Grid kartu: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8` (produk kadang `xl:grid-cols-4`).
- Sudut: kartu `rounded-2xl`, gambar dalam kartu `rounded-xl`, pill/badge `rounded-full`.
- Header fixed tinggi ~ `py-4`; beri ruang atas pada hero (min-h-screen) agar tak tertutup.

---

## 5. Komponen Wajib Pakai Ulang

### `MainLayout` (`Layouts/MainLayout.jsx`)
Bungkus SEMUA halaman village. Menyediakan header (nav + branding desa), footer, `<Head>`.
- Navigasi didefinisikan di `getNavigationItems()` — **tambah menu baru di sini** (mis. Activities). Ikuti bentuk `{ name, href, icon }`.
- Sadar-desa: membaca `village` dari `usePage().props`.

### `SectionHeader` (`Components/SectionHeader.jsx`)
Judul section standar + garis gradient animasi. Props: `title`, `subtitle`, `count`, `countLabel`, `gradientColor`, `textAlign`.

### `BaseCard` (`Components/Cards/BaseCard.jsx`)
Kartu glass dasar + animasi masuk (in-view) + hover lift. Props: `href`, `index` (untuk stagger delay), `className`, `hoverEffects`. **Semua kartu baru harus dibangun di atas ini.**

### `ImageCard` (`Components/Cards/ImageCard.jsx`)
Bagian gambar kartu: `imageUrl`, `title`, `badges[]`, `placeholderIcon`, `placeholderGradient`, `aspectRatio`. Menangani fallback saat foto kosong.

### Kartu domain (contoh: `ProductCard`, `PlaceCard`, `ArticleCard`)
Pola: `BaseCard` (href+index) → `ImageCard` (badges) → blok `p-6` berisi kategori pill, judul, deskripsi `line-clamp`, footer aksi ("View Details →"). **`ActivityCard` baru mengikuti pola persis ini.**

### `FilterControls` & `Pagination`
Dipakai di semua halaman Index untuk search/filter/sort dan navigasi halaman. Pakai ulang, jangan bikin sendiri.

### `MediaBackground`
Latar video/audio per konteks di halaman immersive. Props a.l. `context`, `village`, `enableControls`, `blur`, `fallbackVideo`, `fallbackAudio`.

---

## 6. Animasi (Framer Motion) — Konvensi

- **Masuk saat scroll:** `initial={{opacity:0, y:50}}` → `whileInView`/`animate {opacity:1, y:0}`, `transition={{duration:0.6–1}}`, `viewport={{once:true}}`.
- **Stagger daftar:** `delay: index * 0.1`.
- **Hover kartu:** `whileHover={{ y:-10, scale:1.02 }}` (via `BaseCard`).
- **In-view trigger:** `useInView({ threshold:0.1, triggerOnce:true })`.
- **Parallax hero:** `useScroll` + `useTransform(scrollY, [0,800], [0,-200])`.
- Hormati preferensi minim: jangan animasi berlebihan di teks panjang.

---

## 7. Format & Lokalisasi

- **Mata uang:** `new Intl.NumberFormat("id-ID").format(price)` → tampil `Rp 250.000`. Selalu pakai ini untuk harga.
- **Tanggal:** `toLocaleDateString(...)` (existing memakai locale "en-US"; untuk konten baru boleh "id-ID").
- **Catatan bahasa:** label UI existing masih Inggris (Places, Businesses, View Details). Untuk fitur baru, ikuti gaya sekitarnya agar konsisten; migrasi ke Indonesia menyeluruh adalah pekerjaan terpisah — jangan campur setengah-setengah dalam satu section.

---

## 8. Checklist Membuat Halaman/Section Baru (mis. Activities)

- [ ] Bungkus `MainLayout`, set `<Head>` judul.
- [ ] Index: `MediaBackground` + `SectionHeader` + `FilterControls` + grid `ActivityCard` + `Pagination`.
- [ ] Kartu dibangun dari `BaseCard` + `ImageCard`; sediakan `placeholderIcon`/`placeholderGradient`.
- [ ] Section homepage: **conditional render** (`{items?.length > 0 && ...}`), sisipkan mengikuti urutan section existing.
- [ ] Tambah item nav di `MainLayout.getNavigationItems()`.
- [ ] Warna aksen hijau→biru; sudut `rounded-2xl`; jarak `py-20`; `container mx-auto px-6`.
- [ ] Animasi ikuti konvensi §6; harga pakai format `id-ID`.
- [ ] Uji tampilan saat data kosong (section hilang mulus, bukan blok kosong).
