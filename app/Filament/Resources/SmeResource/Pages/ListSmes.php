<?php

// app/Filament/Resources/SmeResource/Pages/ListSmes.php
namespace App\Filament\Resources\SmeResource\Pages;

use App\Filament\Imports\SmeImporter;
use App\Filament\Resources\SmeResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Auth;

class ListSmes extends ListRecords
{
    protected static string $resource = SmeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ImportAction::make()
                ->importer(SmeImporter::class)
                ->label('Import CSV')
                ->visible(fn (): bool => Auth::user()->isSuperAdmin() || Auth::user()->isVillageAdmin()),
            Actions\CreateAction::make(),
        ];
    }
}
