<?php

namespace App\Filament\Imports;

use App\Filament\Imports\Concerns\ImportsForVillage;
use App\Models\Community;
use App\Models\Place;
use App\Models\Sme;
use Filament\Actions\Imports\Exceptions\RowImportFailedException;
use Filament\Actions\Imports\ImportColumn;
use Filament\Actions\Imports\Importer;
use Filament\Actions\Imports\Models\Import;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class SmeImporter extends Importer
{
    use ImportsForVillage;

    protected static ?string $model = Sme::class;

    /**
     * Catatan: model Sme TIDAK punya village_id — desa ditentukan lewat community
     * (community.village_id). community_id WAJIB; place_id opsional. Keduanya di-scope
     * ke desa efektif (dari user login / opsi super_admin) dan diresolusi by-name.
     */
    public static function getColumns(): array
    {
        return [
            ImportColumn::make('name')
                ->label('Nama Usaha')
                ->requiredMapping()
                ->guess(['nama usaha', 'nama', 'name'])
                ->example('Kopi Senaru')
                ->rules(['required', 'string', 'max:255']),

            ImportColumn::make('community')
                ->label('Community/Kelompok')
                ->requiredMapping()
                ->guess(['community/kelompok', 'community', 'kelompok', 'komunitas'])
                ->example('Kelompok Kopi Senaru')
                ->fillRecordUsing(fn () => null) // diresolusi jadi community_id di resolveRecord()
                ->rules(['required', 'string']),

            ImportColumn::make('type')
                ->label('Jenis (Produk/Jasa)')
                ->guess(['jenis (produk/jasa)', 'jenis', 'tipe', 'type'])
                ->example('Produk')
                ->fillRecordUsing(fn () => null) // dipetakan ke enum service/product di resolveRecord()
                ->rules(['required', 'string']),

            ImportColumn::make('owner_name')
                ->label('Nama Pemilik')
                ->guess(['nama pemilik', 'pemilik', 'owner_name', 'owner'])
                ->example('Bapak Amaq')
                ->rules(['nullable', 'string', 'max:255']),

            ImportColumn::make('description')
                ->label('Deskripsi')
                ->guess(['deskripsi', 'description'])
                ->example('Usaha kopi robusta khas lereng Rinjani.')
                ->rules(['nullable', 'string']),

            ImportColumn::make('contact_phone')
                ->label('Kontak (WA)')
                ->guess(['kontak (wa)', 'kontak', 'wa', 'whatsapp', 'contact_phone', 'telepon', 'no hp'])
                ->example('081234567890')
                ->rules(['nullable', 'string', 'max:255']),

            ImportColumn::make('contact_email')
                ->label('Email')
                ->guess(['email', 'contact_email', 'surel'])
                ->example('kopisenaru@contoh.com')
                ->rules(['nullable', 'email', 'max:255']),

            ImportColumn::make('business_hours')
                ->label('Jam Operasional')
                ->guess(['jam operasional', 'jam buka', 'business hours'])
                ->example('08.00 - 17.00')
                ->fillRecordUsing(fn () => null) // diparse jadi struktur per-hari di resolveRecord()
                ->rules(['nullable', 'string']),

            ImportColumn::make('place')
                ->label('Lokasi/Tempat Terkait')
                ->guess(['lokasi/tempat terkait', 'lokasi', 'tempat terkait', 'tempat', 'place'])
                ->example('Air Terjun Sendang Gile')
                ->fillRecordUsing(fn () => null) // diresolusi jadi place_id (opsional) di resolveRecord()
                ->rules(['nullable', 'string']),

            ImportColumn::make('logo_url')
                ->label('Logo/Foto (URL)')
                ->guess(['logo/foto (url)', 'logo', 'foto', 'logo_url', 'image url'])
                ->example('https://contoh.com/kopi-senaru.jpg')
                ->rules(['nullable', 'url', 'max:2048']),
        ];
    }

    public static function getOptionsFormComponents(): array
    {
        return static::villageTargetFormComponents();
    }

    public function resolveRecord(): ?Sme
    {
        $villageId = $this->resolveVillageId();

        // Community WAJIB — scope village
        $communityId = $this->resolveByName(
            Community::class,
            $this->data['community'] ?? null,
            fn (Builder $q) => $q->where('village_id', $villageId),
            'Community/Kelompok',
            required: true,
        );

        // Place opsional — scope village
        $placeId = $this->resolveByName(
            Place::class,
            $this->data['place'] ?? null,
            fn (Builder $q) => $q->where('village_id', $villageId),
            'Lokasi/Tempat Terkait',
            required: false,
        );

        // Jenis → enum service/product
        $type = $this->mapType($this->data['type'] ?? null);

        // Dedupe via slug per-community (unique [community_id, slug])
        $name = trim((string) ($this->data['name'] ?? ''));
        $slug = Str::slug($name);

        if (Sme::query()->where('community_id', $communityId)->where('slug', $slug)->exists()) {
            throw new RowImportFailedException(
                "UMKM '{$name}' (slug: {$slug}) sudah ada di community ini — baris dilewati."
            );
        }

        $sme = new Sme();
        $sme->community_id = $communityId;
        $sme->place_id = $placeId;
        $sme->type = $type;
        $sme->slug = $slug;

        $businessHours = $this->parseBusinessHours($this->data['business_hours'] ?? null);
        if ($businessHours !== null) {
            $sme->business_hours = $businessHours;
        }

        // name/owner_name/description/contact_phone/contact_email/logo_url diisi otomatis oleh fillRecord().
        return $sme;
    }

    public static function getCompletedNotificationBody(Import $import): string
    {
        $body = 'Impor UMKM selesai: ' . number_format($import->successful_rows) . ' baris berhasil diimpor.';

        if ($failedRowsCount = $import->getFailedRowsCount()) {
            $body .= ' ' . number_format($failedRowsCount) . ' baris gagal (lihat berkas CSV baris gagal).';
        }

        return $body;
    }

    /**
     * Petakan label Indonesia → enum kolom type. Produk→product, Jasa→service.
     */
    protected function mapType(mixed $raw): string
    {
        $value = mb_strtolower(trim((string) $raw));

        return match ($value) {
            'produk', 'product', 'barang' => 'product',
            'jasa', 'service', 'layanan' => 'service',
            default => throw new RowImportFailedException(
                "Jenis '{$raw}' tidak dikenali. Gunakan 'Produk' atau 'Jasa'."
            ),
        };
    }

    /**
     * Parse "Jam Operasional" teks bebas (mis. "08.00 - 17.00") menjadi struktur per-hari
     * {open, close, closed} untuk 7 hari — sesuai bentuk yang dibaca frontend SME Show.
     * Bila tak dapat diparse, kembalikan null (jangan simpan agar tak muncul box kosong).
     *
     * @return array<string, array{open: string, close: string, closed: bool}>|null
     */
    protected function parseBusinessHours(mixed $raw): ?array
    {
        if (blank($raw)) {
            return null;
        }

        if (! preg_match('/(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/u', (string) $raw, $m)) {
            return null;
        }

        $open = sprintf('%02d:%02d', (int) $m[1], (int) $m[2]);
        $close = sprintf('%02d:%02d', (int) $m[3], (int) $m[4]);

        $days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        $hours = [];

        foreach ($days as $day) {
            $hours[$day] = ['open' => $open, 'close' => $close, 'closed' => false];
        }

        return $hours;
    }
}
