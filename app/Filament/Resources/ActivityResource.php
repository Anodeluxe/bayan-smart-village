<?php

// app/Filament/Resources/ActivityResource.php
namespace App\Filament\Resources;

use App\Filament\Resources\ActivityResource\Pages;
use App\Models\Activity;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class ActivityResource extends Resource
{
    protected static ?string $model = Activity::class;
    protected static ?string $navigationIcon = 'heroicon-o-sparkles';
    protected static ?string $navigationGroup = 'Manajemen';
    protected static ?int $navigationSort = 4;
    protected static ?string $navigationLabel = 'Aktivitas (Do & Learn)';
    protected static ?string $pluralModelLabel = 'Aktivitas';

    /** Mirrors PlaceResource: non-super-admins only see their own villages. */
    public static function getEloquentQuery(): Builder
    {
        $user = Auth::user();

        if ($user->isSuperAdmin()) {
            return parent::getEloquentQuery();
        }

        $villageIds = $user->getAccessibleVillages()->pluck('id');

        return parent::getEloquentQuery()->whereIn('village_id', $villageIds);
    }

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Section::make('Informasi Dasar')
                    ->schema([
                        Forms\Components\Select::make('village_id')
                            ->relationship('village', 'name')
                            ->required()
                            ->searchable()
                            ->label('Desa'),
                        Forms\Components\Select::make('type')
                            ->options(['do' => 'Do', 'learn' => 'Learn'])
                            ->required()
                            ->native(false)
                            ->label('Tipe'),
                        Forms\Components\TextInput::make('name')
                            ->required()
                            ->live(onBlur: true)
                            ->afterStateUpdated(fn ($state, Forms\Set $set) => $set('slug', Str::slug($state)))
                            ->label('Nama Aktivitas'),
                        Forms\Components\TextInput::make('slug')
                            ->required(),
                        Forms\Components\Textarea::make('short_description')
                            ->rows(2)
                            ->label('Deskripsi Ringkas')
                            ->columnSpanFull(),
                        Forms\Components\Textarea::make('description')
                            ->rows(5)
                            ->required()
                            ->label('Deskripsi Informatif')
                            ->columnSpanFull(),
                    ])->columns(2),

                Forms\Components\Section::make('Lokasi & Penyelenggara')
                    ->schema([
                        Forms\Components\Select::make('place_id')
                            ->relationship('place', 'name')
                            ->searchable()
                            ->preload()
                            ->label('Lokasi (dari daftar Tempat)'),
                        Forms\Components\Select::make('sme_id')
                            ->relationship('sme', 'name')
                            ->searchable()
                            ->preload()
                            ->label('Penyelenggara (dari daftar UMKM)'),
                    ])->columns(2),

                Forms\Components\Section::make('Detail Kunjungan')
                    ->schema([
                        Forms\Components\TextInput::make('duration')
                            ->label('Durasi')
                            ->placeholder('2 - 3 jam'),
                        Forms\Components\TextInput::make('best_time')
                            ->label('Waktu Terbaik')
                            ->placeholder('Pagi (08.00 - 11.00)'),
                        Forms\Components\TagsInput::make('highlights')
                            ->label('Highlights / Poin daya tarik')
                            ->helperText('Tekan Enter setelah setiap poin.')
                            ->columnSpanFull(),
                        Forms\Components\TagsInput::make('what_to_bring')
                            ->label('Yang perlu dibawa')
                            ->helperText('Tekan Enter setelah setiap item.')
                            ->columnSpanFull(),
                    ])->columns(2),

                Forms\Components\Section::make('Media & Status')
                    ->schema([
                        Forms\Components\FileUpload::make('image_url')
                            ->image()
                            ->directory('tourism')
                            ->disk('public')
                            ->label('Foto'),
                        Forms\Components\TextInput::make('sort_order')
                            ->numeric()
                            ->default(0)
                            ->label('Urutan'),
                        Forms\Components\Toggle::make('is_active')
                            ->default(true)
                            ->label('Aktif'),
                    ])->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\ImageColumn::make('image_url')
                    ->label('Foto')
                    ->circular(),
                Tables\Columns\TextColumn::make('name')
                    ->searchable()
                    ->sortable()
                    ->label('Nama'),
                Tables\Columns\TextColumn::make('type')
                    ->badge()
                    ->formatStateUsing(fn ($state) => strtoupper($state))
                    ->color(fn ($state) => $state === 'do' ? 'success' : 'info')
                    ->label('Tipe'),
                Tables\Columns\TextColumn::make('place.name')
                    ->label('Lokasi')
                    ->toggleable(),
                Tables\Columns\TextColumn::make('sme.name')
                    ->label('Penyelenggara')
                    ->toggleable(),
                Tables\Columns\TextColumn::make('village.name')
                    ->label('Desa')
                    ->sortable(),
                Tables\Columns\IconColumn::make('is_active')
                    ->boolean()
                    ->label('Aktif'),
            ])
            ->defaultSort('sort_order')
            ->filters([
                Tables\Filters\SelectFilter::make('type')
                    ->options(['do' => 'Do', 'learn' => 'Learn']),
                Tables\Filters\TernaryFilter::make('is_active')
                    ->label('Aktif'),
            ])
            ->actions([
                Tables\Actions\EditAction::make(),
                Tables\Actions\DeleteAction::make(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListActivities::route('/'),
            'create' => Pages\CreateActivity::route('/create'),
            'edit' => Pages\EditActivity::route('/{record}/edit'),
        ];
    }
}
