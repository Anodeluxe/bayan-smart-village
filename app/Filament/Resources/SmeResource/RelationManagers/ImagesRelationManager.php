<?php

// app/Filament/Resources/SmeResource/RelationManagers/ImagesRelationManager.php
//
// The UMKM's own photos — shopfront, workshop, process — as opposed to photos
// of its individual products (see OffersRelationManager).
//
// The public side of this already exists and has simply never had any data:
// Pages/Village/SMEs/Show.jsx renders a "Photo Gallery" section from
// `sme.images` with a lightbox, and VillagePageController::smeShow() already
// eager-loads the relation. Until now there was no admin UI that could set
// Image.sme_id, so that section was always empty.

namespace App\Filament\Resources\SmeResource\RelationManagers;

use App\Support\ImagePath;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;

class ImagesRelationManager extends RelationManager
{
    protected static string $relationship = 'images';

    protected static ?string $recordTitleAttribute = 'caption';

    protected static ?string $title = 'Galeri UMKM';

    protected static ?string $modelLabel = 'foto';

    protected static ?string $pluralModelLabel = 'foto';

    /**
     * images.village_id / community_id are nullable, but ImageResource scopes
     * admin visibility by them (see ImageResource::getEloquentQuery) — leaving
     * them null would hide these photos from village- and community-level
     * admins in the main Galeri menu. So they are filled from the owning UMKM
     * on create.
     *
     * Consequence, and it is deliberate: VillagePageController::gallery()
     * selects on village_id, so these photos also appear on the village's
     * public /gallery page. That matches the documented intent in DESIGN.md
     * ("Every photo the village has is reachable from this one page"). To
     * exclude them instead, add ->whereNull('sme_id') to that query.
     */
    protected function ownerScopeData(): array
    {
        $sme = $this->getOwnerRecord();

        return [
            'sme_id' => $sme->getKey(),
            'community_id' => $sme->community_id,
            'village_id' => $sme->community?->village_id,
        ];
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\FileUpload::make('image_url')
                    ->label('Foto')
                    ->image()
                    ->disk('public')
                    ->directory('sme/gallery')
                    ->visibility('public')
                    ->maxSize(20480)
                    ->imagePreviewHeight('200')
                    ->downloadable()
                    ->openable()
                    ->deletable()
                    ->previewable()
                    ->acceptedFileTypes(['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'])
                    ->required()
                    ->columnSpanFull(),
                Forms\Components\TextInput::make('caption')
                    ->label('Keterangan')
                    ->maxLength(255)
                    ->placeholder('mis. Proses menenun di rumah produksi'),
                Forms\Components\TextInput::make('alt_text')
                    ->label('Teks Alternatif')
                    ->maxLength(255)
                    ->placeholder('Deskripsi foto untuk aksesibilitas & SEO'),
                Forms\Components\TextInput::make('sort_order')
                    ->label('Urutan')
                    ->numeric()
                    ->default(0),
                Forms\Components\Toggle::make('is_featured')
                    ->label('Unggulan')
                    ->default(false),
            ])->columns(2);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('caption')
            ->emptyStateHeading('Belum ada foto')
            ->emptyStateDescription('Foto di sini tampil pada bagian galeri di halaman UMKM.')
            ->columns([
                Tables\Columns\ImageColumn::make('image_url')
                    ->label('Foto')
                    ->square(),
                Tables\Columns\TextColumn::make('caption')
                    ->label('Keterangan')
                    ->placeholder('—')
                    ->searchable()
                    ->limit(40),
                Tables\Columns\TextColumn::make('sort_order')
                    ->label('Urutan')
                    ->sortable(),
                Tables\Columns\IconColumn::make('is_featured')
                    ->label('Unggulan')
                    ->boolean(),
            ])
            ->defaultSort('sort_order')
            ->headerActions([
                Tables\Actions\CreateAction::make()
                    ->label('Tambah Foto')
                    ->mutateFormDataUsing(fn (array $data): array => array_merge($data, $this->ownerScopeData())),
            ])
            ->actions([
                Tables\Actions\EditAction::make()
                    // Image also uses HasImageUrls, so image_url comes back as a
                    // full URL and has to be converted for FileUpload.
                    ->mutateRecordDataUsing(function (array $data): array {
                        $data['image_url'] = ImagePath::toRelative($data['image_url'] ?? null);

                        return $data;
                    })
                    // Re-applied on save so a record created before this manager
                    // existed still gets its scope columns backfilled.
                    ->mutateFormDataUsing(fn (array $data): array => array_merge($data, $this->ownerScopeData())),
                // Deleting also removes the file from disk — handled by
                // ImageObserver::deleting() via ImageUploadService, no extra
                // code needed here.
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->reorderable('sort_order');
    }
}
