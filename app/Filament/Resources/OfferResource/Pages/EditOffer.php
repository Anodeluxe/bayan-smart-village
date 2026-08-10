<?php

// app/Filament/Resources/OfferResource/Pages/EditOffer.php

namespace App\Filament\Resources\OfferResource\Pages;

use App\Filament\Resources\OfferResource;
use App\Support\ImagePath;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditOffer extends EditRecord
{
    protected static string $resource = OfferResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ViewAction::make(),
            Actions\DeleteAction::make(),
        ];
    }

    /**
     * Offer and OfferImage both use App\Traits\HasImageUrls, which exposes the
     * stored path as a full URL through an accessor. Filament's FileUpload
     * needs a path relative to the public disk, so without this the existing
     * photo never loads into the form — and saving that empty upload wipes the
     * image. EditSme does the same thing for logo_url.
     *
     * This went unnoticed because the offers table was empty until products
     * could be created from the UMKM page, so this path had never run.
     *
     * Only the top-level column is handled here. The additionalImages repeater
     * is a relationship repeater, hydrated separately from this $data array, so
     * its equivalent fix lives on the Repeater itself in OfferResource::form().
     */
    protected function mutateFormDataBeforeFill(array $data): array
    {
        $data['primary_image_url'] = ImagePath::toRelative($data['primary_image_url'] ?? null);

        return $data;
    }

    protected function mutateRelationshipDataBeforeSave(string $relationshipName, array $data, string $recordKey): array
    {
        if ($relationshipName === 'additionalImages') {
            // Set sort_order based on the array index (additional images start from 1)
            $data['sort_order'] = intval($recordKey) + 1;

            // Additional images are never primary (primary image is handled separately)
            $data['is_primary'] = false;
        }

        if ($relationshipName === 'ecommerceLinks') {
            // Set sort_order for e-commerce links
            $data['sort_order'] = intval($recordKey);
        }

        return $data;
    }

    protected function mutateRelationshipDataBeforeCreate(string $relationshipName, array $data, string $recordKey): array
    {
        if ($relationshipName === 'additionalImages') {
            // Set sort_order based on the array index (additional images start from 1)
            $data['sort_order'] = intval($recordKey) + 1;

            // Additional images are never primary (primary image is handled separately)
            $data['is_primary'] = false;
        }

        if ($relationshipName === 'ecommerceLinks') {
            // Set sort_order for e-commerce links
            $data['sort_order'] = intval($recordKey);
        }

        return $data;
    }
}
