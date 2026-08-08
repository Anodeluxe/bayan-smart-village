<?php

namespace App\Filament\Imports;

use App\Filament\Imports\Concerns\ImportsForVillage;
use App\Models\Category;
use App\Models\Image;
use App\Models\Place;
use Filament\Actions\Imports\ImportColumn;
use Filament\Actions\Imports\Importer;
use Filament\Actions\Imports\Models\Import;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class PlaceImporter extends Importer
{
    use ImportsForVillage;

    protected static ?string $model = Place::class;

    /**
     * Definisi kolom CSV. Label = header spreadsheet (Indonesia) agar auto-mapping mudah.
     * Kolom "computed" (kategori, koordinat, custom_fields, galeri) TIDAK diisi otomatis ke
     * atribut model — ditangani di resolveRecord()/afterSave() lewat ->fillRecordUsing(fn () => null).
     */
    public static function getColumns(): array
    {
        return [
            ImportColumn::make('name')
                ->label('Nama Tempat')
                ->requiredMapping()
                ->guess(['nama tempat', 'nama', 'name'])
                ->example('Air Terjun Sendang Gile')
                ->rules(['required', 'string', 'max:255']),

            ImportColumn::make('category')
                ->label('Kategori')
                ->guess(['kategori', 'category'])
                ->example('Wisata Alam')
                ->fillRecordUsing(fn () => null) // diresolusi by-name di resolveRecord()
                ->rules(['required', 'string', 'max:255']),

            ImportColumn::make('description')
                ->label('Deskripsi')
                ->guess(['deskripsi', 'description'])
                ->example('Air terjun setinggi 31 meter di kaki Gunung Rinjani.')
                ->rules(['required', 'string']),

            ImportColumn::make('address')
                ->label('Alamat')
                ->guess(['alamat', 'address'])
                ->example('Desa Senaru, Kecamatan Bayan')
                ->rules(['nullable', 'string']),

            ImportColumn::make('coordinates')
                ->label('Koordinat GPS')
                ->guess(['koordinat gps', 'koordinat', 'coordinates', 'gps'])
                ->example('-8.3086, 116.4072')
                ->fillRecordUsing(fn () => null) // dipecah jadi latitude/longitude di resolveRecord()
                ->rules(['nullable', 'string']),

            ImportColumn::make('phone_number')
                ->label('Kontak Pengelola')
                ->guess(['kontak pengelola', 'kontak', 'phone_number', 'phone', 'telepon', 'no hp'])
                ->example('081234567890')
                ->rules(['nullable', 'string', 'max:255']),

            ImportColumn::make('opening_hours')
                ->label('Jam Buka')
                ->guess(['jam buka', 'jam operasional', 'opening hours'])
                ->example('08.00 - 17.00')
                ->fillRecordUsing(fn () => null) // masuk custom_fields
                ->rules(['nullable', 'string']),

            ImportColumn::make('ticket_price')
                ->label('Harga Tiket')
                ->guess(['harga tiket', 'tiket', 'ticket price'])
                ->example('Rp 10.000')
                ->fillRecordUsing(fn () => null) // masuk custom_fields
                ->rules(['nullable', 'string']),

            ImportColumn::make('facilities')
                ->label('Fasilitas')
                ->guess(['fasilitas', 'facilities'])
                ->array(';')
                ->example('Toilet; Parkir; Warung')
                ->fillRecordUsing(fn () => null) // masuk custom_fields (array)
                ->rules(['nullable', 'array']),

            ImportColumn::make('image_url')
                ->label('Foto Utama (URL)')
                ->guess(['foto utama', 'foto utama (url)', 'foto', 'image_url', 'image url'])
                ->example('https://contoh.com/sendang-gile.jpg')
                ->rules(['nullable', 'url', 'max:2048']),

            ImportColumn::make('gallery_urls')
                ->label('Foto Galeri (URL)')
                ->guess(['foto galeri', 'foto galeri (url)', 'galeri', 'gallery'])
                ->array(';')
                ->example('https://contoh.com/1.jpg; https://contoh.com/2.jpg')
                ->fillRecordUsing(fn () => null) // dibuat jadi record Image di afterSave()
                ->rules(['nullable', 'array'])
                ->nestedRecursiveRules(['url', 'max:2048']),
        ];
    }

    public static function getOptionsFormComponents(): array
    {
        return static::villageTargetFormComponents();
    }

    public function resolveRecord(): ?Place
    {
        $villageId = $this->resolveVillageId();

        // Kategori by-name, scope village, tipe "service"
        $categoryId = $this->resolveByName(
            Category::class,
            $this->data['category'] ?? null,
            fn (Builder $q) => $q->where('village_id', $villageId)->where('type', 'service'),
            'Kategori',
            required: true,
        );

        // Dedupe via slug per-village: jika sudah ada, tandai gagal (hindari overwrite)
        $name = trim((string) ($this->data['name'] ?? ''));
        $slug = Str::slug($name);

        if (Place::query()->where('village_id', $villageId)->where('slug', $slug)->exists()) {
            throw new \Filament\Actions\Imports\Exceptions\RowImportFailedException(
                "Tempat '{$name}' (slug: {$slug}) sudah ada di desa ini — baris dilewati."
            );
        }

        // Pecah koordinat "lat, long"
        [$latitude, $longitude] = $this->parseCoordinates($this->data['coordinates'] ?? null);

        // Gabung Jam Buka / Harga Tiket / Fasilitas ke custom_fields
        $customFields = [];

        if (filled($this->data['opening_hours'] ?? null)) {
            $customFields['Jam Buka'] = trim((string) $this->data['opening_hours']);
        }

        if (filled($this->data['ticket_price'] ?? null)) {
            $customFields['Harga Tiket'] = trim((string) $this->data['ticket_price']);
        }

        $facilities = collect($this->data['facilities'] ?? [])
            ->map(fn ($f) => trim((string) $f))
            ->filter()
            ->values()
            ->all();

        if (! empty($facilities)) {
            $customFields['Fasilitas'] = $facilities;
        }

        $place = new Place();
        $place->village_id = $villageId;
        $place->category_id = $categoryId;
        $place->slug = $slug;
        $place->latitude = $latitude;
        $place->longitude = $longitude;

        if (! empty($customFields)) {
            $place->custom_fields = $customFields;
        }

        // name/description/address/phone_number/image_url diisi otomatis oleh fillRecord().
        return $place;
    }

    /**
     * Foto galeri (dipisah ";") → satu record Image per URL, scoped ke village & place.
     */
    protected function afterSave(): void
    {
        $urls = collect($this->data['gallery_urls'] ?? [])
            ->map(fn ($u) => trim((string) $u))
            ->filter(fn ($u) => filter_var($u, FILTER_VALIDATE_URL) !== false)
            ->values();

        foreach ($urls as $index => $url) {
            Image::create([
                'village_id' => $this->record->village_id,
                'place_id' => $this->record->id,
                'image_url' => $url,
                'sort_order' => $index,
                'is_featured' => false,
            ]);
        }
    }

    public static function getCompletedNotificationBody(Import $import): string
    {
        $body = 'Impor Tempat selesai: ' . number_format($import->successful_rows) . ' baris berhasil diimpor.';

        if ($failedRowsCount = $import->getFailedRowsCount()) {
            $body .= ' ' . number_format($failedRowsCount) . ' baris gagal (lihat berkas CSV baris gagal).';
        }

        return $body;
    }

    /**
     * Parse string "lat, long" → [float|null, float|null]. Toleran terhadap spasi.
     *
     * @return array{0: float|null, 1: float|null}
     */
    protected function parseCoordinates(mixed $raw): array
    {
        if (blank($raw)) {
            return [null, null];
        }

        $parts = array_map('trim', explode(',', (string) $raw));

        if (count($parts) < 2) {
            return [null, null];
        }

        $lat = is_numeric($parts[0]) ? (float) $parts[0] : null;
        $lng = is_numeric($parts[1]) ? (float) $parts[1] : null;

        return [$lat, $lng];
    }
}
