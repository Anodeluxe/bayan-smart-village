<?php

// app/Filament/Resources/OfferResource/Pages/ListOffers.php
namespace App\Filament\Resources\OfferResource\Pages;

use App\Filament\Imports\OfferImporter;
use App\Filament\Resources\OfferResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Auth;

class ListOffers extends ListRecords
{
    protected static string $resource = OfferResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ImportAction::make()
                ->importer(OfferImporter::class)
                ->label('Import CSV')
                ->visible(fn (): bool => Auth::user()->isSuperAdmin() || Auth::user()->isVillageAdmin()),
            Actions\CreateAction::make(),
        ];
    }
}
