<?php

namespace App\Filament\Imports;

use App\Filament\Imports\Concerns\ImportsForVillage;
use App\Models\Category;
use App\Models\Offer;
use App\Models\OfferEcommerceLink;
use App\Models\OfferImage;
use App\Models\OfferTag;
use App\Models\Sme;
use Filament\Actions\Imports\Exceptions\RowImportFailedException;
use Filament\Actions\Imports\ImportColumn;
use Filament\Actions\Imports\Importer;
use Filament\Actions\Imports\Models\Import;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class OfferImporter extends Importer
{
    use ImportsForVillage;

    protected static ?string $model = Offer::class;

    /**
     * Peta kolom link e-commerce → nilai enum platform (offer_ecommerce_links.platform).
     */
    protected const ECOMMERCE_PLATFORMS = [
        'ecom_shopee' => 'shopee',
        'ecom_tokopedia' => 'tokopedia',
        'ecom_tiktok' => 'tiktok_shop',
        'ecom_whatsapp' => 'whatsapp',
        'ecom_instagram' => 'instagram',
    ];

    /**
     * Catatan: Offer tidak punya village_id — desa ditentukan lewat sme→community.village_id.
     * sme_id & category_id WAJIB. Relasi multi-nilai (galeri, tag, link e-commerce) dibuat di afterSave().
     */
    public static function getColumns(): array
    {
        return [
            ImportColumn::make('name')
                ->label('Nama Produk')
                ->requiredMapping()
                ->guess(['nama produk', 'nama', 'name'])
                ->example('Kopi Bubuk Robusta 200g')
                ->rules(['required', 'string', 'max:255']),

            ImportColumn::make('sme')
                ->label('Milik UMKM')
                ->requiredMapping()
                ->guess(['milik umkm', 'umkm', 'sme', 'usaha'])
                ->example('Kopi Senaru')
                ->fillRecordUsing(fn () => null) // → sme_id di resolveRecord()
                ->rules(['required', 'string']),

            ImportColumn::make('category')
                ->label('Kategori')
                ->requiredMapping()
                ->guess(['kategori', 'category'])
                ->example('Makanan & Minuman')
                ->fillRecordUsing(fn () => null) // → category_id (tipe product) di resolveRecord()
                ->rules(['required', 'string']),

            ImportColumn::make('price')
                ->label('Harga')
                ->guess(['harga', 'price'])
                ->example('Rp 25.000')
                ->fillRecordUsing(fn () => null) // dibersihkan → numeric di resolveRecord()
                ->rules(['nullable', 'string']),

            ImportColumn::make('price_unit')
                ->label('Satuan Harga')
                ->guess(['satuan harga', 'satuan', 'price_unit', 'unit'])
                ->example('per bungkus')
                ->rules(['nullable', 'string', 'max:50']),

            ImportColumn::make('short_description')
                ->label('Ringkasan')
                ->guess(['ringkasan', 'short_description', 'ringkas'])
                ->example('Kopi robusta khas lereng Rinjani.')
                ->rules(['nullable', 'string', 'max:500']),

            ImportColumn::make('description')
                ->label('Deskripsi')
                ->guess(['deskripsi', 'description'])
                ->example('Kopi bubuk diproses tradisional, kemasan 200 gram.')
                ->rules(['nullable', 'string']),

            ImportColumn::make('primary_image_url')
                ->label('Foto Utama (URL)')
                ->guess(['foto utama', 'foto utama (url)', 'foto', 'primary_image_url', 'image url'])
                ->example('https://contoh.com/kopi.jpg')
                ->rules(['nullable', 'url', 'max:2048']),

            ImportColumn::make('gallery_urls')
                ->label('Foto Tambahan (URL)')
                ->guess(['foto tambahan', 'foto tambahan (url)', 'galeri', 'gallery'])
                ->array(';')
                ->example('https://contoh.com/1.jpg; https://contoh.com/2.jpg')
                ->fillRecordUsing(fn () => null) // → OfferImage di afterSave()
                ->rules(['nullable', 'array'])
                ->nestedRecursiveRules(['url', 'max:2048']),

            ImportColumn::make('tags')
                ->label('Tag')
                ->guess(['tag', 'tags', 'label'])
                ->array(';')
                ->example('kopi; oleh-oleh; lokal')
                ->fillRecordUsing(fn () => null) // → OfferTag firstOrCreate + attach di afterSave()
                ->rules(['nullable', 'array']),

            ImportColumn::make('ecom_shopee')
                ->label('Link Shopee')
                ->guess(['link shopee', 'shopee'])
                ->example('https://shopee.co.id/produk')
                ->fillRecordUsing(fn () => null)
                ->rules(['nullable', 'string', 'max:2048']),

            ImportColumn::make('ecom_tokopedia')
                ->label('Link Tokopedia')
                ->guess(['link tokopedia', 'tokopedia'])
                ->example('https://tokopedia.com/toko/produk')
                ->fillRecordUsing(fn () => null)
                ->rules(['nullable', 'string', 'max:2048']),

            ImportColumn::make('ecom_tiktok')
                ->label('Link TikTok')
                ->guess(['link tiktok', 'tiktok', 'tiktok shop'])
                ->example('https://tiktok.com/@toko')
                ->fillRecordUsing(fn () => null)
                ->rules(['nullable', 'string', 'max:2048']),

            ImportColumn::make('ecom_whatsapp')
                ->label('Link WhatsApp')
                ->guess(['link whatsapp', 'whatsapp', 'wa', 'link wa'])
                ->example('https://wa.me/6281234567890')
                ->fillRecordUsing(fn () => null)
                ->rules(['nullable', 'string', 'max:2048']),

            ImportColumn::make('ecom_instagram')
                ->label('Link Instagram')
                ->guess(['link instagram', 'instagram', 'ig'])
                ->example('https://instagram.com/toko')
                ->fillRecordUsing(fn () => null)
                ->rules(['nullable', 'string', 'max:2048']),

            ImportColumn::make('availability')
                ->label('Ketersediaan')
                ->guess(['ketersediaan', 'availability', 'stok'])
                ->example('Tersedia')
                ->fillRecordUsing(fn () => null) // dipetakan ke enum di resolveRecord()
                ->rules(['nullable', 'string']),

            ImportColumn::make('materials')
                ->label('Bahan')
                ->guess(['bahan', 'materials', 'material'])
                ->array(';')
                ->example('Kopi; Gula Aren')
                ->fillRecordUsing(fn () => null) // → json materials di resolveRecord()
                ->rules(['nullable', 'array']),

            ImportColumn::make('features')
                ->label('Keunggulan')
                ->guess(['keunggulan', 'features', 'unggulan'])
                ->array(';')
                ->example('Tanpa pengawet; Diproses tradisional')
                ->fillRecordUsing(fn () => null) // → json features di resolveRecord()
                ->rules(['nullable', 'array']),

            ImportColumn::make('is_featured')
                ->label('Tampilkan di Homepage')
                ->guess(['tampilkan di homepage', 'homepage', 'is_featured', 'unggulan homepage'])
                ->example('Tidak')
                ->fillRecordUsing(fn () => null) // Ya/Tidak → bool di resolveRecord()
                ->rules(['nullable', 'string']),
        ];
    }

    public static function getOptionsFormComponents(): array
    {
        return static::villageTargetFormComponents();
    }

    public function resolveRecord(): ?Offer
    {
        $villageId = $this->resolveVillageId();

        // UMKM WAJIB — Sme di-scope via community.village_id (Sme tak punya village_id)
        $smeId = $this->resolveByName(
            Sme::class,
            $this->data['sme'] ?? null,
            fn (Builder $q) => $q->whereHas('community', fn (Builder $c) => $c->where('village_id', $villageId)),
            'Milik UMKM',
            required: true,
        );

        // Kategori WAJIB — tipe "product", scope village
        $categoryId = $this->resolveByName(
            Category::class,
            $this->data['category'] ?? null,
            fn (Builder $q) => $q->where('village_id', $villageId)->where('type', 'product'),
            'Kategori',
            required: true,
        );

        // Dedupe via slug per-UMKM (unique [sme_id, slug])
        $name = trim((string) ($this->data['name'] ?? ''));
        $slug = Str::slug($name);

        if (Offer::query()->where('sme_id', $smeId)->where('slug', $slug)->exists()) {
            throw new RowImportFailedException(
                "Produk '{$name}' (slug: {$slug}) sudah ada untuk UMKM ini — baris dilewati."
            );
        }

        $offer = new Offer();
        $offer->sme_id = $smeId;
        $offer->category_id = $categoryId;
        $offer->slug = $slug;
        $offer->price = $this->parsePrice($this->data['price'] ?? null);
        $offer->availability = $this->mapAvailability($this->data['availability'] ?? null);
        $offer->is_featured = $this->toBool($this->data['is_featured'] ?? null);

        $materials = $this->cleanList($this->data['materials'] ?? []);
        if (! empty($materials)) {
            $offer->materials = $materials;
        }

        $features = $this->cleanList($this->data['features'] ?? []);
        if (! empty($features)) {
            $offer->features = $features;
        }

        // name/short_description/description/price_unit/primary_image_url diisi otomatis oleh fillRecord().
        return $offer;
    }

    /**
     * Relasi multi-nilai: galeri OfferImage, tag OfferTag (firstOrCreate + attach), link e-commerce.
     */
    protected function afterSave(): void
    {
        $this->saveGallery();
        $this->saveTags();
        $this->saveEcommerceLinks();
    }

    protected function saveGallery(): void
    {
        $urls = collect($this->data['gallery_urls'] ?? [])
            ->map(fn ($u) => trim((string) $u))
            ->filter(fn ($u) => filter_var($u, FILTER_VALIDATE_URL) !== false)
            ->values();

        foreach ($urls as $index => $url) {
            OfferImage::create([
                'offer_id' => $this->record->id,
                'image_url' => $url,
                'sort_order' => $index,
            ]);
        }
    }

    protected function saveTags(): void
    {
        $villageId = $this->record->sme?->community?->village_id;

        if (blank($villageId)) {
            return;
        }

        $tagIds = [];

        $tagNames = collect($this->cleanList($this->data['tags'] ?? []))
            ->unique(fn ($name) => mb_strtolower($name)) // hindari dobel dalam satu baris
            ->values();

        foreach ($tagNames as $tagName) {
            $tag = OfferTag::firstOrCreate(
                ['village_id' => $villageId, 'name' => $tagName],
                ['slug' => Str::slug($tagName)],
            );

            $tag->increment('usage_count');
            $tagIds[] = $tag->id;
        }

        if (! empty($tagIds)) {
            $this->record->tags()->syncWithoutDetaching($tagIds);
        }
    }

    protected function saveEcommerceLinks(): void
    {
        $sort = 0;

        foreach (self::ECOMMERCE_PLATFORMS as $column => $platform) {
            $url = trim((string) ($this->data[$column] ?? ''));

            if ($url === '') {
                continue;
            }

            OfferEcommerceLink::create([
                'offer_id' => $this->record->id,
                'platform' => $platform,
                'product_url' => $url,
                'sort_order' => $sort++,
                'is_active' => true,
            ]);
        }
    }

    public static function getCompletedNotificationBody(Import $import): string
    {
        $body = 'Impor Produk selesai: ' . number_format($import->successful_rows) . ' baris berhasil diimpor.';

        if ($failedRowsCount = $import->getFailedRowsCount()) {
            $body .= ' ' . number_format($failedRowsCount) . ' baris gagal (lihat berkas CSV baris gagal).';
        }

        return $body;
    }

    /**
     * Bersihkan harga: buang "Rp"/spasi, pisah ribuan "." dan desimal "," (konvensi Indonesia).
     * "Rp 250.000" → 250000.0 ; "1.500.000,50" → 1500000.5. Kembalikan null bila kosong/tak valid.
     */
    protected function parsePrice(mixed $raw): ?float
    {
        if (blank($raw)) {
            return null;
        }

        // Sisakan digit, titik, koma
        $value = preg_replace('/[^\d.,]/', '', (string) $raw);

        if ($value === '') {
            return null;
        }

        // Titik = pemisah ribuan → buang; koma = desimal → jadikan titik
        $value = str_replace('.', '', $value);
        $value = str_replace(',', '.', $value);

        return is_numeric($value) ? (float) $value : null;
    }

    /**
     * Petakan label Ketersediaan → enum availability. Kosong = null (pakai default DB 'available').
     */
    protected function mapAvailability(mixed $raw): ?string
    {
        $value = mb_strtolower(trim((string) $raw));

        if ($value === '') {
            return null;
        }

        return match ($value) {
            'tersedia', 'ready', 'available', 'ada' => 'available',
            'habis', 'stok habis', 'kosong', 'out of stock', 'out_of_stock' => 'out_of_stock',
            'musiman', 'seasonal' => 'seasonal',
            'pre-order', 'preorder', 'sesuai pesanan', 'pesanan', 'on demand', 'on_demand', 'by request' => 'on_demand',
            default => throw new RowImportFailedException(
                "Ketersediaan '{$raw}' tidak dikenali. Gunakan: Tersedia, Habis, Musiman, atau Pre-order."
            ),
        };
    }

    /**
     * Rapikan array hasil split ";": trim tiap item, buang yang kosong, reindex.
     *
     * @return array<int, string>
     */
    protected function cleanList(mixed $raw): array
    {
        return collect(is_array($raw) ? $raw : [])
            ->map(fn ($item) => trim((string) $item))
            ->filter()
            ->values()
            ->all();
    }
}
