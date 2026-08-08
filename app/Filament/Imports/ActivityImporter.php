<?php

namespace App\Filament\Imports;

use App\Filament\Imports\Concerns\ImportsForVillage;
use App\Models\Activity;
use App\Models\Place;
use App\Models\Sme;
use Filament\Actions\Imports\Exceptions\RowImportFailedException;
use Filament\Actions\Imports\ImportColumn;
use Filament\Actions\Imports\Importer;
use Filament\Actions\Imports\Models\Import;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class ActivityImporter extends Importer
{
    use ImportsForVillage;

    protected static ?string $model = Activity::class;

    /**
     * Activity punya village_id (di-set importer). place_id & sme_id opsional (by-name, scope village;
     * SME di-scope via community.village_id). type wajib (do/learn). highlights & what_to_bring array ";".
     */
    public static function getColumns(): array
    {
        return [
            ImportColumn::make('type')
                ->label('Tipe (DO/LEARN)')
                ->requiredMapping()
                ->guess(['tipe (do/learn)', 'tipe', 'type', 'jenis'])
                ->example('DO')
                ->fillRecordUsing(fn () => null) // dipetakan ke enum do/learn di resolveRecord()
                ->rules(['required', 'string']),

            ImportColumn::make('name')
                ->label('Nama Aktivitas')
                ->requiredMapping()
                ->guess(['nama aktivitas', 'nama', 'name'])
                ->example('Trekking Air Terjun Tiu Kelep')
                ->rules(['required', 'string', 'max:255']),

            ImportColumn::make('short_description')
                ->label('Ringkasan')
                ->guess(['ringkasan', 'short_description', 'ringkas'])
                ->example('Jelajah jalur menuju air terjun tersembunyi.')
                ->rules(['nullable', 'string', 'max:500']),

            ImportColumn::make('description')
                ->label('Deskripsi Lengkap')
                ->requiredMapping()
                ->guess(['deskripsi lengkap', 'deskripsi', 'description'])
                ->example('Perjalanan menyusuri hutan Rinjani menuju Air Terjun Tiu Kelep, sekitar 45 menit jalan kaki.')
                ->rules(['required', 'string']),

            ImportColumn::make('place')
                ->label('Terjadi di Tempat')
                ->guess(['terjadi di tempat', 'tempat', 'lokasi', 'place'])
                ->example('Air Terjun Tiu Kelep')
                ->fillRecordUsing(fn () => null) // → place_id (opsional) di resolveRecord()
                ->rules(['nullable', 'string']),

            ImportColumn::make('sme')
                ->label('Vendor/Penyelenggara')
                ->guess(['vendor/penyelenggara', 'vendor', 'penyelenggara', 'umkm', 'sme'])
                ->example('Kopi Senaru')
                ->fillRecordUsing(fn () => null) // → sme_id (opsional) di resolveRecord()
                ->rules(['nullable', 'string']),

            ImportColumn::make('highlights')
                ->label('Highlights')
                ->guess(['highlights', 'sorotan', 'poin penting'])
                ->array(';')
                ->example('Air terjun jernih; Pemandangan hutan; Udara sejuk')
                ->fillRecordUsing(fn () => null) // → json highlights di resolveRecord()
                ->rules(['nullable', 'array']),

            ImportColumn::make('duration')
                ->label('Durasi')
                ->guess(['durasi', 'duration', 'lama'])
                ->example('2-3 jam')
                ->rules(['nullable', 'string', 'max:100']),

            ImportColumn::make('best_time')
                ->label('Waktu Terbaik')
                ->guess(['waktu terbaik', 'best_time', 'waktu'])
                ->example('Pagi hari (07.00-10.00)')
                ->rules(['nullable', 'string', 'max:150']),

            ImportColumn::make('what_to_bring')
                ->label('Yang Perlu Dibawa')
                ->guess(['yang perlu dibawa', 'perlengkapan', 'what_to_bring', 'bawaan'])
                ->array(';')
                ->example('Sepatu trekking; Air minum; Jas hujan')
                ->fillRecordUsing(fn () => null) // → json what_to_bring di resolveRecord()
                ->rules(['nullable', 'array']),

            ImportColumn::make('image_url')
                ->label('Foto (URL)')
                ->guess(['foto (url)', 'foto', 'image_url', 'image url', 'gambar'])
                ->example('https://contoh.com/tiu-kelep.jpg')
                ->rules(['nullable', 'url', 'max:2048']),

            ImportColumn::make('is_featured')
                ->label('Tampilkan di Homepage')
                ->guess(['tampilkan di homepage', 'homepage', 'is_featured', 'unggulan'])
                ->example('Tidak')
                ->fillRecordUsing(fn () => null) // Ya/Tidak → bool di resolveRecord()
                ->rules(['nullable', 'string']),
        ];
    }

    public static function getOptionsFormComponents(): array
    {
        return static::villageTargetFormComponents();
    }

    public function resolveRecord(): ?Activity
    {
        $villageId = $this->resolveVillageId();

        // Tempat opsional — scope village
        $placeId = $this->resolveByName(
            Place::class,
            $this->data['place'] ?? null,
            fn (Builder $q) => $q->where('village_id', $villageId),
            'Terjadi di Tempat',
            required: false,
        );

        // Vendor/UMKM opsional — Sme di-scope via community.village_id
        $smeId = $this->resolveByName(
            Sme::class,
            $this->data['sme'] ?? null,
            fn (Builder $q) => $q->whereHas('community', fn (Builder $c) => $c->where('village_id', $villageId)),
            'Vendor/Penyelenggara',
            required: false,
        );

        // Tipe → enum do/learn
        $type = $this->mapType($this->data['type'] ?? null);

        // Dedupe via slug per-village (unique [village_id, slug]); set eksplisit agar HasSlug tak regenerasi
        $name = trim((string) ($this->data['name'] ?? ''));
        $slug = Str::slug($name);

        if (Activity::query()->where('village_id', $villageId)->where('slug', $slug)->exists()) {
            throw new RowImportFailedException(
                "Aktivitas '{$name}' (slug: {$slug}) sudah ada di desa ini — baris dilewati."
            );
        }

        $activity = new Activity();
        $activity->village_id = $villageId;
        $activity->place_id = $placeId;
        $activity->sme_id = $smeId;
        $activity->type = $type;
        $activity->slug = $slug;
        $activity->is_featured = $this->toBool($this->data['is_featured'] ?? null);

        $highlights = $this->cleanList($this->data['highlights'] ?? []);
        if (! empty($highlights)) {
            $activity->highlights = $highlights;
        }

        $whatToBring = $this->cleanList($this->data['what_to_bring'] ?? []);
        if (! empty($whatToBring)) {
            $activity->what_to_bring = $whatToBring;
        }

        // name/short_description/description/duration/best_time/image_url diisi otomatis oleh fillRecord().
        return $activity;
    }

    public static function getCompletedNotificationBody(Import $import): string
    {
        $body = 'Impor Aktivitas selesai: ' . number_format($import->successful_rows) . ' baris berhasil diimpor.';

        if ($failedRowsCount = $import->getFailedRowsCount()) {
            $body .= ' ' . number_format($failedRowsCount) . ' baris gagal (lihat berkas CSV baris gagal).';
        }

        return $body;
    }

    /**
     * Petakan label Tipe → enum type. DO→do, LEARN→learn.
     */
    protected function mapType(mixed $raw): string
    {
        $value = mb_strtolower(trim((string) $raw));

        return match ($value) {
            'do', 'lakukan', 'aktivitas', 'kegiatan' => 'do',
            'learn', 'belajar', 'pelajari', 'pembelajaran' => 'learn',
            default => throw new RowImportFailedException(
                "Tipe '{$raw}' tidak dikenali. Gunakan 'DO' atau 'LEARN'."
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
