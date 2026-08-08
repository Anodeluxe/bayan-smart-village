<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Place;
use App\Models\Sme;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Fills in the Pariwisata catalogue for Senaru: tourism detail on its existing
 * Places, plus the DO & LEARN activity from the source spreadsheet.
 *
 * Deliberately assigns no photos. An earlier version copied landing-page images
 * onto every Place as placeholders, which put a drummer on a waterfall — wrong
 * content reads worse than no content. Real photography goes in via Filament.
 *
 * Bayan is absent on purpose: it has no verified tourism data yet.
 *
 * Activities use updateOrCreate rather than a wipe-and-reseed, so re-running
 * this never destroys entries added by hand through the admin.
 */
class TourismSeeder extends Seeder
{
    /** Tourism detail keyed by the Place name already in the database. */
    private const PLACE_DETAIL = [
        'Air Terjun Sendang Gile' => [
            'opening_hours' => '07.00 - 17.00',
            'ticket_price' => 'Rp 10.000',
            'facilities' => ['Area parkir', 'Toilet', 'Warung makan', 'Pemandu lokal'],
            'contact_name' => 'Pengelola Wisata Senaru',
            'phone_number' => '085944280840',
        ],
        'Air Terjun Tiu Kelep' => [
            'opening_hours' => '07.00 - 16.00',
            'ticket_price' => 'Rp 15.000',
            'facilities' => ['Pemandu lokal', 'Toilet', 'Jalur trekking'],
            'contact_name' => 'Pengelola Wisata Senaru',
            'phone_number' => '085944280840',
        ],
        'Pos Pendakian Rinjani Senaru' => [
            'opening_hours' => 'Buka 24 jam',
            'ticket_price' => 'Sesuai tarif TNGR',
            'facilities' => ['Registrasi pendakian', 'Area parkir', 'Toilet', 'Porter & pemandu'],
            'contact_name' => 'Petugas Pos',
            'phone_number' => '08175792178',
        ],
        'Pusat Informasi Ekowisata Senaru' => [
            'opening_hours' => '08.00 - 16.00',
            'ticket_price' => 'Gratis',
            'facilities' => ['Ruang informasi', 'Area parkir', 'Toilet'],
            'contact_name' => 'Petugas Informasi',
            'phone_number' => '082339210382',
        ],
    ];

    public function run(): void
    {
        $this->seedPlaceDetail();
        $this->seedActivities();
    }

    private function seedPlaceDetail(): void
    {
        $updated = 0;

        foreach (self::PLACE_DETAIL as $name => $detail) {
            $place = Place::where('name', $name)->first();

            if (! $place) {
                $this->command->warn("Place not found: {$name} — skipped.");

                continue;
            }

            $place->update(array_filter([
                'opening_hours' => $detail['opening_hours'],
                'ticket_price' => $detail['ticket_price'],
                'facilities' => $detail['facilities'],
                'contact_name' => $detail['contact_name'],
                'phone_number' => $detail['phone_number'],
            ], fn ($v) => $v !== null));

            $updated++;
        }

        $this->command->info("Updated {$updated} place(s) with tourism detail.");
    }

    private function seedActivities(): void
    {
        $created = 0;

        foreach ($this->activityRows() as $row) {
            $village = Village::where('slug', $row['village'])->first();

            if (! $village) {
                continue;
            }

            $place = $row['place']
                ? Place::where('village_id', $village->id)->where('name', $row['place'])->first()
                : null;

            $sme = $row['organiser']
                ? Sme::where('name', $row['organiser'])->first()
                : null;

            Activity::updateOrCreate(
                [
                    'village_id' => $village->id,
                    'slug' => Str::slug($row['name']),
                ],
                [
                'place_id' => $place?->id,
                'sme_id' => $sme?->id,
                'type' => $row['type'],
                'name' => $row['name'],
                'short_description' => $row['short'],
                'description' => $row['description'],
                'highlights' => $row['highlights'],
                'duration' => $row['duration'],
                'best_time' => $row['best_time'],
                'what_to_bring' => $row['bring'],
                'sort_order' => $created,
                'is_active' => true,
                ]
            );

            $created++;
        }

        $this->command->info("Seeded/updated {$created} activity(ies).");
    }

    private function activityRows(): array
    {
        return [
            [
                // The sample row supplied in the source spreadsheet.
                'village' => 'senaru',
                'type' => 'do',
                'name' => 'Trekking Hutan',
                'place' => 'Air Terjun Sendang Gile',
                'organiser' => null,
                'short' => 'Petualangan menembus hutan tropis menuju air terjun tersembunyi.',
                'description' => 'Perjalanan trekking sekitar 45 menit dari Sendang Gile menembus hutan Taman Nasional Gunung Rinjani. Menyeberangi sungai jernih dan menikmati kesejukan alam sebelum tiba di Tiu Kelep yang megah. Dipercaya, mandi di sini membuat awet muda.',
                'highlights' => ['sunrise', 'sunset', 'pemandangan bintang malam'],
                'duration' => '45 menit',
                'best_time' => 'Pagi',
                'bring' => ['Alas kaki anti selip', 'Baju ganti', 'Air minum'],
            ],
        ];
    }
}
