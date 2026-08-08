<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Adds the DO & LEARN entries supplied by the village for Desa Senaru.
 *
 * The sheet's first row ("Trekking Hutan") is skipped on request — it is
 * already the "Trekking Hutan" activity seeded by TourismSeeder (same short
 * description word-for-word), just missing the extra duration/highlights
 * detail that seeder invented. Re-adding it here would duplicate it.
 *
 * The sheet leaves "Tipe" blank for three rows (Suling Mendewa, Menutu
 * Minangin, Seni Peresean) — all three are cultural/traditional knowledge
 * rather than an outdoor activity, so they are seeded as `learn`. `type` is a
 * non-nullable enum in the schema, so a row cannot be left unclassified.
 *
 * "Lokasi" in the sheet is the same generic village address on every row, not
 * one of the four SEE place names — it does not identify which Place the
 * activity happens at, so `place_id` is left null here rather than guessed.
 * Assign it in Filament if a specific SEE location should be linked.
 *
 * Only what the sheet actually supplies is seeded: `short_description` /
 * `description`. No duration, best time, highlights, or what-to-bring are
 * invented for these — unlike the older TourismSeeder rows.
 */
class SenaruActivitiesSeeder extends Seeder
{
    private const ACTIVITIES = [
        [
            'type' => 'do',
            'name' => 'Senaru River Tubing',
            'short_description' => 'Nikmati pengalaman river tubing yang memacu adrenalin, menyusuri sungai jernih di tengah hutan tropis kaki Gunung Rinjani.',
            'description' => 'Menyusuri aliran sungai jernih menggunakan ban pelampung di tengah rimbunnya hutan tropis Desa Senaru. Arus yang bervariasi, dari tenang hingga menantang, menghadirkan sensasi petualangan yang memacu adrenalin, berpadu dengan udara pegunungan yang sejuk dan panorama alam yang masih alami.',
        ],
        [
            'type' => 'learn',
            'name' => 'Suling Mendewa',
            'short_description' => 'Nikmati alunan sakral Suling Mendewa, musik bambu khas masyarakat adat Bayan yang menyambut setiap tamu dengan kehangatan tradisi dan nilai spiritual yang mendalam.',
            'description' => 'Suling Mendewa merupakan alat musik tradisional khas masyarakat adat Bayan dan Senaru yang memiliki nilai spiritual tinggi. Berbeda dengan suling pada umumnya, alat musik ini hanya dimainkan pada upacara adat atau penyambutan tamu penting. Atraksinya dipadukan dengan pembacaan doa, tarian adat, dan ritual pembersihan alam, menjadikannya simbol keharmonisan antara manusia, alam, dan leluhur dalam tradisi Wetu Telu.',
        ],
        [
            'type' => 'learn',
            'name' => 'Menutu Minangin',
            'short_description' => 'Nikmati pengalaman budaya yang autentik melalui tradisi Menutu Minangin, di mana Anda diajak menumbuk padi bersama masyarakat lokal dan mengenal filosofi kehidupan yang harmonis dengan alam.',
            'description' => 'Menutu Minangin merupakan tradisi adat masyarakat Senaru dalam mengolah padi hasil panen secara tradisional. Proses ini dilakukan oleh kaum perempuan yang duduk melingkar sambil menumbuk padi menggunakan alu dan lesung kayu. Lebih dari sekadar aktivitas pertanian, tradisi ini menjadi simbol kebersamaan, gotong royong, dan rasa syukur atas hasil bumi yang dianugerahkan kepada masyarakat.',
        ],
        [
            'type' => 'learn',
            'name' => 'Seni Peresean',
            // Sheet reuses the Menutu Minangin blurb here verbatim (a copy/paste
            // slip in the source sheet) — kept as supplied rather than rewritten.
            'short_description' => 'Nikmati pengalaman budaya yang autentik melalui tradisi Menutu Minangin, di mana Anda diajak menumbuk padi bersama masyarakat lokal dan mengenal filosofi kehidupan yang harmonis dengan alam.',
            'description' => 'Peresean merupakan seni bela diri tradisional suku Sasak yang mempertandingkan dua pepadu menggunakan rotan (penjalin) dan perisai kulit kerbau (ende). Diiringi alunan musik tradisional, pertunjukan ini tidak hanya menyuguhkan atraksi yang atraktif, tetapi juga mencerminkan nilai keberanian, sportivitas, dan pengendalian diri. Peresean umumnya ditampilkan pada upacara adat, penyambutan tamu, dan festival budaya sebagai wujud pelestarian warisan budaya masyarakat Sasak.',
        ],
        [
            'type' => 'do',
            'name' => 'Trekking Air Terjun',
            'short_description' => 'Rasakan pengalaman trekking yang memikat, menyusuri hutan tropis menuju Air Terjun Sendang Gile dan Tiu Kelep, dua permata alam di kaki Gunung Rinjani yang menawarkan kesejukan dan panorama memukau.',
            'description' => 'Trekking Air Terjun mengajak wisatawan menyusuri hutan tropis menuju Air Terjun Sendang Gile dan Tiu Kelep, dua ikon wisata alam Desa Senaru di kaki Gunung Rinjani. Sendang Gile menawarkan kesegaran air terjun setinggi sekitar 30 meter, sementara Tiu Kelep memikat dengan kolam alami berwarna biru kehijauan dan panorama alam yang masih asri.',
        ],
    ];

    public function run(): void
    {
        $village = Village::where('slug', 'senaru')->first();

        if (! $village) {
            $this->command->error('Desa Senaru not found — nothing seeded.');

            return;
        }

        $nextSort = (int) Activity::where('village_id', $village->id)->max('sort_order') + 1;
        $created = 0;

        foreach (self::ACTIVITIES as $row) {
            $slug = Str::slug($row['name']);

            $activity = Activity::firstOrNew([
                'village_id' => $village->id,
                'slug' => $slug,
            ]);

            if ($activity->exists) {
                $this->command->warn("Activity already exists: {$row['name']} — skipped.");

                continue;
            }

            $activity->fill([
                'type' => $row['type'],
                'name' => $row['name'],
                'short_description' => $row['short_description'],
                'description' => $row['description'],
                'sort_order' => $nextSort,
                'is_active' => true,
            ])->save();

            $nextSort++;
            $created++;
        }

        $this->command->info("Seeded {$created} Senaru activity(ies).");
    }
}
