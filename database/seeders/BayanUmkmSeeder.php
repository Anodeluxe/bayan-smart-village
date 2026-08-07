<?php

namespace Database\Seeders;

use App\Models\Community;
use App\Models\Sme;
use App\Models\Village;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Real UMKM data collected in Bayan, replacing the generated demo SMEs.
 *
 * All entries are attached to Desa Bayan so the landing page's UMKM carousel
 * shows the full set; the surveyed area is kept in `location_label`.
 *
 * Phone numbers arrived without their leading zero (a spreadsheet storing them
 * as numbers), so it is restored here — corroborated by the WebGIS GeoJSON,
 * which lists e.g. Kopi Rujak as 081883420402 and Merti as 082341653148.
 */
class BayanUmkmSeeder extends Seeder
{
    public function run(): void
    {
        $village = Village::where('slug', 'bayan')->first();

        if (! $village) {
            $this->command->error('Desa Bayan not found — run VillageSeeder first.');

            return;
        }

        $tenun = Community::where('village_id', $village->id)
            ->where('name', 'Komunitas Penenun Bayan')->first();
        $tani = Community::where('village_id', $village->id)
            ->where('name', 'Komunitas Petani Organik')->first();

        if (! $tenun || ! $tani) {
            $this->command->error('Expected Bayan communities missing — run CommunitySeeder first.');

            return;
        }

        // Offers cascade on delete, so this clears their products too.
        $removed = Sme::count();
        Sme::query()->delete();
        $this->command->info("Removed {$removed} existing SME(s).");

        foreach ($this->rows($tenun->id, $tani->id) as $row) {
            Sme::create($row + [
                'slug' => Str::slug($row['name']),
                'type' => 'product',
                'is_active' => true,
                'is_verified' => true,
            ]);
        }

        $this->command->info('Seeded '.Sme::count().' UMKM for Desa Bayan.');
    }

    private function rows(string $tenun, string $tani): array
    {
        return [
            [
                'community_id' => $tani,
                'name' => 'Kopi Asli Desa',
                'owner_name' => 'Bapak Budi',
                'description' => 'Kopi bubuk asli.',
                'contact_phone' => '08123456789',
                'location_label' => null,
                'business_hours' => null,
            ],
            [
                'community_id' => $tenun,
                'name' => 'Merti Tenun',
                'owner_name' => 'Merti',
                'description' => 'UMKM tenun khas Bayan yang berdiri sejak tahun 2012. Menghadirkan beragam produk tenun seperti kain, selendang, tas, topi, rok, outer, hingga aksesoris dengan motif khas Bayan yang dirancang langsung oleh Ibu Merti dan ditenun oleh para pengrajin lokal.',
                'contact_phone' => '082341653148',
                'location_label' => 'Bayan',
                'business_hours' => ['open' => '07.00', 'close' => '19.00'],
            ],
            [
                'community_id' => $tenun,
                'name' => 'Fetung Bayan Artshop',
                'owner_name' => 'Denda Marni',
                'description' => 'UMKM tenun yang menyediakan berbagai tenun khas Bayan, mulai dari kain, selendang, jong, tas, pouch, hingga outer. Selain menawarkan produk berkualitas.',
                'contact_phone' => null,
                'location_label' => 'Bayan',
                'business_hours' => ['open' => '08.00', 'close' => '20.00'],
            ],
            [
                'community_id' => $tenun,
                'name' => 'Apit Suri Art Shop',
                'owner_name' => 'Denda Sumilik',
                'description' => 'UMKM tenun yang berdiri sejak tahun 2021 dengan seluruh produk yang diproduksi secara mandiri. Toko ini menawarkan kain tenun, sapuq, jong, dan tas khas Bayan yang dibuat mandiri.',
                'contact_phone' => '087865305141',
                'location_label' => 'Bayan',
                'business_hours' => ['open' => '07.00', 'close' => '19.00'],
            ],
            [
                'community_id' => $tenun,
                'name' => 'Jajaq Bayan',
                'owner_name' => 'Septa',
                'description' => 'UMKM yang berdiri sejak tahun 2017 dan memberdayakan anak-anak sekolah dalam proses pembuatan produknya, dengan dukungan pengembangan dari UNESCO. Jajaq Bayan menghasilkan berbagai produk kerajinan dan tenun seperti kain, tote bag, pouch, dan gelang.',
                'contact_phone' => '081907152407',
                'location_label' => 'Bayan',
                'business_hours' => ['open' => '07.00', 'close' => '17.00'],
            ],
            [
                'community_id' => $tani,
                'name' => 'Kopi Rujak',
                'owner_name' => 'Denda Sundari',
                'description' => 'UMKM yang berdiri sejak tahun 2019 dan menghadirkan cita rasa kopi khas dengan racikan unik. Tersedia berbagai varian seperti kopi original, cokelat, vanila, dan jahe yang menggunakan biji kopi robusta maupun arabika serta dipadukan dengan beras, menghasilkan rasa yang khas dan berbeda. Produk dapat dibeli secara langsung maupun melalui pemesanan online.',
                'contact_phone' => '081883420402',
                'location_label' => 'Bayan',
                'business_hours' => ['text' => 'Online'],
            ],
            [
                'community_id' => $tani,
                'name' => 'Madu Trigona Lereng Stampol',
                'owner_name' => 'Amak Nanda',
                'description' => 'Berawal dari sekelompok orang yang gemar mengumpulkan madu dari lebah trigona di hutan, yang akhirnya menjadi pemasukan tambahan.',
                'contact_phone' => null,
                'location_label' => 'Bayan',
                'business_hours' => ['text' => 'Online'],
            ],
        ];
    }
}
