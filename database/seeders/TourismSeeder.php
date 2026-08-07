<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Place;
use App\Models\Sme;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Fills in the Pariwisata catalogue: tourism detail + a photo on every existing
 * Place, plus the DO & LEARN activities.
 *
 * Photos are placeholders reused from the landing-page set — no Place had an
 * image at all, and the SEE card is a full-bleed photo, so without these the
 * page renders as grey boxes. They are written to the `public` disk and stored
 * as disk-relative paths so the HasImageUrls accessor resolves them per host.
 * Replace them through Filament once real photography exists.
 *
 * The "Trekking Hutan" activity is the sample row from the source spreadsheet,
 * seeded against Senaru because the route it describes (Sendang Gile → Tiu
 * Kelep) is physically in Senaru, not Bayan.
 */
class TourismSeeder extends Seeder
{
    /** Tourism detail keyed by the Place name already in the database. */
    private const PLACE_DETAIL = [
        'Masjid Bayan Beleq' => [
            'opening_hours' => '08.00 - 17.00',
            'ticket_price' => 'Gratis (donasi sukarela)',
            'facilities' => ['Area parkir', 'Toilet', 'Pemandu lokal'],
            'contact_name' => 'Pengurus Masjid',
            'phone_number' => '087853291418',
            'photo' => 'gallery-1.jpg',
        ],
        'Makam Keramat Bayan' => [
            'opening_hours' => '08.00 - 17.00',
            'ticket_price' => 'Gratis',
            'facilities' => ['Area parkir', 'Pemandu lokal'],
            'contact_name' => 'Juru Kunci',
            'phone_number' => '081917901440',
            'photo' => 'gallery-3.jpg',
        ],
        'Sanggar Tenun Bayan' => [
            'opening_hours' => '07.00 - 17.00',
            'ticket_price' => 'Gratis (biaya kelas tenun terpisah)',
            'facilities' => ['Ruang tenun', 'Toko oleh-oleh', 'Toilet'],
            'contact_name' => 'Raden Epta',
            'phone_number' => '081907152407',
            'photo' => 'gallery-5.jpg',
        ],
        'Pasar Tradisional Bayan' => [
            'opening_hours' => '06.00 - 12.00',
            'ticket_price' => 'Gratis',
            'facilities' => ['Area parkir', 'Toilet', 'Warung makan'],
            'contact_name' => 'Pengelola Pasar',
            'phone_number' => '087765431298',
            'photo' => 'gallery-4.jpg',
        ],
        'Air Terjun Sendang Gile' => [
            'opening_hours' => '07.00 - 17.00',
            'ticket_price' => 'Rp 10.000',
            'facilities' => ['Area parkir', 'Toilet', 'Warung makan', 'Pemandu lokal'],
            'contact_name' => 'Pengelola Wisata Senaru',
            'phone_number' => '085944280840',
            'photo' => 'gallery-2.jpg',
        ],
        'Air Terjun Tiu Kelep' => [
            'opening_hours' => '07.00 - 16.00',
            'ticket_price' => 'Rp 15.000',
            'facilities' => ['Pemandu lokal', 'Toilet', 'Jalur trekking'],
            'contact_name' => 'Pengelola Wisata Senaru',
            'phone_number' => '085944280840',
            'photo' => 'gallery-6.jpg',
        ],
        'Pos Pendakian Rinjani Senaru' => [
            'opening_hours' => 'Buka 24 jam',
            'ticket_price' => 'Sesuai tarif TNGR',
            'facilities' => ['Registrasi pendakian', 'Area parkir', 'Toilet', 'Porter & pemandu'],
            'contact_name' => 'Petugas Pos',
            'phone_number' => '08175792178',
            'photo' => 'gallery-3.jpg',
        ],
        'Pusat Informasi Ekowisata Senaru' => [
            'opening_hours' => '08.00 - 16.00',
            'ticket_price' => 'Gratis',
            'facilities' => ['Ruang informasi', 'Area parkir', 'Toilet'],
            'contact_name' => 'Petugas Informasi',
            'phone_number' => '082339210382',
            'photo' => 'gallery-1.jpg',
        ],
    ];

    public function run(): void
    {
        $this->seedPlaceDetail();
        $this->seedActivities();
    }

    private function seedPlaceDetail(): void
    {
        $source = resource_path('js/assets/landing');
        $disk = Storage::disk('public');
        $updated = 0;

        foreach (self::PLACE_DETAIL as $name => $detail) {
            $place = Place::where('name', $name)->first();

            if (! $place) {
                $this->command->warn("Place not found: {$name} — skipped.");

                continue;
            }

            $photo = $detail['photo'];
            $from = $source.DIRECTORY_SEPARATOR.$photo;
            $imageUrl = null;

            if (File::exists($from)) {
                $disk->put('tourism/'.$photo, File::get($from));
                $imageUrl = 'tourism/'.$photo;
            }

            $place->update(array_filter([
                'opening_hours' => $detail['opening_hours'],
                'ticket_price' => $detail['ticket_price'],
                'facilities' => $detail['facilities'],
                'contact_name' => $detail['contact_name'],
                'phone_number' => $detail['phone_number'],
                'image_url' => $imageUrl,
            ], fn ($v) => $v !== null));

            $updated++;
        }

        $this->command->info("Updated {$updated} place(s) with tourism detail + photo.");
    }

    private function seedActivities(): void
    {
        $removed = Activity::count();
        Activity::query()->delete();

        if ($removed) {
            $this->command->info("Removed {$removed} existing activity(ies).");
        }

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

            Activity::create([
                'village_id' => $village->id,
                'place_id' => $place?->id,
                'sme_id' => $sme?->id,
                'type' => $row['type'],
                'name' => $row['name'],
                'slug' => Str::slug($row['name']),
                'short_description' => $row['short'],
                'description' => $row['description'],
                'image_url' => $place?->getRawOriginal('image_url'),
                'highlights' => $row['highlights'],
                'duration' => $row['duration'],
                'best_time' => $row['best_time'],
                'what_to_bring' => $row['bring'],
                'sort_order' => $created,
                'is_active' => true,
            ]);

            $created++;
        }

        $this->command->info("Seeded {$created} activity(ies).");
    }

    private function activityRows(): array
    {
        return [
            [
                'village' => 'bayan',
                'type' => 'learn',
                'name' => 'Menenun Kain Bayan',
                'place' => 'Sanggar Tenun Bayan',
                'organiser' => 'Merti Tenun',
                'short' => 'Belajar menenun langsung dari pengrajin desa.',
                'description' => 'Mengikuti proses tenun dengan alat tenun bukan mesin (ATBM), dari memasang benang hingga menenun motif khas Bayan. Dipandu langsung oleh pengrajin yang sudah menekuninya turun-temurun.',
                'highlights' => ['Motif khas Bayan', 'Alat tenun bukan mesin', 'Praktik langsung'],
                'duration' => '2 - 3 jam',
                'best_time' => 'Pagi (08.00 - 11.00)',
                'bring' => ['Pakaian nyaman', 'Air minum'],
            ],
            [
                'village' => 'bayan',
                'type' => 'learn',
                'name' => 'Menelusuri Masjid Kuno Bayan Beleq',
                'place' => 'Masjid Bayan Beleq',
                'organiser' => null,
                'short' => 'Menyusuri masjid tertua di Pulau Lombok.',
                'description' => 'Berkeliling kompleks masjid kuno beratap alang-alang dan berdinding kayu, sambil mendengar penjelasan mengenai sejarah masuknya Islam di Bayan dan tradisi Wetu Telu yang masih dijaga hingga kini.',
                'highlights' => ['Masjid tertua di Lombok', 'Arsitektur kayu dan alang-alang', 'Tradisi Wetu Telu'],
                'duration' => '45 menit',
                'best_time' => 'Pagi atau sore',
                'bring' => ['Pakaian sopan', 'Kain penutup'],
            ],
            [
                'village' => 'bayan',
                'type' => 'do',
                'name' => 'Menyusuri Pasar Tradisional Bayan',
                'place' => 'Pasar Tradisional Bayan',
                'organiser' => null,
                'short' => 'Berbelanja hasil bumi bersama warga desa.',
                'description' => 'Menyusuri pasar desa di pagi hari, saat hasil kebun dan jajanan pasar baru digelar. Kesempatan melihat langsung komoditas yang ditanam warga Bayan dan berbincang dengan para pedagang.',
                'highlights' => ['Hasil kebun segar', 'Jajanan pasar', 'Interaksi dengan warga'],
                'duration' => '1 - 2 jam',
                'best_time' => 'Pagi (06.00 - 09.00)',
                'bring' => ['Uang tunai', 'Tas belanja'],
            ],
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
