<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Bridges App\Traits\HasImageUrls and Filament's FileUpload.
 *
 * Models using HasImageUrls expose their stored image column as a *full URL*
 * through an accessor (getPrimaryImageUrlAttribute, getImageUrlAttribute,
 * getLogoUrlAttribute, getCoverImageUrlAttribute). That is what the public
 * site wants, but Filament's FileUpload works in paths relative to the
 * public disk — so a value read back out of a model cannot fill a FileUpload
 * as-is: the upload renders empty, and saving that empty state wipes the
 * image.
 *
 * EditSme::mutateFormDataBeforeFill() solves this for one field with
 * getRawOriginal(). This helper is the same idea in a form that also works
 * where no model instance is available — repeater items arrive as plain
 * arrays — so the fix can be applied consistently everywhere images are
 * edited.
 */
class ImagePath
{
    /**
     * Convert a stored value to a path relative to the `public` disk.
     * Values that are already relative are returned untouched, so this is
     * safe to apply to form data of unknown provenance.
     */
    public static function toRelative(?string $value): ?string
    {
        if (blank($value)) {
            return null;
        }

        // Matched on '/storage/' rather than config('app.url'), because
        // HasImageUrls::convertImagePathToUrl() rewrites the host to whatever
        // domain the current request came in on — which, on this multi-tenant
        // setup, is a different village subdomain almost every time.
        return str_contains($value, '/storage/')
            ? ltrim(Str::after($value, '/storage/'), '/')
            : $value;
    }
}
