<?php

// app/Filament/Resources/ActivityResource.php

namespace App\Filament\Resources;

use App\Filament\Resources\ActivityResource\Pages;
use App\Models\Activity;
use App\Models\Category;
use App\Models\Place;
use App\Models\Sme;
use App\Models\User;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Infolists;
use Filament\Infolists\Infolist;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class ActivityResource extends Resource
{
    protected static ?string $model = Activity::class;

    protected static ?string $navigationIcon = 'heroicon-o-bolt';

    protected static ?string $navigationGroup = 'Manajemen';

    protected static ?int $navigationSort = 4;

    protected static ?string $navigationLabel = 'Aktivitas';

    protected static ?string $pluralModelLabel = 'Aktivitas';

    protected static ?string $modelLabel = 'Aktivitas';

    public static function getEloquentQuery(): Builder
    {
        $user = Auth::user();

        if ($user->isSuperAdmin()) {
            return parent::getEloquentQuery();
        }

        $villageIds = $user->getAccessibleVillages()->pluck('id');

        return parent::getEloquentQuery()->whereIn('village_id', $villageIds);
    }

    public static function canViewAny(): bool
    {
        $user = Auth::user();

        return ! $user->isSmeAdmin();
    }

    /**
     * Resolve the village currently in scope for the form (selected value,
     * falling back to the admin's own village).
     */
    protected static function scopedVillageId(Forms\Get $get): ?string
    {
        return $get('village_id') ?: Auth::user()->village_id;
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Informasi Dasar')
                    ->schema([
                        Forms\Components\Radio::make('type')
                            ->label('Tipe Aktivitas')
                            ->options([
                                'do' => 'DO (Aktivitas)',
                                'learn' => 'LEARN (Kegiatan / Workshop)',
                            ])
                            ->default('do')
                            ->required()
                            ->inline()
                            ->columnSpanFull(),

                        Forms\Components\Select::make('village_id')
                            ->label('Desa')
                            ->relationship('village', 'name')
                            ->required()
                            ->searchable()
                            ->preload()
                            ->live()
                            ->options(function () {
                                $user = Auth::user();

                                return $user->getAccessibleVillages()->pluck('name', 'id');
                            })
                            ->default(function () {
                                $user = Auth::user();

                                return ! $user->isSuperAdmin() && $user->village_id ? $user->village_id : null;
                            })
                            ->disabled(fn () => ! Auth::user()->isSuperAdmin())
                            ->afterStateUpdated(function (callable $set) {
                                // Dependent dropdowns belong to the village; reset them on change.
                                $set('place_id', null);
                                $set('sme_id', null);
                                $set('category_id', null);
                            }),

                        Forms\Components\Select::make('category_id')
                            ->label('Kategori (jasa)')
                            ->relationship('category', 'name')
                            ->searchable()
                            ->preload()
                            ->helperText('Hanya kategori bertipe layanan (service).')
                            ->options(function (Forms\Get $get) {
                                $villageId = static::scopedVillageId($get);

                                if (! $villageId) {
                                    return [];
                                }

                                return Category::where('village_id', $villageId)
                                    ->where('type', 'service')
                                    ->pluck('name', 'id');
                            }),

                        Forms\Components\Select::make('place_id')
                            ->label('Tempat (lokasi)')
                            ->relationship('place', 'name')
                            ->searchable()
                            ->preload()
                            ->helperText('Lokasi fisik aktivitas (opsional).')
                            ->options(function (Forms\Get $get) {
                                $villageId = static::scopedVillageId($get);

                                if (! $villageId) {
                                    return [];
                                }

                                return Place::where('village_id', $villageId)->pluck('name', 'id');
                            }),

                        Forms\Components\Select::make('sme_id')
                            ->label('Penyelenggara (UMKM / Vendor)')
                            ->relationship('sme', 'name')
                            ->searchable()
                            ->preload()
                            ->helperText('Penyelenggara aktivitas (opsional).')
                            ->options(function (Forms\Get $get) {
                                $villageId = static::scopedVillageId($get);

                                if (! $villageId) {
                                    return [];
                                }

                                return Sme::whereHas('community', function ($q) use ($villageId) {
                                    $q->where('village_id', $villageId);
                                })->pluck('name', 'id');
                            }),

                        Forms\Components\TextInput::make('name')
                            ->label('Nama')
                            ->required()
                            ->maxLength(255)
                            ->live(onBlur: true)
                            ->afterStateUpdated(fn ($state, callable $set) => $set('slug', Str::slug($state))),

                        Forms\Components\TextInput::make('slug')
                            ->required()
                            ->maxLength(255)
                            ->helperText('Dibuat otomatis dari nama; unik per desa.'),

                        Forms\Components\TextInput::make('short_description')
                            ->label('Deskripsi Singkat')
                            ->maxLength(500)
                            ->helperText('Satu kalimat untuk kartu.')
                            ->columnSpanFull(),

                        Forms\Components\Textarea::make('description')
                            ->label('Deskripsi')
                            ->required()
                            ->rows(5)
                            ->columnSpanFull(),

                        Forms\Components\FileUpload::make('image_url')
                            ->label('Foto Utama')
                            ->image()
                            ->disk('public')
                            ->directory('activities')
                            ->visibility('public')
                            ->maxSize(20480)
                            ->imagePreviewHeight(150)
                            ->downloadable()
                            ->openable()
                            ->deletable()
                            ->previewable()
                            ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
                            ->columnSpanFull(),
                    ])->columns(2),

                Forms\Components\Section::make('Detail Aktivitas')
                    ->schema([
                        Forms\Components\TextInput::make('duration')
                            ->label('Durasi')
                            ->maxLength(100)
                            ->placeholder('mis. ± 3 jam'),

                        Forms\Components\TextInput::make('best_time')
                            ->label('Waktu Terbaik')
                            ->maxLength(150)
                            ->placeholder('mis. Pagi hari, musim kemarau'),

                        Forms\Components\TagsInput::make('highlights')
                            ->label('Highlights')
                            ->placeholder('Tambah poin daya tarik')
                            ->columnSpanFull(),

                        Forms\Components\TagsInput::make('what_to_bring')
                            ->label('Yang Perlu Dibawa')
                            ->placeholder('Tambah perlengkapan')
                            ->columnSpanFull(),
                    ])->columns(2),

                Forms\Components\Section::make('Pengaturan')
                    ->schema([
                        Forms\Components\Toggle::make('is_featured')
                            ->label('Unggulan')
                            ->helperText('Tampil di beranda desa.')
                            ->default(false),

                        Forms\Components\Toggle::make('is_active')
                            ->label('Aktif')
                            ->helperText('Aktivitas aktif tampil di situs.')
                            ->default(true),

                        Forms\Components\TextInput::make('sort_order')
                            ->label('Urutan')
                            ->numeric()
                            ->default(0),
                    ])->columns(3),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order', 'asc')
            ->defaultPaginationPageOption(20)
            ->paginationPageOptions([10, 20, 50])
            ->columns([
                Tables\Columns\ImageColumn::make('image_url')
                    ->label('Foto')
                    ->size(60),
                Tables\Columns\TextColumn::make('name')
                    ->label('Nama')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('type')
                    ->label('Tipe')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'do' => 'info',
                        'learn' => 'warning',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn (string $state): string => strtoupper($state)),
                Tables\Columns\TextColumn::make('village.name')
                    ->label('Desa')
                    ->searchable()
                    ->sortable(),
                Tables\Columns\TextColumn::make('place.name')
                    ->label('Tempat')
                    ->toggleable(),
                Tables\Columns\TextColumn::make('sme.name')
                    ->label('Penyelenggara')
                    ->toggleable(),
                Tables\Columns\IconColumn::make('is_featured')
                    ->label('Unggulan')
                    ->boolean(),
                Tables\Columns\IconColumn::make('is_active')
                    ->label('Aktif')
                    ->boolean(),
                Tables\Columns\TextColumn::make('sort_order')
                    ->label('Urutan')
                    ->sortable()
                    ->toggleable(),
                Tables\Columns\TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('village')
                    ->relationship('village', 'name'),
                Tables\Filters\SelectFilter::make('type')
                    ->options([
                        'do' => 'DO',
                        'learn' => 'LEARN',
                    ]),
                Tables\Filters\TernaryFilter::make('is_featured'),
                Tables\Filters\TernaryFilter::make('is_active'),
            ])
            ->actions([
                Tables\Actions\ViewAction::make(),
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function infolist(Infolist $infolist): Infolist
    {
        return $infolist
            ->schema([
                Infolists\Components\Section::make('Aktivitas')
                    ->schema([
                        Infolists\Components\ImageEntry::make('image_url')
                            ->label('Foto'),
                        Infolists\Components\TextEntry::make('type')
                            ->label('Tipe')
                            ->badge()
                            ->formatStateUsing(fn (string $state): string => strtoupper($state)),
                        Infolists\Components\TextEntry::make('name')
                            ->label('Nama'),
                        Infolists\Components\TextEntry::make('village.name')
                            ->label('Desa'),
                        Infolists\Components\TextEntry::make('place.name')
                            ->label('Tempat')
                            ->placeholder('—'),
                        Infolists\Components\TextEntry::make('sme.name')
                            ->label('Penyelenggara')
                            ->placeholder('—'),
                        Infolists\Components\TextEntry::make('category.name')
                            ->label('Kategori')
                            ->placeholder('—'),
                        Infolists\Components\TextEntry::make('short_description')
                            ->label('Deskripsi Singkat')
                            ->placeholder('—')
                            ->columnSpanFull(),
                        Infolists\Components\TextEntry::make('description')
                            ->label('Deskripsi')
                            ->columnSpanFull(),
                    ])->columns(2),

                Infolists\Components\Section::make('Detail')
                    ->schema([
                        Infolists\Components\TextEntry::make('duration')
                            ->label('Durasi')
                            ->placeholder('—'),
                        Infolists\Components\TextEntry::make('best_time')
                            ->label('Waktu Terbaik')
                            ->placeholder('—'),
                        Infolists\Components\TextEntry::make('highlights')
                            ->label('Highlights')
                            ->listWithLineBreaks()
                            ->placeholder('—'),
                        Infolists\Components\TextEntry::make('what_to_bring')
                            ->label('Yang Perlu Dibawa')
                            ->listWithLineBreaks()
                            ->placeholder('—'),
                    ])->columns(2),

                Infolists\Components\Section::make('Pengaturan')
                    ->schema([
                        Infolists\Components\IconEntry::make('is_featured')
                            ->label('Unggulan')
                            ->boolean(),
                        Infolists\Components\IconEntry::make('is_active')
                            ->label('Aktif')
                            ->boolean(),
                        Infolists\Components\TextEntry::make('sort_order')
                            ->label('Urutan'),
                    ])->columns(3),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListActivities::route('/'),
            'create' => Pages\CreateActivity::route('/create'),
            'view' => Pages\ViewActivity::route('/{record}'),
            'edit' => Pages\EditActivity::route('/{record}/edit'),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        return (string) static::getEloquentQuery()->count();
    }
}
