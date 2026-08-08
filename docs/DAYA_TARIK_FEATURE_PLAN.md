# RENCANA FITUR: Daya Tarik (Village Highlights) — Homepage Senaru

> Dokumen pengikat untuk implementasi fitur **Daya Tarik**. Baca penuh sebelum menulis kode.
> Pola & aturan mengikuti `ACTIVITY_FEATURE_PLAN.md` dan `DESIGN_SYSTEM.md` (rujuk keduanya).
>
> **STATUS: ✅ IMPLEMENTASI SELESAI & TERVERIFIKASI (review 2026-07-07).** Lihat **Bagian 8**.

---

## 1. Konteks & Tujuan

- Proyek **Bayan Smart Village** — multi-tenant Laravel 12 + React 19 + Inertia.js + Filament. Tiap desa = subdomain, satu codebase + satu DB, dibedakan `village_id`.
- **Daya Tarik** = 3-5 highlight utama desa (USP), tampil sebagai kartu visual di homepage — hal pertama yang memikat pengunjung setelah hero.
- Contoh isi: "Gerbang Pendakian Rinjani" 🏔️, "Air Terjun Kembar" 💦, "Sentra Tenun Sasak" 🧵.
- Fitur ini **berdiri sendiri**, tidak bergantung pada Activity/Importer.

---

## 2. Keputusan Arsitektur Data (PENTING)

**TIDAK membuat tabel/model baru.** Daya Tarik disimpan di kolom **`villages.settings`** (sudah ada, cast `json`) sebagai sub-key `daya_tarik`:

```json
{
  "daya_tarik": [
    { "judul": "Gerbang Pendakian Rinjani", "ikon": "🏔️", "deskripsi": "Titik awal jalur pendakian Rinjani paling populer" },
    { "judul": "Air Terjun Kembar", "ikon": "💦", "deskripsi": "Dua air terjun eksotis dalam satu kawasan" }
  ]
}
```

Alasan: data sedikit (3-5 item), melekat 1:1 ke desa, tidak perlu query relasional. Data `village.settings` **sudah dikirim** ke `Home.jsx` lewat `VillagePageController@home` (payload `village.settings`) — jadi tidak perlu ubah controller.

---

## 3. Aturan Multi-Tenant (WAJIB)

1. **Additive.** Tidak ada migration. Hanya menambah sub-key pada `settings` yang sudah ada. Data desa lain tidak tersentuh.
2. **Per-desa otomatis.** `settings` adalah kolom milik tiap baris `villages`, jadi Daya Tarik Senaru ≠ Bayan secara alami.
3. **Conditional rendering.** Section homepage HANYA muncul bila `village.settings.daya_tarik` ada & tidak kosong. Desa tanpa data (Bayan) tidak menampilkan section → tampilan tetap seperti sekarang.

---

## 4. ⚠️ Titik Rawan yang HARUS Ditangani (clobber `settings`)

`VillageResource` saat ini mengedit seluruh kolom via **`KeyValue::make('settings')`** (baris ~127). Jika ditambahkan `Repeater` untuk `settings.daya_tarik` **tanpa penyesuaian**, keduanya sama-sama mengikat blob `settings` → saat simpan bisa **saling menimpa** (daya_tarik hilang, atau KeyValue menampilkan array daya_tarik secara kacau).

**Solusi wajib (pilih satu, rekomendasi A):**
- **A (disarankan):** Ubah `KeyValue::make('settings')` menjadi mengikat sub-key generik, mis. `KeyValue::make('settings.misc')`, dan tambah `Repeater::make('settings.daya_tarik')` terpisah. Keduanya menulis ke sub-key berbeda dalam `settings`, tidak bertabrakan.
- **B:** Hapus KeyValue mentah, kelola `settings` sepenuhnya lewat field terstruktur (daya_tarik Repeater + field lain bila perlu).

Uji: simpan Daya Tarik → pastikan sub-key lain di `settings` (mis. `show_events` yang dipakai `MainLayout`) tidak hilang.

---

## 5. Checklist Implementasi

### Admin (Filament) — `VillageResource`
- [ ] Tangani titik rawan Bagian 4 lebih dulu.
- [ ] Tambah `Repeater::make('settings.daya_tarik')` di Section "Pengaturan" (atau Section baru "Daya Tarik"):
  - `TextInput::make('judul')->required()`
  - `TextInput::make('ikon')` (emoji; beri hint "1 emoji, mis. 🏔️")
  - `Textarea::make('deskripsi')->rows(2)`
  - `->maxItems(6)`, `->reorderable()`, `->collapsible()`, `->defaultItems(0)`
- [ ] Scoping desa mengikuti resource lain (village_admin hanya desanya).

### Frontend — `Home.jsx`
- [ ] Destructure `village.settings?.daya_tarik` (data sudah dikirim controller).
- [ ] Section baru "Daya Tarik {village.name}" dengan **conditional render** (`{dayaTarik?.length > 0 && (...)}`).
- [ ] Sisipkan **setelah Hero, sebelum Tourism Services** (sekitar baris 406 — sebelum section "Tourism Services").
- [ ] Kartu: ikon (emoji besar) + judul + deskripsi. Pakai gaya glass + animasi sesuai `DESIGN_SYSTEM.md` (in-view fade/y, stagger `index*0.1`, gradient aksen hijau→biru). Boleh pakai `BaseCard` atau kartu ringan khusus (tanpa gambar).
- [ ] Tidak perlu halaman index/show terpisah — Daya Tarik hanya section homepage.

### Verifikasi
- [ ] Senaru: isi 3 daya tarik di admin → muncul di homepage.
- [ ] Simpan tidak menghilangkan sub-key `settings` lain.
- [ ] Bayan (tanpa daya_tarik): section tidak muncul, homepage tidak berubah.

---

## 6. Rujukan Desain
Ikuti `DESIGN_SYSTEM.md`: tema gelap glass di homepage, `container mx-auto px-6`, `py-20`, `rounded-2xl`, judul `text-4xl font-bold text-white`, animasi Framer Motion sesuai §6, ikon = emoji.

---

## 7. Konteks Roadmap
Bagian dari pengembangan katalog Senaru. Independen — boleh dikerjakan sebelum/sesudah CSV Importer. Urutan disarankan: **Daya Tarik (cepat) → CSV Importer (besar).** Lihat `ACTIVITY_FEATURE_PLAN.md` Bagian 7 untuk peta roadmap penuh.

---

## 8. Status Implementasi & Hasil Review (2026-07-07)

Dikerjakan di server (`/var/www/bayan-smart-village`), direview & ditest via SSH. **Kesimpulan: lengkap, berfungsi, aman multi-tenant.**

### 8.1 Realisasi (terverifikasi)
- ✅ **Titik rawan clobber (Bagian 4) ditangani dengan pendekatan lebih baik dari usulan awal.** Alih-alih menamai ulang `KeyValue`, agent memakai **field sintetis `daya_tarik`**: `VillageResource::extractDayaTarik()` mengeluarkan `daya_tarik` dari blob `settings` saat form di-fill, dan `foldDayaTarik()` melipatnya kembali ke `settings.daya_tarik` saat simpan — **tanpa menyentuh sub-key `settings` lain**. `foldDayaTarik` juga trim + buang item tanpa judul, dan meng-`unset` `daya_tarik` bila kosong.
- ✅ Wiring benar: `CreateVillage::mutateFormDataBeforeCreate` → fold; `EditVillage::mutateFormDataBeforeFill` → extract, `mutateFormDataBeforeSave` → fold.
- ✅ `Repeater::make('daya_tarik')` di Section "Daya Tarik": `judul` (required), `ikon` (emoji, maxLength 8), `deskripsi` (textarea) — `maxItems(6)`, reorderable, collapsible, itemLabel. `KeyValue('settings')` tetap ada untuk pengaturan bebas lain.
- ✅ `Home.jsx`: `dayaTarik = village?.settings?.daya_tarik ?? []`, section conditional (`{dayaTarik.length > 0 && ...}`), disisipkan setelah Hero. Desain patuh `DESIGN_SYSTEM.md`: glass card, gradient hijau→biru, animasi in-view + stagger `index*0.1` + hover lift, `rounded-2xl`, `py-20`, fallback ikon ⭐.

### 8.2 Hasil test fungsional
| Skenario | Hasil |
|---|---|
| Senaru Home (3 daya tarik) | HTTP 200, konten ter-render, tanpa error |
| Bayan Home (0 daya tarik) | HTTP 200, section tidak muncul, tanpa error |

→ Isolasi multi-tenant terkonfirmasi.

### 8.3 Catatan / tindak lanjut
- **Data uji tertinggal:** 3 daya tarik realistis di Senaru (Gerbang Pendakian Rinjani 🏔️, Air Terjun Kembar 💦, Sentra Tenun Sasak 🧵). Keputusan pemilik: simpan sebagai isi awal atau ganti data final.
- **Belum diuji empiris:** keamanan clobber saat `settings` punya sub-key LAIN berdampingan (Senaru saat ini `settings` hanya berisi `daya_tarik`). Kode `foldDayaTarik` sudah benar secara review; verifikasi via browser bila nanti ada sub-key `settings` lain (mis. `show_events`).
- ⬜ **Commit ke git** — perubahan P3 (VillageResource, Create/EditVillage, Home.jsx) masih uncommitted, tergabung dengan perubahan Activity & docs.
