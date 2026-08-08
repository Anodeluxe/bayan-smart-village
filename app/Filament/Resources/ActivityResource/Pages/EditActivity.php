<?php

// app/Filament/Resources/ActivityResource/Pages/EditActivity.php
namespace App\Filament\Resources\ActivityResource\Pages;

use App\Filament\Resources\ActivityResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditActivity extends EditRecord
{
    protected static string $resource = ActivityResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ViewAction::make(),
            Actions\DeleteAction::make(),
        ];
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        $record = $this->getRecord();

        // Use the raw stored path for the upload field, not the HasImageUrls accessor URL.
        if ($record && $record->image_url) {
            $data['image_url'] = $record->getRawOriginal('image_url');
        }

        return $data;
    }
}
