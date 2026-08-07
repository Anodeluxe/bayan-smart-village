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
 */
class VillageGallerySeeder extends Seeder
{
    private const PHOTOS = [
        ['file' => 'gallery-1.jpg', 'caption' => 'Suasana desa'],
        ['file' => 'gallery-2.jpg', 'caption' => 'Pesisir Lombok Utara'],
        ['file' => 'gallery-3.jpg', 'caption' => 'Lanskap perbukitan'],
        ['file' => 'gallery-4.jpg', 'caption' => 'Jalur menuju desa'],
        ['file' => 'gallery-5.jpg', 'caption' => 'Kegiatan warga'],
        ['file' => 'gallery-6.jpg', 'caption' => 'Pemandangan dari ketinggian'],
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

        $removed = Image::count();
        Image::query()->delete();
        $this->command->info("Removed {$removed} existing image record(s).");

        $order = 0;
        $copied = 0;

        foreach (self::PHOTOS as $photo) {
            $from = $source.DIRECTORY_SEPARATOR.$photo['file'];

            if (! File::exists($from)) {
                $this->command->warn("Missing source photo: {$photo['file']} — skipped.");

                continue;
            }

            $disk->put('gallery/'.$photo['file'], File::get($from));
            $copied++;

            Image::create([
                'village_id' => $village->id,
                // Disk-relative; the HasImageUrls accessor expands it to /storage/...
                'image_url' => 'gallery/'.$photo['file'],
                'caption' => $photo['caption'],
                'alt_text' => $photo['caption'],
                'sort_order' => $order++,
                'is_featured' => $order <= 3,
            ]);
        }

        $this->command->info("Copied {$copied} photo(s) into storage/app/public/gallery/.");
        $this->command->info('Seeded '.Image::count().' gallery image(s) for '.$village->name.'.');
    }
}
