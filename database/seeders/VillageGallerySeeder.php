<?php

namespace Database\Seeders;

use App\Models\Image;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

/**
 * Real gallery photos for Desa Bayan, replacing the seeded picsum.photos
 * placeholders.
 *
 * Files go to the `public` disk (storage/app/public/gallery) and the stored
 * `image_url` is the disk-relative path. The `HasImageUrls` trait's
 * getImageUrlAttribute() turns that into /storage/... and rewrites the host to
 * match the current request, which is what keeps URLs correct across village
 * subdomains. This requires the `public/storage` symlink — run
 * `php artisan storage:link` once if images 404.
 *
 * Source images are the same six already shipped with the landing page collage.
 *
 * Uses updateOrCreate rather than a wipe-and-reseed, so re-running this never
 * destroys a caption edited by hand through Filament (or a photo added there)
 * — it only touches the six rows keyed by (village_id, image_url).
 */
class VillageGallerySeeder extends Seeder
{
    private const PHOTOS = [
        ['file' => 'gallery-1.jpg', 'caption' => 'Suasana Peresean'],
        ['file' => 'gallery-2.jpg', 'caption' => 'Gendang Beleq'],
        ['file' => 'gallery-3.jpg', 'caption' => 'Suasana Peresean'],
        ['file' => 'gallery-4.jpg', 'caption' => 'Kegiatan KKN-PPM UGM Lembaran Bayan 2026'],
        ['file' => 'gallery-5.jpg', 'caption' => 'Kegiatan KKN-PPM UGM Lembaran Bayan 2026'],
        ['file' => 'gallery-6.jpg', 'caption' => 'Kegiatan KKN-PPM UGM Lembaran Bayan 2026'],
    ];

    public function run(): void
    {
        $village = Village::where('slug', 'bayan')->first();

        if (! $village) {
            $this->command->error('Desa Bayan not found — run VillageSeeder first.');

            return;
        }

        $source = resource_path('js/assets/landing');
        $disk = Storage::disk('public');

        // updateOrCreate on (village_id, image_url), not wipe-and-recreate: a
        // full delete would also destroy any photo added by hand through
        // Filament since the last run.
        $order = 0;
        $touched = 0;

        foreach (self::PHOTOS as $photo) {
            $relativePath = 'gallery/'.$photo['file'];

            if (! $disk->exists($relativePath)) {
                $from = $source.DIRECTORY_SEPARATOR.$photo['file'];

                if (! File::exists($from)) {
                    $this->command->warn("Missing source photo: {$photo['file']} — skipped.");
                    $order++;

                    continue;
                }

                $disk->put($relativePath, File::get($from));
            }

            Image::updateOrCreate(
                [
                    'village_id' => $village->id,
                    'image_url' => $relativePath,
                ],
                [
                    'caption' => $photo['caption'],
                    'alt_text' => $photo['caption'],
                    'sort_order' => $order,
                    'is_featured' => $order < 3,
                ]
            );

            $touched++;
            $order++;
        }

        $this->command->info("Seeded/updated {$touched} gallery image(s) for {$village->name}.");
    }
}
