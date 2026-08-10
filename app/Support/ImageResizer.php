<?php

namespace App\Support;

use Closure;
use Filament\Forms\Components\BaseFileUpload;
use Illuminate\Support\Facades\Log;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;
use Livewire\Features\SupportFileUploads\TemporaryUploadedFile;

/**
 * Server-side downscaling for Filament file uploads.
 *
 * Why not Filament's built-in imageResize* options: those run FilePond's
 * transform *in the browser*, and Filament only enables it when one of
 * imageCropAspectRatio / imageResizeTargetWidth / imageResizeTargetHeight is
 * set (see filament/forms .../file-upload.blade.php, `shouldTransformImage`).
 * That client-side path hung on "Waiting for size" and left the field
 * unusable, and because it runs in the browser there is no way to verify a
 * fix from the server. Leaving all three unset disables the transform
 * entirely, so the original file uploads untouched and the resize happens
 * here instead — where it is deterministic and testable.
 *
 * Bonus over the client-side version: aspect ratio is preserved (scaleDown
 * never crops), small images are never upscaled, and the source format is
 * kept — important for logos, where converting a transparent PNG to JPEG
 * would fill the transparency with black.
 */
class ImageResizer
{
    /**
     * Roughly the largest image worth decoding. GD needs about
     * width * height * 4 bytes, so 50 MP ≈ 200 MB — comfortably inside the
     * raised limit below, while still refusing anything pathological.
     */
    private const MAX_PIXELS = 50_000_000;

    /**
     * Returns a closure for FileUpload::saveUploadedFileUsing() that stores
     * the upload scaled down so its longest side is at most $maxDimension.
     */
    public static function storeScaledDown(int $maxDimension, int $quality = 88): Closure
    {
        return static function (BaseFileUpload $component, TemporaryUploadedFile $file) use ($maxDimension, $quality): ?string {
            try {
                if (! $file->exists()) {
                    return null;
                }
            } catch (\Throwable) {
                return null;
            }

            $path = trim($component->getDirectory().'/'.$component->getUploadedFileNameForStorage($file), '/');

            // PHP-FPM runs at memory_limit=128M here, which a large phone photo
            // would blow through while decoding — and an out-of-memory is a
            // fatal error that try/catch cannot recover from. Raising it for
            // this request only avoids editing php.ini, which is shared with
            // the other sites on this server.
            $originalLimit = ini_get('memory_limit');
            ini_set('memory_limit', '512M');

            try {
                $source = $file->getRealPath();

                // getimagesize() reads only the header, so this costs nothing
                // and lets us bail out before a decode that could not fit.
                $size = @getimagesize($source);

                if ($size && ($size[0] * $size[1]) > self::MAX_PIXELS) {
                    Log::warning('ImageResizer: image too large to resize, storing original', [
                        'path' => $path,
                        'dimensions' => $size[0].'x'.$size[1],
                    ]);

                    return self::storeOriginal($component, $file);
                }

                $image = (new ImageManager(new Driver()))->read($source);

                // scaleDown: fit inside the box, keep aspect ratio, and never
                // enlarge a source that is already smaller.
                $image->scaleDown($maxDimension, $maxDimension);

                $extension = strtolower($file->getClientOriginalExtension());

                $encoded = (string) match ($extension) {
                    'png' => $image->toPng(),
                    'webp' => $image->toWebp($quality),
                    'gif' => $image->toGif(),
                    default => $image->toJpeg($quality),
                };

                $component->getDisk()->put($path, $encoded, $component->getVisibility());

                return $path;
            } catch (\Throwable $e) {
                // Never lose someone's upload because the resize failed —
                // fall back to storing exactly what they sent.
                Log::warning('ImageResizer: resize failed, storing original', [
                    'path' => $path,
                    'error' => $e->getMessage(),
                ]);

                return self::storeOriginal($component, $file);
            } finally {
                ini_set('memory_limit', $originalLimit);
            }
        };
    }

    /**
     * Mirrors Filament's own default save behaviour (BaseFileUpload::setUp).
     */
    private static function storeOriginal(BaseFileUpload $component, TemporaryUploadedFile $file): ?string
    {
        $storeMethod = $component->getVisibility() === 'public' ? 'storePubliclyAs' : 'storeAs';

        return $file->{$storeMethod}(
            $component->getDirectory(),
            $component->getUploadedFileNameForStorage($file),
            $component->getDiskName(),
        );
    }
}
