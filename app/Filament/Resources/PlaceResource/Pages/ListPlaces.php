<?php

// app/Filament/Resources/PlaceResource/Pages/ListPlaces.php
namespace App\Filament\Resources\PlaceResource\Pages;

use App\Filament\Imports\PlaceImporter;
use App\Filament\Resources\PlaceResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Auth;

class ListPlaces extends ListRecords
{
    protected static string $resource = PlaceResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ImportAction::make()
                ->importer(PlaceImporter::class)
                ->label('Import CSV')
                ->visible(fn (): bool => Auth::user()->isSuperAdmin() || Auth::user()->isVillageAdmin()),
            Actions\CreateAction::make(),
        ];
    }
}
