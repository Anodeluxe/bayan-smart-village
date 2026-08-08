# RENCANA FITUR: Bulk CSV Importer — Katalog Wisata Senaru

> Dokumen pengikat untuk implementasi **Importer CSV massal**. Baca penuh sebelum menulis kode.
> Pola & aturan mengikuti `ACTIVITY_FEATURE_PLAN.md` dan `DESIGN_SYSTEM.md`.
>
> **STATUS: ✅ SELESAI (4 dari 4 importer) — review 2026-07-07.** Place, SME, Offer & Activity semua selesai + terverifikasi via test terkontrol. Sisa: 1× test import via UI + setup Supervisor worker (operasional). Lihat **Bagian 10**.

---

## 1. Konteks & Temuan Kunci

- Proyek multi-tenant Laravel 12 + **Filament v3.3.30** + React/Inertia. Dibedakan `village_id`.
- **Tujuan:** tim pariwisata isi spreadsheet → export CSV → upload di admin → data masuk massal (puluhan record dalam hitungan menit, bukan input satu-satu).
- **TEMUAN PENTING:** tabel `imports`, `exports`, `failed_import_rows` yang sudah ter-migrate adalah **skema bawaan fitur Import Filament v3** (kolom `importer`, `processed_rows`, `total_rows`, `successful_rows`, dan `failed_import_rows(data, validation_error)`). Belum ada satu pun `Importer` class.
  → **Jangan bangun sistem import dari nol.** Pakai fitur **native Filament Import** (`Importer` classes + `ImportAction`). Mesin upload/antrian/progress/baris-gagal/notifikasi sudah disediakan Filament. Kita hanya menulis "resep" per model.

---

## 2. Scope

Buat 4 Importer + pasang `ImportAction` di resource masing-masing:

| Importer | Resource | Model |
|---|---|---|
| `PlaceImporter` | `PlaceResource` | `Place` |
| `SmeImporter` | `SmeResource` | `Sme` |
| `OfferImporter` | `OfferResource` | `Offer` |
| `ActivityImporter` | `ActivityResource` | `Activity` |

**Urutan import WAJIB** (karena relasi by-name): **Place → SME → Offer → Activity.** Category & Community diasumsikan sudah dibuat manual (prasyarat P1).

---

## 3. Keputusan: FOTO pakai OPSI B (URL publik)

Foto **tidak** diupload via CSV. Kolom foto berisi **URL publik** (Google Drive/CDN/link langsung). Importer menyimpan string URL apa adanya ke kolom `image_url`/`primary_image_url` atau membuat record galeri berisi URL.

- Konsisten dengan `HasImageUrls` yang sudah menerima URL http/https apa adanya (tidak dikonversi).
- Konsekuensi spreadsheet: kolom foto diisi **link publik**, bukan sekadar nama file. Pastikan link dapat diakses publik (bukan "restricted").
- Validasi importer: kolom foto harus `url` bila diisi (boleh kosong).
- **Catatan Google Drive:** link "share" biasa bukan link gambar langsung. Sediakan panduan konversi ke format direct-view untuk tim pariwisata (di dokumen pendataan, bukan di sini), atau anjurkan hosting yang memberi URL gambar langsung.

---

## 4. Aturan Multi-Tenant & Resolusi Relasi (WAJIB)

1. **`village_id` ditetapkan importer, bukan dari CSV.** Ambil dari `Auth::user()->village_id` (village_admin). Untuk `super_admin` (tanpa village_id), sediakan opsi memilih desa target di `ImportAction` form (atau wajibkan kolom `village` + validasi). Jangan pernah percaya CSV menentukan desa tanpa otorisasi.
2. **Resolusi relasi by-name, di-scope `village_id`.** Kolom seperti "Milik UMKM" / "Terjadi di Tempat" berisi *nama* → cari `id` dalam scope desa tersebut. Nama tempat/UMKM/kategori unik per desa.
3. **Nama tidak ketemu = baris gagal**, bukan bikin record baru diam-diam. Catat ke `failed_import_rows` dengan pesan jelas ("Tempat 'X' tidak ditemukan di desa ini").
4. **Dedupe via slug per-village** (semua model punya unique `[village_id, slug]` atau setara). Putuskan perilaku: lewati duplikat atau update. **Default: buat baru; jika slug bentrok, tandai gagal** (aman, hindari overwrite tak sengaja). Opsi upsert bisa jadi enhancement.

---

## 5. Spesifikasi Kolom per Importer

> Kolom mengikuti tab spreadsheet yang sudah disepakati. Field relasi = by-name. Field array/multi-nilai = dipisah `;`.

### 5.1 PlaceImporter → `Place`
| Kolom CSV | Target | Catatan |
|---|---|---|
| Nama Tempat | `name` | required |
| Kategori | `category_id` | by-name, scope village, tipe `service` |
| Deskripsi | `description` | |
| Alamat | `address` | |
| Koordinat GPS | `latitude`,`longitude` | pecah "lat, long" → 2 kolom |
| Kontak Pengelola | `phone_number` | |
| Jam Buka / Harga Tiket / Fasilitas | `custom_fields` (json) | gabung jadi objek; Fasilitas dipisah `;` → array |
| Foto Utama (URL) | `image_url` | **Opsi B: URL**; validasi `url` |
| Foto Galeri (URL, `;`) | → buat `Image` records | tiap URL jadi 1 `images` row (place_id, village_id) |

### 5.2 SmeImporter → `Sme`
| Kolom CSV | Target | Catatan |
|---|---|---|
| Nama Usaha | `name` | required |
| Community/Kelompok | `community_id` | by-name, scope village, **required** |
| Jenis (Produk/Jasa) | `type` | map: Produk→`product`, Jasa→`service` |
| Nama Pemilik | `owner_name` | |
| Deskripsi | `description` | |
| Kontak (WA) | `contact_phone` | |
| Email | `contact_email` | |
| Jam Operasional | `business_hours` (json) | boleh teks dibungkus |
| Lokasi/Tempat Terkait | `place_id` | by-name (opsional) |
| Logo/Foto (URL) | `logo_url` | Opsi B: URL |

### 5.3 OfferImporter → `Offer` (paling kompleks)
| Kolom CSV | Target | Catatan |
|---|---|---|
| Nama Produk | `name` | required |
| Milik UMKM | `sme_id` | by-name, scope village, **required** |
| Kategori | `category_id` | by-name, tipe `product` |
| Harga | `price` | numeric |
| Satuan Harga | `price_unit` | |
| Ringkasan | `short_description` | |
| Deskripsi | `description` | |
| Foto Utama (URL) | `primary_image_url` | Opsi B: URL |
| Foto Tambahan (URL, `;`) | → `OfferImage` records | tiap URL jadi 1 row (afterSave) |
| Tag (`;`) | → `OfferTag` + pivot | `firstOrCreate` per village + attach (afterSave) |
| Link Shopee/Tokopedia/TikTok/WA/Instagram | → `OfferEcommerceLink` records | tiap kolom terisi jadi 1 link (platform, url) (afterSave) |
| Ketersediaan | `availability` | map ke enum yang dipakai |
| Bahan / Keunggulan (`;`) | `materials`/`features` (json) | array |
| Tampilkan di Homepage | `is_featured` | Ya/Tidak → bool |

> Relasi multi-nilai (gallery, tags, ecommerce) **tidak** bisa jadi kolom Importer biasa → tangani di `afterSave()` importer: parse kolom mentah, buat/attach record terkait.

### 5.4 ActivityImporter → `Activity`
| Kolom CSV | Target | Catatan |
|---|---|---|
| Tipe (DO/LEARN) | `type` | map ke `do`/`learn` |
| Nama Aktivitas | `name` | required |
| Ringkasan | `short_description` | |
| Deskripsi Lengkap | `description` | required |
| Terjadi di Tempat | `place_id` | by-name (opsional) |
| Vendor/Penyelenggara | `sme_id` | by-name (opsional) |
| Highlights (`;`) | `highlights` (json array) | |
| Durasi | `duration` | |
| Waktu Terbaik | `best_time` | |
| Yang Perlu Dibawa (`;`) | `what_to_bring` (json array) | |
| Foto (URL) | `image_url` | Opsi B: URL |
| Tampilkan di Homepage | `is_featured` | Ya/Tidak → bool |

---

## 6. Pendekatan Teknis (Filament native)

- Generate: `php artisan make:filament-importer PlaceImporter --model=Place` (dst untuk 4 model).
- Definisikan `getColumns()` dengan `ImportColumn::make(...)` — pakai `->requiredMapping()`, `->rules([...])`, `->castStateUsing()` untuk transform (mis. "Produk"→"product", pecah `;`, parse koordinat).
- Override `resolveRecord()`: set `village_id`, resolusi relasi by-name (helper cari `id` dalam scope village), dedupe slug.
- Multi-nilai relasi (Offer gallery/tags/ecommerce) di `afterSave()`.
- Pasang `ImportAction::make()->importer(XxxImporter::class)` di `getHeaderActions()`/table header tiap resource.
- Batasi akses import sesuai role (village_admin hanya desanya; village_id dari user).
- Manfaatkan `failed_import_rows` bawaan untuk laporan baris gagal + unduhan CSV gagal (disediakan Filament).

---

## 7. Edge Cases & Validasi
- Kolom relasi kosong yang wajib (Community di SME) → baris gagal.
- Nama relasi tidak match persis (spasi/kapital) → gagal dengan pesan; sarankan pencocokan case-insensitive + trim untuk memperingan.
- URL foto tidak valid → validasi `url`; kosong = boleh.
- Angka harga dengan pemisah ribuan ("250.000") → bersihkan sebelum cast numeric.
- Enum (type, availability) di luar daftar → gagal dengan pesan.
- Import ulang file sama → dedupe slug mencegah dobel (sesuai keputusan Bagian 4).

---

## 8. Checklist Implementasi
- [ ] `PlaceImporter` + `ImportAction` di `PlaceResource` + test 1 CSV kecil
- [ ] `SmeImporter` + `ImportAction` di `SmeResource`
- [ ] `OfferImporter` (+ afterSave: gallery/tags/ecommerce) + `ImportAction` di `OfferResource`
- [ ] `ActivityImporter` + `ImportAction` di `ActivityResource`
- [ ] Helper resolusi relasi by-name scoped village (shared trait/util)
- [ ] Penetapan `village_id` dari user + opsi desa untuk super_admin
- [ ] Uji multi-tenant: import untuk Senaru tidak bocor ke desa lain
- [ ] Uji baris gagal muncul di `failed_import_rows` dengan pesan jelas
- [ ] Verifikasi: Bayan tidak terpengaruh

---

## 9. Konteks Roadmap
Bagian dari pengembangan katalog Senaru. **Dibangun setelah semua model final** — dan model `Activity` SUDAH final (lihat `ACTIVITY_FEATURE_PLAN.md`), jadi importer **wajib mencakup `activities`** (sudah termasuk di Scope Bagian 2). Independen dari Daya Tarik. Lihat `ACTIVITY_FEATURE_PLAN.md` Bagian 7 untuk peta roadmap penuh.

---

## 10. Status Implementasi & Hasil Review (2026-07-07)

Dikerjakan di server, direview & ditest via SSH. **Keempat importer (Place, SME, Offer, Activity) SELESAI & terverifikasi.** (Diperbarui bertahap 2026-07-07 seiring Offer lalu Activity ditambahkan.)

### 10.1 Selesai & terverifikasi
- ✅ **Trait bersama `App\Filament\Imports\Concerns\ImportsForVillage`** — kualitas tinggi:
  - Queue terisolasi (`getJobQueue()` → `'imports'`).
  - `resolveVillageId()`: `village_id` dari user login; untuk super_admin ada opsi "Desa Target" (`villageTargetFormComponents()`); gagal jelas bila tak dipilih.
  - `resolveByName()`: pencocokan **case-insensitive + trim** (`LOWER(TRIM(name))`), di-scope via callback, `RowImportFailedException` dengan pesan Indonesia bila tak ketemu.
- ✅ **`PlaceImporter`** — kolom sesuai spreadsheet (+`->guess()` auto-map, contoh, rules), kategori by-name (scope service), dedupe slug per-village, parse koordinat, `custom_fields` (Jam Buka/Harga Tiket/Fasilitas), galeri URL → record `Image` di `afterSave()` (Opsi B). Notifikasi selesai + hitung baris gagal.
- ✅ **`SmeImporter`** — community by-name (**wajib**, scope village), place by-name (opsional), `mapType()` Produk→product / Jasa→service (gagal bila lain), dedupe slug per-community, parse `business_hours`, logo URL.
- ✅ **`OfferImporter`** (19 kolom) — sme by-name (scope via `community.village_id`), category by-name (tipe product), dedupe slug per-sme. `resolveRecord`: `parsePrice()` (bersihkan "Rp"/ribuan → float), `mapAvailability()` (label ID → enum), `toBool()`, materials/features json. `afterSave`: galeri→`OfferImage`, tags→`OfferTag` firstOrCreate+attach (dedup + `usage_count`), link e-commerce per-platform→`OfferEcommerceLink`. **Skema diverifikasi benar:** kolom `product_url` & `is_active` (bukan `url`/`is_verified`), enum `availability` = `available/out_of_stock/seasonal/on_demand`, `OfferImage` tanpa kolom `type`.
- ✅ **`ActivityImporter`** (12 kolom) — `type` DO/LEARN via `mapType()`, place & sme by-name (**opsional**, scope village), highlights & what_to_bring array `;` → json, foto URL, dedupe slug per-village (set eksplisit agar `HasSlug` tak regenerasi). **Catatan:** importer & spreadsheet Tab AKTIVITAS sengaja **tanpa kolom kategori** — meski model/form admin mendukung `category_id` (opsional). Kategori aktivitas, bila diperlukan, ditambahkan lewat admin edit setelah import.
- ✅ `toBool()` didefinisikan di trait `ImportsForVillage` → dipakai bersama semua importer (bukan duplikasi).
- ✅ `ImportAction` terpasang di keempat List page (`ListPlaces`, `ListSmes`, `ListOffers`, `ListActivities`) dengan `->visible()` role (super/village admin).
- ✅ **Worker queue `imports` sedang berjalan** (`queue:work database --queue=imports`).

### 10.2 Hasil test
| Cek | Hasil |
|---|---|
| PHP lint (3 file) | ✅ bersih |
| Class load + getColumns (Place 11, SME 10) | ✅ |
| **Test logika end-to-end PlaceImporter** (1 baris → Senaru → hapus) | ✅ village_id benar, kategori ter-resolve **meski nama DB berspasi & input ber-case beda** (trim+lower terbukti), koordinat ter-parse, `custom_fields` benar, 2 galeri Image dibuat, cleanup bersih |
| **Test logika end-to-end OfferImporter** (1 baris → desa uji → hapus) | ✅ sme & category ter-resolve (input spasi/UPPERCASE), harga "Rp 25.000"→`25000`, "Musiman"→`seasonal`, "Ya"→`true`, materials json, 2 `OfferImage`, 2 `OfferEcommerceLink` (shopee+whatsapp), 2 tag ter-attach (dedup dari 3 input), cleanup bersih |
| **Test logika end-to-end ActivityImporter** (1 baris → Senaru → hapus) | ✅ village_id Senaru, "LEARN"→`learn`, place_id ter-resolve (opsional, trim+lower), sme kosong→`null`, "Ya"→`true`, highlights & what_to_bring json array, slug ter-generate, cleanup bersih |
| Integritas DB | ✅ utuh (places 33, smes 503); `failed_import_rows`/`imports` = 0 |

### 10.3 Sisa pekerjaan (bukan kode importer)
- ✅ ~~`OfferImporter`~~ & ~~`ActivityImporter`~~ — **SELESAI & terverifikasi** (lihat 10.1/10.2). Keempat importer lengkap.
- ⬜ **Test UI nyata** — belum ada import dijalankan lewat browser (`imports`=0). Logika inti keempat importer sudah terbukti via test terkontrol, tapi alur end-to-end upload CSV → antrean → notifikasi → berkas baris-gagal sebaiknya diuji sekali via UI dengan CSV kecil per model.

### 10.4 Catatan operasional (penting)
- ⚠️ **Worker `imports` = proses manual, TIDAK di-supervisor** (`/etc/supervisor/conf.d/` kosong). Bila server reboot / proses mati, import berhenti diproses tanpa auto-restart. **Rekomendasi:** buat konfigurasi Supervisor untuk `queue:work --queue=imports` (dan queue `default` bila belum) agar persisten. Sertakan dalam langkah deploy.
- ⬜ **Commit ke git** — folder `app/Filament/Imports/` + perubahan List pages masih uncommitted, menumpuk dengan Activity & Daya Tarik.

### 10.5 Rekomendasi lanjutan
Kode importer P2 **sudah lengkap (4/4)**. Untuk menuntaskan sepenuhnya: (1) lakukan 1× test import via UI dengan CSV kecil per model (verifikasi alur antrean + notifikasi + berkas baris-gagal); (2) setup Supervisor untuk worker `imports` (10.4); (3) commit semua ke git. Urutan import saat pengisian data tetap: **Place → SME → Offer → Activity.**
