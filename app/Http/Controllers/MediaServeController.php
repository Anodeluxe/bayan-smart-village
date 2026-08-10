<?php

// app/Http/Controllers/MediaServeController.php
//
// On-the-fly image resizing for /media/thumbnail/{path} and
// /media/optimized/{path}, with results cached to disk.
//
// Migrated 2026-08-10 from Intervention Image v2 to v3. The whole controller
// was returning HTTP 500 on every request — including for images that exist —
// because it called the v2 facade (Intervention\Image\Facades\Image) while
// composer has v3 installed, where that class does not exist at all. Nothing
// in the frontend links to these routes yet, which is why it went unnoticed.
//
// v2 -> v3 mapping used here:
//   Image::make($p)                     -> $manager->read($p)
//   ->fit($w, $h, fn ($c) => upsize())  -> ->coverDown($w, $h)
//   ->resize($w, $h, aspectRatio+upsize)-> ->scaleDown($w, $h)
//   ->encode('jpg', $q) . getEncoded()  -> (string) ->toJpeg($q)

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class MediaServeController extends Controller
{
    /**
     * GD, not Imagick: this server has the gd extension enabled and imagick
     * is not installed.
     */
    private function manager(): ImageManager
    {
        return new ImageManager(new Driver());
    }

    public function thumbnail(Request $request, string $path)
    {
        $width = $request->query('w', 300);
        $height = $request->query('h', 300);
        $quality = $request->query('q', 80);

        // Validate dimensions
        $width = max(50, min(800, (int) $width));
        $height = max(50, min(800, (int) $height));
        $quality = max(10, min(100, (int) $quality));

        $cacheKey = "thumb_{$width}x{$height}_{$quality}_".md5($path);
        $cachePath = "cache/thumbnails/{$cacheKey}.jpg";

        // Check if cached version exists
        if (Storage::disk('public')->exists($cachePath)) {
            return response(Storage::disk('public')->get($cachePath))
                ->header('Content-Type', 'image/jpeg')
                ->header('Cache-Control', 'public, max-age=31536000'); // 1 year
        }

        // Check if original exists
        if (! Storage::disk('public')->exists($path)) {
            abort(404);
        }

        try {
            $originalPath = Storage::disk('public')->path($path);

            // coverDown = crop to exactly these dimensions, but never enlarge a
            // smaller source (the v2 fit() + upsize() constraint).
            $encoded = (string) $this->manager()
                ->read($originalPath)
                ->coverDown($width, $height)
                ->toJpeg($quality);

            Storage::disk('public')->put($cachePath, $encoded);

            return response($encoded)
                ->header('Content-Type', 'image/jpeg')
                ->header('Cache-Control', 'public, max-age=31536000');
        } catch (\Throwable $e) {
            // \Throwable, not \Exception: the v2/v3 mismatch above surfaced as an
            // Error, which \Exception does not catch — so a bug that should have
            // degraded to a quiet 404 became a 500 on a public route instead.
            abort(404);
        }
    }

    public function optimized(Request $request, string $path)
    {
        $quality = $request->query('q', 85);
        $width = $request->query('w');
        $height = $request->query('h');

        // Validate quality
        $quality = max(10, min(100, (int) $quality));

        $cacheKey = 'opt_'.($width ? "w{$width}_" : '').($height ? "h{$height}_" : '')."q{$quality}_".md5($path);
        $cachePath = "cache/optimized/{$cacheKey}.jpg";

        // Check if cached version exists
        if (Storage::disk('public')->exists($cachePath)) {
            return response(Storage::disk('public')->get($cachePath))
                ->header('Content-Type', 'image/jpeg')
                ->header('Cache-Control', 'public, max-age=31536000');
        }

        // Check if original exists
        if (! Storage::disk('public')->exists($path)) {
            abort(404);
        }

        try {
            $originalPath = Storage::disk('public')->path($path);
            $image = $this->manager()->read($originalPath);

            // Apply resizing if specified. scaleDown keeps the aspect ratio and
            // never enlarges (the v2 aspectRatio() + upsize() constraints).
            if ($width || $height) {
                $image->scaleDown(
                    $width !== null ? (int) $width : null,
                    $height !== null ? (int) $height : null,
                );
            }

            $encoded = (string) $image->toJpeg($quality);

            Storage::disk('public')->put($cachePath, $encoded);

            return response($encoded)
                ->header('Content-Type', 'image/jpeg')
                ->header('Cache-Control', 'public, max-age=31536000');
        } catch (\Throwable $e) {
            abort(404);
        }
    }
}
