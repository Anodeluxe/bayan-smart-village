<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Article;
use App\Models\Category;
use App\Models\Place;
use App\Models\Village;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Replaces the SEE entries (Places) of Desa Senaru with the catalogue supplied
 * by the village, discarding everything seeded before it.
 *
 * Three things this has to be careful about, because `places` is referenced
 * from four other tables:
 *
 *  - `articles.place_id` is ON DELETE CASCADE, so deleting the old Places
 *    would silently destroy two *published* articles. They are detached first,
 *    then re-pointed at their successor Place (see RELINK).
 *  - `activities.place_id` is ON DELETE SET NULL, so the "Trekking Hutan"
 *    activity would survive but lose its venue. Same treatment.
 *  - The supplied sheet has no photo or coordinate columns filled in. The two
 *    places that already existed under the same name keep theirs (see CARRY_OVER),
 *    otherwise every card on /places would render as a grey box.
 *
 * The sheet's example row ("Air Terjun Sindang", coordinates in Bali) is
 * deliberately not seeded.
 */
class SenaruTourismSeeder extends Seeder
{
    /** Shared by every row of the supplied sheet. */
    private const ADDRESS = 'Jl. Pariwisata, Senaru, Kec. Bayan, Kabupaten Lombok Utara, Nusa Tenggara Barat';

    private const CONTACT_WA = '6287759368387';

    /** The SEE catalogue, in the order given. */
    private const PLACES = [
        [
            'name' => 'Air Terjun Sendang Gile',
            'category' => 'Alam',
            'description' => 'Air Terjun Sendang Gile wisata alam Desa Senaru yang berada di kaki Gunung Rinjani. Dengan ketinggian sekitar 30 meter, air terjun ini menawarkan aliran air yang jernih, udara pegunungan yang sejuk, serta suasana hutan tropis yang asri. Keindahannya menjadikannya destinasi favorit untuk menikmati alam, berfoto, dan merasakan kesegaran air pegunungan.',
        ],
        [
            'name' => 'Air Terjun Tiu Kelep',
            'category' => 'Alam',
            'description' => 'Terletak tidak jauh dari Air Terjun Sendang Gile, Air Terjun Tiu Kelep menawarkan pesona alam yang lebih megah dan tersembunyi. Nama Tiu Kelep, yang berarti "kolam terbang", menggambarkan percikan air yang beterbangan di sekitar air terjun. Dengan kolam alami berwarna biru kehijauan dan suasana hutan yang masih asri, destinasi ini menjadi tempat yang sempurna untuk menikmati keindahan alam dan kesegaran kaki Gunung Rinjani.',
        ],
        [
            'name' => 'Desa Adat Senaru',
            'category' => 'Budaya',
            'description' => 'Salah satu desa adat tertua di Lombok yang masih melestarikan tradisi Wetu Telu serta mempertahankan keaslian arsitektur rumah tradisional Sasak. Desa ini menawarkan pengalaman budaya yang autentik, di mana pengunjung dapat mengenal sejarah, kearifan lokal, dan kehidupan masyarakat adat yang tetap terjaga hingga kini.',
        ],
        [
            'name' => 'Jalur Pendakian Gunung Rinjani',
            'category' => 'Alam',
            'description' => 'Salah satu jalur pendakian tertua dan paling populer menuju Gunung Rinjani. Sepanjang perjalanan, pendaki akan disuguhkan panorama hutan hujan tropis yang lebat, padang savana, serta pemandangan spektakuler menuju Danau Segara Anak dan Pelawangan. Keindahan alam yang berpadu dengan keanekaragaman flora dan fauna menjadikan jalur ini pilihan favorit bagi para pecinta petualangan.',
        ],
    ];

    /** New place name => old place name whose photo and coordinates it inherits. */
    private const CARRY_OVER = [
        'Air Terjun Sendang Gile' => 'Air Terjun Sendang Gile',
        'Air Terjun Tiu Kelep' => 'Air Terjun Tiu Kelep',
    ];

    /** Old place name => new place name, for articles and activities pointing at it. */
    private const RELINK = [
        'Air Terjun Sendang Gile' => 'Air Terjun Sendang Gile',
        'Air Terjun Tiu Kelep' => 'Air Terjun Tiu Kelep',
        'Pos Pendakian Rinjani Senaru' => 'Jalur Pendakian Gunung Rinjani',
    ];

    public function run(): void
    {
        $village = Village::where('slug', 'senaru')->first();

        if (! $village) {
            $this->command->error('Desa Senaru not found — nothing seeded.');

            return;
        }

        $old = Place::where('village_id', $village->id)->get();
        $oldIds = $old->pluck('id')->all();
        $oldByName = $old->keyBy('name');

        // Photo/coordinates to inherit, read before the old rows disappear.
        // getRawOriginal, because image_url is an accessor that expands the
        // stored disk-relative path into an absolute URL for the current host.
        $carried = [];
        foreach (self::CARRY_OVER as $new => $previous) {
            if ($place = $oldByName->get($previous)) {
                $carried[$new] = [
                    'image_url' => $place->getRawOriginal('image_url'),
                    'latitude' => $place->latitude,
                    'longitude' => $place->longitude,
                ];
            }
        }

        // Detach dependants BEFORE the delete, so the cascade on articles has
        // nothing left to take. Remember which place each pointed at.
        $articleTargets = $this->detach(Article::class, $oldIds, $oldByName);
        $activityTargets = $this->detach(Activity::class, $oldIds, $oldByName);

        Place::whereIn('id', $oldIds)->delete();
        $this->command->info('Removed '.count($oldIds).' old Senaru place(s).');

        $categories = $this->ensureCategories($village);
        $created = [];

        foreach (self::PLACES as $row) {
            $created[$row['name']] = Place::create([
                'village_id' => $village->id,
                'category_id' => $categories[$row['category']],
                'name' => $row['name'],
                'slug' => Str::slug($row['name']),
                'description' => $row['description'],
                'address' => self::ADDRESS,
                'phone_number' => self::CONTACT_WA,
                'latitude' => $carried[$row['name']]['latitude'] ?? null,
                'longitude' => $carried[$row['name']]['longitude'] ?? null,
                'image_url' => $carried[$row['name']]['image_url'] ?? null,
                // Not supplied in the sheet — left empty rather than invented.
                'opening_hours' => null,
                'ticket_price' => null,
                'facilities' => [],
                'contact_name' => null,
            ]);
        }

        $this->command->info('Created '.count($created).' Senaru place(s).');

        $this->relink(Article::class, $articleTargets, $created, 'article');
        $this->relink(Activity::class, $activityTargets, $created, 'activity');
    }

    /**
     * Null out place_id on the given model's rows and return [id => old place name].
     *
     * @param  class-string<Model>  $model
     */
    private function detach(string $model, array $oldIds, $oldByName): array
    {
        if (! $oldIds) {
            return [];
        }

        $namesById = $oldByName->mapWithKeys(fn ($place) => [$place->id => $place->name]);

        $targets = $model::whereIn('place_id', $oldIds)
            ->pluck('place_id', 'id')
            ->map(fn ($placeId) => $namesById[$placeId] ?? null)
            ->filter()
            ->all();

        $model::whereIn('place_id', $oldIds)->update(['place_id' => null]);

        return $targets;
    }

    /**
     * Re-point detached rows at the successor of the place they used to hold.
     *
     * @param  class-string<Model>  $model
     */
    private function relink(string $model, array $targets, array $created, string $label): void
    {
        $done = 0;

        foreach ($targets as $id => $oldName) {
            $newName = self::RELINK[$oldName] ?? null;
            $place = $newName ? ($created[$newName] ?? null) : null;

            if (! $place) {
                $this->command->warn("No successor for {$label} previously at \"{$oldName}\" — left unlinked.");

                continue;
            }

            $model::whereKey($id)->update(['place_id' => $place->id]);
            $done++;
        }

        if ($done) {
            $this->command->info("Relinked {$done} {$label}(ies) to their new place.");
        }
    }

    /**
     * The sheet introduces "Alam" and "Budaya". They must be type=service, or
     * the place drops out of the Pariwisata section on the landing page, which
     * filters on that.
     *
     * @return array<string, string> category name => id
     */
    private function ensureCategories(Village $village): array
    {
        $names = array_unique(array_column(self::PLACES, 'category'));
        $ids = [];

        foreach ($names as $name) {
            $ids[$name] = Category::firstOrCreate(
                ['village_id' => $village->id, 'name' => $name],
                ['slug' => Str::slug($name), 'type' => 'service'],
            )->id;
        }

        return $ids;
    }
}
