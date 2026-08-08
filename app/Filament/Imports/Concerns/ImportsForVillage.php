<?php

namespace App\Filament\Imports\Concerns;

use App\Models\Village;
use Filament\Actions\Imports\Exceptions\RowImportFailedException;
use Filament\Forms\Components\Select;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

/**
 * Perilaku bersama untuk semua Importer katalog desa (Place/SME/Offer/Activity):
 * - Menjalankan job import di queue khusus "imports" (terisolasi dari antrean "default").
 * - Menetapkan village_id dari user login, atau dari opsi "Desa Target" untuk super_admin.
 * - Resolusi relasi by-name (case-insensitive + trim), di-scope ke desa.
 */
trait ImportsForVillage
{
    /**
     * Isolasi antrean: job import berjalan di queue "imports" sehingga worker khusus
     * dapat memprosesnya tanpa menyentuh job lain yang menumpuk di queue "default".
     */
    public function getJobQueue(): ?string
    {
        return 'imports';
    }

    /**
     * Field opsi di modal import. Hanya super_admin yang perlu memilih desa target;
     * village_admin sudah terikat ke village_id miliknya.
     *
     * @return array<\Filament\Forms\Components\Component>
     */
    protected static function villageTargetFormComponents(): array
    {
        $user = Auth::user();

        if ($user && ! $user->isSuperAdmin()) {
            return [];
        }

        return [
            Select::make('village_id')
                ->label('Desa Target')
                ->helperText('Semua baris pada file ini akan diimpor ke desa yang dipilih.')
                ->options(Village::query()->orderBy('name')->pluck('name', 'id'))
                ->searchable()
                ->required(),
        ];
    }

    /**
     * village_id efektif: dari user login (village_admin) atau opsi form (super_admin).
     */
    protected function resolveVillageId(): string
    {
        $user = Auth::user();

        if ($user && $user->village_id) {
            return $user->village_id;
        }

        $villageId = $this->options['village_id'] ?? null;

        if (blank($villageId)) {
            throw new RowImportFailedException('Desa target tidak ditentukan. Super admin wajib memilih Desa Target saat mengimpor.');
        }

        return $villageId;
    }

    /**
     * Resolusi relasi by-name, di-scope lewat callback $scope(Builder $query).
     * Pencocokan case-insensitive + trim. Kembalikan id, atau null bila opsional & kosong.
     *
     * @param  class-string<\Illuminate\Database\Eloquent\Model>  $modelClass
     */
    protected function resolveByName(string $modelClass, mixed $name, callable $scope, string $label, bool $required): ?string
    {
        $name = trim((string) $name);

        if ($name === '') {
            if ($required) {
                throw new RowImportFailedException("Kolom {$label} wajib diisi.");
            }

            return null;
        }

        $query = $modelClass::query();
        $scope($query);

        $record = $query->whereRaw('LOWER(TRIM(name)) = ?', [mb_strtolower($name)])->first();

        if (! $record) {
            throw new RowImportFailedException("{$label} '{$name}' tidak ditemukan di desa ini.");
        }

        return $record->getKey();
    }

    /**
     * Interpretasi nilai "Ya/Tidak" (dan varian) menjadi boolean.
     */
    protected function toBool(mixed $raw): bool
    {
        $value = mb_strtolower(trim((string) $raw));

        return in_array($value, ['ya', 'yes', 'y', 'true', '1', 'benar', 'aktif'], true);
    }
}
