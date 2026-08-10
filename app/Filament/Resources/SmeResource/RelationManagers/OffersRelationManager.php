<?php

// app/Filament/Resources/SmeResource/RelationManagers/OffersRelationManager.php
//
// Lets an admin manage a UMKM's products — including their photos — without
// leaving the UMKM page. Previously the only way to add a product was the
// separate Produk menu (OfferResource), whose form is a multi-step Wizard;
// that Wizard does not belong in a modal, so this defines its own focused
// form rather than reusing OfferResource::form().
//
// Field configuration (upload directories, size limits, accepted types) is
// kept identical to OfferResource so both editors write the same shapes.

namespace App\Filament\Resources\SmeResource\RelationManagers;

use App\Models\Category;
use App\Support\ImagePath;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Support\Str;

class OffersRelationManager extends RelationManager
{
    protected static string $relationship = 'offers';

    protected static ?string $recordTitleAttribute = 'name';

    protected static ?string $title = 'Produk & Foto';

    protected static ?string $modelLabel = 'produk';

    protected static ?string $pluralModelLabel = 'produk';

    /**
     * The village that owns this UMKM, resolved through its community.
     * Categories are scoped per village, so every category lookup and every
     * inline category creation needs this.
     */
    protected function villageId(): ?string
    {
        return $this->getOwnerRecord()->community?->village_id;
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Informasi Produk')
                    ->schema([
                        Forms\Components\TextInput::make('name')
                            ->label('Nama Produk')
                            ->required()
                            ->maxLength(255)
                            ->live(onBlur: true)
                            ->afterStateUpdated(function ($state, callable $set, string $operation) {
                                // Only auto-generate on create: silently rewriting the
                                // slug of a product that is already published would
                                // break its public URL and any link pointing at it.
                                if ($operation === 'create') {
                                    $set('slug', Str::slug((string) $state));
                                }
                            }),
                        Forms\Components\TextInput::make('slug')
                            ->required()
                            ->maxLength(255)
                            // The DB index is offers_sme_id_slug_unique — unique per
                            // UMKM, not globally, so two villages may both have a
                            // "kopi-arabika".
                            ->unique(
                                ignoreRecord: true,
                                modifyRuleUsing: fn ($rule) => $rule->where('sme_id', $this->getOwnerRecord()->getKey()),
                            ),
                        Forms\Components\Select::make('category_id')
                            ->label('Kategori')
                            ->required()
                            ->searchable()
                            ->preload()
                            ->options(fn () => $this->villageId()
                                ? Category::where('village_id', $this->villageId())->orderBy('name')->pluck('name', 'id')
                                : [])
                            ->helperText('Belum ada kategori produk? Tekan + untuk membuatnya.')
                            ->createOptionForm([
                                Forms\Components\TextInput::make('name')
                                    ->label('Nama Kategori')
                                    ->required()
                                    ->live(onBlur: true)
                                    ->afterStateUpdated(fn ($state, callable $set) => $set('slug', Str::slug((string) $state))),
                                Forms\Components\TextInput::make('slug')
                                    ->required(),
                                Forms\Components\Textarea::make('description')
                                    ->label('Deskripsi')
                                    ->rows(2),
                            ])
                            ->createOptionUsing(function (array $data): string {
                                $villageId = $this->villageId();

                                if (! $villageId) {
                                    throw new \RuntimeException(
                                        'UMKM ini belum terhubung ke komunitas/desa, jadi kategori belum bisa dibuat.'
                                    );
                                }

                                // Categories are unique per village by intent; reuse
                                // rather than creating a duplicate with the same name.
                                $existing = Category::where('village_id', $villageId)
                                    ->where('name', $data['name'])
                                    ->first();

                                if ($existing) {
                                    return (string) $existing->getKey();
                                }

                                return (string) Category::create([
                                    'village_id' => $villageId,
                                    'name' => $data['name'],
                                    'slug' => filled($data['slug'] ?? null) ? $data['slug'] : Str::slug($data['name']),
                                    // 'product', not 'service': the existing categories
                                    // in these villages are all place categories
                                    // (Hutan, Masjid, ...) and are the wrong kind here.
                                    'type' => 'product',
                                    'description' => $data['description'] ?? null,
                                ])->getKey();
                            }),
                        Forms\Components\TextInput::make('short_description')
                            ->label('Deskripsi Singkat')
                            ->maxLength(500)
                            ->columnSpanFull(),
                        Forms\Components\Textarea::make('description')
                            ->label('Deskripsi Lengkap')
                            ->rows(4)
                            ->columnSpanFull(),
                    ])->columns(2),

                Forms\Components\Section::make('Foto Produk')
                    ->description('Foto utama tampil di katalog, modal UMKM, dan kartu produk.')
                    ->schema([
                        Forms\Components\FileUpload::make('primary_image_url')
                            ->label('Foto Utama')
                            ->image()
                            ->disk('public')
                            ->directory('products/primary')
                            ->visibility('public')
                            ->maxSize(20480)
                            ->imagePreviewHeight('200')
                            ->downloadable()
                            ->openable()
                            ->deletable()
                            ->previewable()
                            ->acceptedFileTypes(['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'])
                            ->helperText('Tanpa foto, produk ini akan memakai gambar toko generik di website.')
                            ->columnSpanFull()
                            ->getUploadedFileNameForStorageUsing(
                                fn ($file): string => (string) str($file->getClientOriginalName())
                                    ->prepend('primary-'.now()->timestamp.'-')
                            ),

                        Forms\Components\Repeater::make('additionalImages')
                            ->relationship('additionalImages')
                            ->label('Foto Tambahan')
                            ->schema([
                                Forms\Components\FileUpload::make('image_url')
                                    ->label('Foto')
                                    ->image()
                                    ->disk('public')
                                    ->directory('products/gallery')
                                    ->visibility('public')
                                    ->maxSize(20480)
                                    ->imagePreviewHeight('150')
                                    ->downloadable()
                                    ->openable()
                                    ->deletable()
                                    ->previewable()
                                    ->acceptedFileTypes(['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'])
                                    ->required(),
                                Forms\Components\TextInput::make('alt_text')
                                    ->label('Teks Alternatif')
                                    ->maxLength(255)
                                    ->placeholder('Deskripsi singkat foto (untuk aksesibilitas & SEO)'),
                            ])
                            ->reorderable()
                            ->columns(2)
                            ->collapsed()
                            ->itemLabel(fn (array $state): ?string => $state['alt_text'] ?? 'Foto tambahan')
                            ->addActionLabel('Tambah Foto')
                            ->maxItems(9)
                            ->columnSpanFull()
                            // See App\Support\ImagePath: repeater items are filled
                            // straight from the OfferImage models, so image_url
                            // arrives as a full URL and must be converted back
                            // before FileUpload can display it.
                            ->mutateRelationshipDataBeforeFillUsing(function (array $data): array {
                                $data['image_url'] = ImagePath::toRelative($data['image_url'] ?? null);

                                return $data;
                            })
                            ->mutateRelationshipDataBeforeCreateUsing(function (array $data, int|string $key): ?array {
                                // Drop rows the user added but never uploaded into.
                                if (blank($data['image_url'] ?? null)) {
                                    return null;
                                }

                                $data['sort_order'] = ((int) $key) + 1;
                                $data['is_primary'] = false;

                                return $data;
                            })
                            ->mutateRelationshipDataBeforeSaveUsing(function (array $data, int|string $key): array {
                                $data['sort_order'] = ((int) $key) + 1;
                                $data['is_primary'] = false;

                                return $data;
                            }),
                    ]),

                Forms\Components\Section::make('Harga & Ketersediaan')
                    ->schema([
                        Forms\Components\TextInput::make('price')
                            ->label('Harga')
                            ->numeric()
                            ->prefix('IDR'),
                        Forms\Components\TextInput::make('price_unit')
                            ->label('Satuan')
                            ->maxLength(50)
                            ->placeholder('mis. per meter, per kg'),
                        Forms\Components\TextInput::make('price_range_min')
                            ->label('Harga Minimum')
                            ->numeric()
                            ->prefix('IDR'),
                        Forms\Components\TextInput::make('price_range_max')
                            ->label('Harga Maksimum')
                            ->numeric()
                            ->prefix('IDR'),
                        Forms\Components\Select::make('availability')
                            ->label('Ketersediaan')
                            ->options([
                                'available' => 'Available',
                                'out_of_stock' => 'Out of Stock',
                                'seasonal' => 'Seasonal',
                                'on_demand' => 'On Demand',
                            ])
                            ->default('available'),
                        Forms\Components\Group::make([
                            Forms\Components\Toggle::make('is_featured')
                                ->label('Unggulan')
                                ->default(false),
                            Forms\Components\Toggle::make('is_active')
                                ->label('Aktif')
                                ->default(true),
                        ]),
                    ])->columns(2)
                    ->collapsed(),
            ]);
    }

    public function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('name')
            ->emptyStateHeading('Belum ada produk')
            ->emptyStateDescription('Tambahkan produk beserta fotonya agar tampil di website.')
            ->columns([
                Tables\Columns\ImageColumn::make('primary_image_url')
                    ->label('Foto')
                    ->square()
                    // Makes a missing photo obvious at a glance — that is the
                    // whole reason this relation manager exists.
                    ->defaultImageUrl(null),
                Tables\Columns\TextColumn::make('name')
                    ->label('Nama')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('category.name')
                    ->label('Kategori')
                    ->badge()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('price')
                    ->label('Harga')
                    ->money('IDR')
                    ->placeholder('—')
                    ->sortable(),
                Tables\Columns\TextColumn::make('additional_images_count')
                    ->label('Foto tambahan')
                    ->counts('additionalImages')
                    ->badge()
                    ->color(fn ($state): string => $state > 0 ? 'success' : 'gray'),
                Tables\Columns\IconColumn::make('is_active')
                    ->label('Aktif')
                    ->boolean(),
            ])
            ->filters([
                Tables\Filters\TernaryFilter::make('is_active')->label('Aktif'),
                Tables\Filters\TernaryFilter::make('is_featured')->label('Unggulan'),
            ])
            ->headerActions([
                Tables\Actions\CreateAction::make()
                    ->label('Tambah Produk')
                    ->modalWidth('4xl'),
            ])
            ->actions([
                Tables\Actions\EditAction::make()
                    ->modalWidth('4xl')
                    // Same accessor problem as the repeater, for the top-level
                    // field: without this the existing photo does not load into
                    // the upload, and saving would clear it.
                    ->mutateRecordDataUsing(function (array $data): array {
                        $data['primary_image_url'] = ImagePath::toRelative($data['primary_image_url'] ?? null);

                        return $data;
                    }),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }
}
