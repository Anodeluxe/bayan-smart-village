# RENCANA FITUR: Activity (DO & LEARN) — Katalog Wisata Senaru

> Dokumen pengikat untuk implementasi fitur `Activity`. Baca ini penuh sebelum menulis kode.
> Semua keputusan di sini sudah difinalkan bersama pemilik proyek. Jangan mengubah scope tanpa konfirmasi.
>
> **STATUS: ✅ IMPLEMENTASI SELESAI & TERVERIFIKASI (review 2026-07-07).** Lihat **Bagian 8** untuk hasil review, test, revisi minor, dan hal yang belum dikerjakan.

---

## 1. Konteks Proyek

- **Bayan Smart Village** — aplikasi **multi-tenant** Laravel 12 + React 19 + Inertia.js + Filament (admin).
- Setiap desa = subdomain (`{desa}.kecamatanbayan.id`), berbagi **satu codebase + satu database**. Pembeda antar-desa adalah kolom **`village_id`** pada tiap baris data.
- Desa aktif saat ini: **Bayan** dan **Senaru**. Fitur ini dikerjakan untuk kebutuhan katalog wisata **Senaru**, tapi karena multi-tenant, kemampuannya otomatis tersedia untuk semua desa.
- Admin: **satu panel Filament** di domain utama, dibatasi per desa lewat role (`super_admin`, `village_admin`, `community_admin`, `sme_admin`) + trait `HasVillageScope`.

### Peta konten katalog (kesepakatan dengan tim pariwisata)
| Kebutuhan | Sifat | Model | Status |
|---|---|---|---|
| **SEE** (tempat wisata) | lokasi fisik | `Place` (ADA) | pakai apa adanya |
| **DO** (aktivitas) | **informatif** | `Activity` (BARU) | **dibangun di fitur ini** |
| **LEARN** (kegiatan/workshop) | **informatif** | `Activity` type=learn (BARU) | **dibangun di fitur ini** |
| **BUY** (produk UMKM) | transaksional | `Offer` (ADA) | pakai apa adanya |
| **Daya Tarik** | highlight naratif | `village.settings` (JSON) | fitur terpisah (belum) |
| **UMKM / Vendor** | entitas usaha | `Sme` (ADA) | pakai apa adanya |

DO & LEARN **digabung dalam satu model `Activity`**, dibedakan field `type` (`do`/`learn`), karena strukturnya identik. **Murni informatif** — tanpa harga-dibayar, kuota, atau booking.

---

## 2. Aturan Multi-Tenant (WAJIB dipatuhi)

1. **Additive only.** Migration hanya `CREATE TABLE activities`. **Dilarang `ALTER`/mengubah tabel lama.** Data & tampilan Bayan tidak boleh berubah.
2. **Scope ke `village_id`.** Pola existing: scoping dilakukan **eksplisit di controller** (`where('village_id', ...)` / `whereHas('sme.community', ...)`, lihat `VillagePageController`) — kebanyakan model TIDAK memakai trait scope otomatis. Trait `HasVillageScope` hanya menyediakan helper opsional (`scopeForVillage`, `scopeActiveVillage`), bukan global scope. Query FE/admin harus selalu tersaring per desa.
3. **Conditional rendering di FE.** Semua section baru HANYA muncul bila ada data, mengikuti pola existing:
   ```jsx
   {activities && activities.length > 0 && ( <section> ... </section> )}
   ```
   Desa tanpa data Activity (mis. Bayan) tidak menampilkan section apa pun → tampilannya tetap seperti sekarang.
4. **Uji di kedua desa** setelah implementasi: pastikan Senaru dapat fitur, Bayan tidak berubah.

---

## 3. Spesifikasi Model `Activity` (FINAL)

Ikuti konvensi model lain: `HasUuids`, `HasFactory`, `HasSlug`, `HasImageUrls`. (`HasVillageScope` opsional — hanya jika ingin memakai helper `scopeForVillage`; model existing umumnya tidak memakainya dan scoping dilakukan di controller.)

### Tabel: `svnv_000020_create_activities_table`

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | uuid PK | — | |
| `village_id` | uuid FK → villages | ❌ wajib | cascade on delete |
| `place_id` | uuid FK → places | ✅ nullable | on delete set null |
| `sme_id` | uuid FK → smes | ✅ nullable | penyelenggara; on delete set null |
| `category_id` | uuid FK → categories | ✅ nullable | on delete set null |
| `type` | enum(`do`,`learn`) | ❌ wajib | pembeda DO/LEARN |
| `name` | string | ❌ wajib | |
| `slug` | string | ❌ | auto dari name (HasSlug); unik per village |
| `short_description` | string | ✅ | 1 kalimat untuk kartu |
| `description` | text | ❌ wajib | narasi informatif |
| `image_url` | string | ✅ | foto utama |
| `highlights` | json (array) | ✅ | poin daya tarik |
| `duration` | string | ✅ | mis. "± 3 jam" |
| `best_time` | string | ✅ | mis. "Pagi hari, musim kemarau" |
| `what_to_bring` | json (array) | ✅ | daftar perlengkapan |
| `is_featured` | boolean | ✅ default false | tampil di homepage |
| `is_active` | boolean | ❌ default true | |
| `sort_order` | integer | ✅ default 0 | |
| `timestamps` | | | |

> **DIHAPUS dari desain (jangan tambahkan):** `price_info`, `difficulty`. Model harus murni informatif.

### Casts
`highlights` => array, `what_to_bring` => array, `is_featured` => boolean, `is_active` => boolean.

### Relasi (BelongsTo)
`village()`, `place()`, `sme()`, `category()`.
Tambahkan `hasMany(Activity::class)` di model `Village`, `Place`, `Sme` (opsional tapi dianjurkan).

### Scopes
`scopeDo`, `scopeLearn`, `scopeActive`, `scopeFeatured`.

### Penting: penyelenggara = dropdown, bukan input bebas
`sme_id` diisi lewat `Select::make('sme_id')->relationship('sme','name')` (pola sama dengan `OfferResource`). Konsekuensi urutan input: **SME harus ada dulu** sebelum Activity. Sama untuk `place_id` (Place) dan `category_id` (Category, tipe `service`).

---

## 4. Checklist Implementasi

### Backend
- [ ] Migration `svnv_000020_create_activities_table` (additive, FK dengan `nullOnDelete`/`cascadeOnDelete` sesuai tabel di atas)
- [ ] Model `app/Models/Activity.php` (traits, fillable, casts, relasi, scopes)
- [ ] Tambah relasi `activities()` di `Village`, `Place`, `Sme`
- [ ] Factory + seeder ringan (opsional, untuk test lokal Senaru saja)

### Admin (Filament)
- [ ] `ActivityResource` — form: type (radio do/learn), name, short_description, description (textarea), image (upload), place_id (Select relationship), sme_id (Select relationship), category_id (Select relationship, filter type=service), highlights (Repeater/TagsInput), duration, best_time, what_to_bring (Repeater/TagsInput), is_featured (toggle), is_active (toggle), sort_order
- [ ] Terapkan scoping desa konsisten dengan resource lain (eksplisit `village_id` + role)
- [ ] Table: kolom name, type badge, place, sme, is_featured, is_active; filter by type

### Routes + Controller (mengikuti pola `VillagePageController`)
- [ ] Route subdomain: `/activities` (index) & `/activities/{slug}` (show), + salin ke blok custom-domain (lihat `routes/web.php` bagian custom domain)
- [ ] Method `activities()` & `activityShow()` di `VillagePageController` (scope `village_id`, `is_active`, eager-load place/sme/category)
- [ ] Kirim juga `featuredActivities` (DO & LEARN, `is_featured`) dari method `home()` untuk section homepage

### Frontend (React/Inertia) — lihat DESIGN_SYSTEM.md
- [ ] `resources/js/Pages/Village/Activities/Index.jsx` — grid + filter (type DO/LEARN, kategori, search), pakai `SectionHeader`, `FilterControls`, `Pagination`, `MediaBackground`
- [ ] `resources/js/Pages/Village/Activities/Show.jsx` — hero + deskripsi + highlights + info (durasi/waktu/bawaan) + tombol "Lihat lokasi" (place) & "Hubungi penyelenggara" (sme)
- [ ] Komponen `Cards/ActivityCard.jsx` (pakai `BaseCard` + `ImageCard`, placeholder icon 🥾 DO / 🎓 LEARN)
- [ ] Section DO/LEARN di `Home.jsx` (conditional rendering; sisipkan setelah Hero, sebelum Tourism Services — sekitar baris 406)
- [ ] Tambah item nav "Activities" di `MainLayout.jsx` → `getNavigationItems()` (icon 🥾). Pertimbangkan menampilkan hanya bila desa punya activity.

### Verifikasi
- [ ] `php artisan migrate` sukses; tabel lama utuh
- [ ] Senaru: menu & section muncul saat ada data
- [ ] Bayan: tidak ada perubahan tampilan (data kosong → section hilang)
- [ ] Slug auto-generate; dropdown place/sme/category berisi data desa yang benar

---

## 5. Ketergantungan Data (relevan untuk form, validasi & importer)

Bagian ini murni catatan teknis untuk developer — panduan pendataan lengkap untuk tim pariwisata ada di dokumen terpisah, bukan di sini.

**Field relasi wajib menunjuk record yang sudah ada** (dropdown, bukan input bebas): `place_id` → Place, `sme_id` → Sme, `category_id` → Category (tipe `service`). Implikasi teknis:
- Form Filament & importer harus memvalidasi bahwa entitas acuan sudah ada.
- Urutan pembuatan data: **Community & Category → Place → Sme → (Offer) → Activity.** Activity dibuat paling akhir karena bergantung pada Place & Sme.
- Untuk seeder/importer, resolusi relasi dilakukan by-name dalam scope `village_id` (nama tempat/vendor unik per desa).

Semua field relasi bersifat **nullable** kecuali `village_id` — Activity tetap valid tanpa place/sme/category.

---

## 6. Catatan Penyimpanan Media (agar tidak keliru)
- File foto **tidak** disimpan di database. Yang disimpan hanya **path/URL** (kolom `image_url`).
- Upload lewat admin → file fisik ke `storage/app/public/` (disk `public`), nama file diganti otomatis (timestamp+random).
- `HasImageUrls` juga menerima URL eksternal penuh (http/https) apa adanya — berguna bila foto dihosting di Drive/CDN.

---

## 7. Konteks Roadmap (di mana fitur ini berada)

Fitur Activity adalah **satu bagian** dari rencana pengembangan katalog wisata Senaru. Urutan pengerjaan yang disepakati (sudah disesuaikan):

```
1. Setup struktur (no-code): Community & Category            ← prasyarat data
2. Activity (DO/LEARN)  ← DOKUMEN INI, dikerjakan lebih dulu
3. CSV Importer (bulk input)  ← harus mencakup tabel `activities`
4. Daya Tarik homepage (via village.settings)
5. Pembedaan visual Vendor jasa vs UMKM produk (opsional, cakupan menyempit)
```

**Catatan lintas-fitur yang WAJIB diperhatikan:**
- **CSV Importer dibangun SETELAH Activity**, dan cakupannya **harus sudah termasuk model `Activity`**. Jangan bangun importer yang hanya mencakup Place/Sme/Offer lalu harus ditambal untuk Activity. Resolusi relasi importer mengikuti aturan Bagian 5 (by-name dalam scope `village_id`).
- **Pembedaan Vendor vs UMKM (poin 5)** sebagian sudah tertangani oleh Activity: vendor jasa (`sme.type = service`) kini tampil sebagai penyelenggara aktivitas. Poin 5 tersisa hanya untuk vendor jasa yang TIDAK terikat aktivitas (homestay, rental, transport). Prioritas rendah/opsional.
- **Daya Tarik** berdiri sendiri, tidak bergantung pada Activity. Boleh dikerjakan kapan saja.

Dokumen ini tetap fokus pada implementasi Activity; bagian ini hanya memberi konteks agar keputusan implementasi tidak bertabrakan dengan fitur lain.

---

## 8. Status Implementasi & Hasil Review (2026-07-07)

Dikerjakan langsung di server (`/var/www/bayan-smart-village`). Direview & ditest via SSH. **Kesimpulan: fitur lengkap, berfungsi, dan aman multi-tenant.**

### 8.1 Realisasi checklist (terverifikasi ADA & benar)
- ✅ Migration `svnv_000020_create_activities_table` — additive only, FK `nullOnDelete`, slug unik per-village, index lengkap. **Sudah `migrate` (status: Ran).**
- ✅ Model `Activity` — semua trait, casts array, relasi, scopes (`do/learn/active/featured`), override `slugExists` scoped per-village, mutator JSON meniru `Offer`.
- ✅ Relasi `activities()` di `Village`, `Place`, `Sme`.
- ✅ Filament `ActivityResource` (+ 4 Pages) — scoping ketat: `getEloquentQuery()` filter `village_id`, dropdown `category/place/sme` difilter per-village. Form: Radio `type`, FileUpload gambar, `TagsInput` untuk highlights & what_to_bring, Toggle featured/active.
- ✅ Routes `/activities` & `/activities/{slug}` — subdomain **dan** custom domain.
- ✅ `VillagePageController`: `activities()`, `activityShow()`, + `featuredActivities` di `home()`. Scoping `village_id` eksplisit, eager-load benar, filter search/type/category, label sudah Bahasa Indonesia.
- ✅ FE: `ActivityCard` (gradient DO teal→cyan, LEARN indigo→purple; pakai `BaseCard`+`ImageCard`), `Activities/Index.jsx` & `Show.jsx` (pakai penuh `MainLayout/MediaBackground/FilterControls/SectionHeader/Pagination`), section di `Home.jsx` (conditional render), nav di `MainLayout`.
- ✅ **Bonus di luar rencana:** nav "Activities" hanya muncul bila desa punya aktivitas — via `Inertia::share('villageHasActivities')` di `AppServiceProvider` (efisien, pakai `exists()`).
- ✅ Frontend sudah di-build (`public/build/assets/ActivityCard-*.js`, current).

### 8.2 Hasil test fungsional (via curl, Host header per subdomain)
| Skenario | Hasil |
|---|---|
| Senaru `/activities` (ada data) | HTTP 200, konten tampil, tanpa exception |
| Senaru `/activities/{slug}` (Show) | HTTP 200, tanpa exception |
| Senaru Home | HTTP 200, section aktivitas ter-render |
| Bayan Home (kosong) | HTTP 200, tanpa error, **nav TIDAK menampilkan Activities** |
| Bayan `/activities` (kosong) | HTTP 200, empty state (tidak crash) |
| Integritas DB | Tabel lama utuh (550 villages, 33 places, 401 offers); tabel `activities` baru |

→ **Isolasi multi-tenant terkonfirmasi:** Senaru dapat fitur, Bayan tidak berubah.

### 8.3 Revisi minor / catatan (tidak memblokir)
- **Campur bahasa:** `ActivityCard` memakai "View Details →" (Inggris), sedangkan label controller sudah Indonesia. Ini **konsisten dengan kartu existing** (`ProductCard` juga "View Details"), jadi bukan regresi — tapi masuk daftar bila nanti ada i18n menyeluruh (lihat `DESIGN_SYSTEM.md` §7).
- **Data uji tertinggal di DB Senaru:** ada 2 aktivitas sample buatan agent — `Trekking Air Terjun Sendang Gile` (DO) & `Workshop Pengolahan Kopi Senaru` (LEARN), keduanya `is_featured` (muncul di homepage). Kontennya realistis. **Keputusan pemilik:** simpan sebagai contoh awal, atau hapus sebelum data asli masuk.

### 8.4 Belum dikerjakan / tindak lanjut
- ⬜ **Commit ke git.** Semua perubahan (20 file, termasuk `docs/`) **masih uncommitted** di server. Perlu di-commit (dan idealnya di-pull ke lokal agar sinkron).
- ⬜ **ActivityFactory / seeder** — belum ada (di rencana memang opsional). Relevan nanti untuk seeding & untuk CSV Importer.
- ⬜ **Roadmap lanjutan** (lihat Bagian 7): CSV Importer (**wajib mencakup tabel `activities`**), Daya Tarik homepage, pembedaan Vendor jasa vs UMKM.
- ⬜ **Sinkronisasi lokal↔server.** Implementasi ada di server; working copy lokal belum tentu memuat file Activity. Samakan sebelum lanjut development.
