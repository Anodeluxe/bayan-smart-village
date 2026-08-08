<?php

// app/Filament/Resources/ActivityResource/Pages/ListActivities.php
namespace App\Filament\Resources\ActivityResource\Pages;

use App\Filament\Imports\ActivityImporter;
use App\Filament\Resources\ActivityResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Support\Facades\Auth;

class ListActivities extends ListRecords
{
    protected static string $resource = ActivityResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ImportAction::make()
                ->importer(ActivityImporter::class)
                ->label('Import CSV')
                ->visible(fn (): bool => Auth::user()->isSuperAdmin() || Auth::user()->isVillageAdmin()),
            Actions\CreateAction::make(),
        ];
    }
}
