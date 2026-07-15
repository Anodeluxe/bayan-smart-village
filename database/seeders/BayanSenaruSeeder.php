<?php

namespace Database\Seeders;

use App\Models\Village;
use App\Models\Community;
use App\Models\Category;
use App\Models\Place;
use App\Models\Sme;
use App\Models\Offer;
use App\Models\OfferTag;
use App\Models\OfferEcommerceLink;
use App\Models\OfferImage;
use App\Models\Article;
use App\Models\Image;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BayanSenaruSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding Bayan and Senaru villages...');

        $bayan = $this->createBayan();
        $senaru = $this->createSenaru();

        foreach ([$bayan, $senaru] as $village) {
            $this->seedVillageContent($village);
        }

        $this->command->info('Done.');
        $this->command->info('Bayan:  http://bayan.localhost:8000/');
        $this->command->info('Senaru: http://senaru.localhost:8000/');
    }

    /* ------------------------------------------------------------------ */
    /*  Village records                                                      */
    /* ------------------------------------------------------------------ */

    private function createBayan(): Village
    {
        return Village::create([
            'name'          => 'Desa Bayan',
            'slug'          => 'bayan',
            'description'   => 'Desa adat Bayan adalah penjaga tradisi Wetu Telu di Lombok Utara — rumah bagi Masjid Bayan Beleq, kain tenun turun-temurun, dan ritual adat yang masih hidup di tengah komunitas Sasak.',
            'phone_number'  => '+62 370 661234',
            'email'         => 'info@desabayan.id',
            'address'       => 'Desa Bayan, Kecamatan Bayan, Kabupaten Lombok Utara, NTB 83354',
            'latitude'      => -8.2037,
            'longitude'     => 116.4400,
            'image_url'     => null,
            'is_active'     => true,
            'established_at'=> '1804-01-01 00:00:00',
            'settings'      => ['maintenance_mode' => false],
        ]);
    }

    private function createSenaru(): Village
    {
        return Village::create([
            'name'          => 'Desa Senaru',
            'slug'          => 'senaru',
            'description'   => 'Desa Senaru berdiri di kaki utara Gunung Rinjani — pintu gerbang pendakian, rumah air terjun Sendang Gile dan Tiu Kelep, serta komunitas yang hidup berdampingan dengan hutan hujan tropis.',
            'phone_number'  => '+62 370 662345',
            'email'         => 'info@desasenaru.id',
            'address'       => 'Desa Senaru, Kecamatan Bayan, Kabupaten Lombok Utara, NTB 83354',
            'latitude'      => -8.3268,
            'longitude'     => 116.4021,
            'image_url'     => null,
            'is_active'     => true,
            'established_at'=> '1850-01-01 00:00:00',
            'settings'      => ['maintenance_mode' => false],
        ]);
    }

    /* ------------------------------------------------------------------ */
    /*  Per-village content                                                  */
    /* ------------------------------------------------------------------ */

    private function seedVillageContent(Village $village): void
    {
        $categories  = $this->seedCategories($village);
        $communities = $this->seedCommunities($village);
        $places      = $this->seedPlaces($village, $categories);
        $tags        = $this->seedTags($village);
        $smes        = $this->seedSmes($village, $communities, $places);
        $this->seedOffers($village, $smes, $categories, $tags);
        $this->seedArticles($village, $communities, $places);
        $this->seedImages($village, $places);
    }

    /* ------------------------------------------------------------------ */
    /*  Categories                                                           */
    /* ------------------------------------------------------------------ */

    private function seedCategories(Village $village): \Illuminate\Support\Collection
    {
        $isBayan = $village->slug === 'bayan';

        $productCats = $isBayan
            ? [
                ['name' => 'Tenun Sasak',         'description' => 'Kain tenun tradisional Sasak yang ditenun tangan dengan motif adat'],
                ['name' => 'Kerajinan Bambu',      'description' => 'Anyaman dan kerajinan dari bambu lokal'],
                ['name' => 'Gerabah & Tembikar',   'description' => 'Gerabah tradisional buatan tangan warga Bayan'],
                ['name' => 'Makanan Tradisional',  'description' => 'Olahan pangan khas Sasak-Bayan'],
                ['name' => 'Madu & Herbal',        'description' => 'Madu hutan dan ramuan herbal tradisional'],
            ]
            : [
                ['name' => 'Kopi Rinjani',         'description' => 'Kopi arabika dan robusta dari lereng Rinjani'],
                ['name' => 'Madu Hutan',           'description' => 'Madu liar dari lebah hutan Rinjani'],
                ['name' => 'Kerajinan Rotan',      'description' => 'Anyaman rotan dan bambu buatan warga Senaru'],
                ['name' => 'Produk Herbal',        'description' => 'Tanaman obat dan produk herbal hutan tropis'],
                ['name' => 'Souvenir Pendaki',     'description' => 'Cendera mata dan perlengkapan pendakian lokal'],
            ];

        $serviceCats = $isBayan
            ? [
                ['name' => 'Situs Budaya',         'description' => 'Situs adat, masjid, dan tempat bersejarah Bayan'],
                ['name' => 'Kegiatan Adat',        'description' => 'Upacara, pertunjukan seni, dan kegiatan tradisi'],
                ['name' => 'Kuliner Lokal',        'description' => 'Warung dan restoran masakan Sasak khas Bayan'],
            ]
            : [
                ['name' => 'Wisata Air Terjun',    'description' => 'Air terjun dan destinasi alam sekitar Senaru'],
                ['name' => 'Pendakian Rinjani',    'description' => 'Jalur pendakian dan jasa pemandu gunung'],
                ['name' => 'Ekowisata Hutan',      'description' => 'Trekking, bird-watching, dan wisata hutan tropis'],
            ];

        $cats = collect();
        foreach ($productCats as $d) {
            $cats->push(Category::create([
                'village_id'  => $village->id,
                'name'        => $d['name'],
                'slug'        => Str::slug($d['name'] . '-' . $village->slug),
                'description' => $d['description'],
                'type'        => 'product',
            ]));
        }
        foreach ($serviceCats as $d) {
            $cats->push(Category::create([
                'village_id'  => $village->id,
                'name'        => $d['name'],
                'slug'        => Str::slug($d['name'] . '-' . $village->slug),
                'description' => $d['description'],
                'type'        => 'service',
            ]));
        }

        return $cats;
    }

    /* ------------------------------------------------------------------ */
    /*  Communities                                                          */
    /* ------------------------------------------------------------------ */

    private function seedCommunities(Village $village): \Illuminate\Support\Collection
    {
        $isBayan = $village->slug === 'bayan';

        $data = $isBayan
            ? [
                ['name' => 'Komunitas Penenun Bayan',     'description' => 'Kelompok penenun kain tradisional Sasak dari Desa Bayan'],
                ['name' => 'Kelompok Pengrajin Bambu',    'description' => 'Pengrajin anyaman bambu dan rotan dari Bayan'],
                ['name' => 'Komunitas Petani Organik',    'description' => 'Petani padi dan sayuran organik Desa Bayan'],
            ]
            : [
                ['name' => 'Komunitas Pemandu Rinjani',  'description' => 'Pemandu gunung bersertifikat dan porter lokal Senaru'],
                ['name' => 'Kelompok Petani Kopi',       'description' => 'Petani kopi arabika di lereng Rinjani, Senaru'],
                ['name' => 'Komunitas Wisata Alam',      'description' => 'Pengelola wisata alam dan ekowisata hutan Senaru'],
            ];

        $communities = collect();
        foreach ($data as $d) {
            $communities->push(Community::create([
                'village_id'  => $village->id,
                'name'        => $d['name'],
                'slug'        => Str::slug($d['name']),
                'description' => $d['description'],
                'is_active'   => true,
            ]));
        }

        return $communities;
    }

    /* ------------------------------------------------------------------ */
    /*  Places                                                               */
    /* ------------------------------------------------------------------ */

    private function seedPlaces(Village $village, \Illuminate\Support\Collection $categories): \Illuminate\Support\Collection
    {
        $isBayan = $village->slug === 'bayan';

        // Map place cat name → category name in this village
        $cat = fn(string $name) => $categories->where('name', $name)->first()
            ?? $categories->where('type', 'service')->first();

        $placesData = $isBayan
            ? [
                [
                    'name'        => 'Masjid Bayan Beleq',
                    'cat'         => 'Situs Budaya',
                    'description' => 'Masjid tertua di Lombok, berdiri sejak abad ke-16. Terbuat dari bambu dan ijuk, menjadi pusat ritual Wetu Telu dan warisan yang diakui nasional.',
                    'address'     => 'Dusun Bayan Timur, Desa Bayan',
                    'latitude'    => -8.2036,
                    'longitude'   => 116.4405,
                    'phone_number'=> null,
                ],
                [
                    'name'        => 'Makam Keramat Bayan',
                    'cat'         => 'Situs Budaya',
                    'description' => 'Kompleks pemakaman leluhur Bayan yang diyakini sebagai cikal bakal masyarakat Sasak. Tempat ritual tahunan adat Bayan Beleq diselenggarakan.',
                    'address'     => 'Dusun Bayan Barat, Desa Bayan',
                    'latitude'    => -8.2041,
                    'longitude'   => 116.4395,
                    'phone_number'=> null,
                ],
                [
                    'name'        => 'Sanggar Tenun Bayan',
                    'cat'         => 'Kegiatan Adat',
                    'description' => 'Pusat kerajinan tenun tradisional Sasak. Pengunjung dapat menyaksikan proses menenun dan membeli kain langsung dari pengrajin.',
                    'address'     => 'Jl. Raya Bayan, Desa Bayan',
                    'latitude'    => -8.2045,
                    'longitude'   => 116.4410,
                    'phone_number'=> '+62 812 3456 7890',
                ],
                [
                    'name'        => 'Pasar Tradisional Bayan',
                    'cat'         => 'Kuliner Lokal',
                    'description' => 'Pasar mingguan yang menjual produk lokal: hasil pertanian, kain tenun, gerabah, dan kuliner khas Sasak-Bayan.',
                    'address'     => 'Pusat Desa Bayan',
                    'latitude'    => -8.2030,
                    'longitude'   => 116.4415,
                    'phone_number'=> null,
                ],
            ]
            : [
                [
                    'name'        => 'Air Terjun Sendang Gile',
                    'cat'         => 'Wisata Air Terjun',
                    'description' => 'Air terjun bertingkat dua dengan ketinggian 30 meter, dikelilingi hutan hujan tropis. Dapat dicapai 20 menit jalan kaki dari pintu gerbang Senaru.',
                    'address'     => 'Kawasan Wisata Senaru, Desa Senaru',
                    'latitude'    => -8.3302,
                    'longitude'   => 116.4055,
                    'phone_number'=> null,
                ],
                [
                    'name'        => 'Air Terjun Tiu Kelep',
                    'cat'         => 'Wisata Air Terjun',
                    'description' => 'Air terjun tinggi 45 meter dengan kolam alami di bawahnya. Tersembunyi di dalam hutan, dapat dicapai 45 menit dari Sendang Gile.',
                    'address'     => 'Kawasan Hutan Rinjani, Senaru',
                    'latitude'    => -8.3350,
                    'longitude'   => 116.4080,
                    'phone_number'=> null,
                ],
                [
                    'name'        => 'Pos Pendakian Rinjani Senaru',
                    'cat'         => 'Pendakian Rinjani',
                    'description' => 'Gerbang resmi pendakian Rinjani via Senaru. Fasilitas registrasi, porter, dan pemandu lokal berlisensi tersedia di sini.',
                    'address'     => 'Jl. Rinjani, Desa Senaru',
                    'latitude'    => -8.3268,
                    'longitude'   => 116.4021,
                    'phone_number'=> '+62 370 663456',
                ],
                [
                    'name'        => 'Pusat Informasi Ekowisata Senaru',
                    'cat'         => 'Ekowisata Hutan',
                    'description' => 'Pusat informasi wisata alam Senaru: peta jalur, jadwal pendakian, bird-watching, dan tur hutan dipandu oleh naturalis lokal.',
                    'address'     => 'Jl. Utama Senaru, Desa Senaru',
                    'latitude'    => -8.3255,
                    'longitude'   => 116.4015,
                    'phone_number'=> '+62 370 664567',
                ],
            ];

        $places = collect();
        foreach ($placesData as $d) {
            $places->push(Place::create([
                'village_id'   => $village->id,
                'category_id'  => $cat($d['cat'])->id,
                'name'         => $d['name'],
                'slug'         => Str::slug($d['name']),
                'description'  => $d['description'],
                'address'      => $d['address'],
                'latitude'     => $d['latitude'],
                'longitude'    => $d['longitude'],
                'phone_number' => $d['phone_number'],
            ]));
        }

        return $places;
    }

    /* ------------------------------------------------------------------ */
    /*  Tags                                                                 */
    /* ------------------------------------------------------------------ */

    private function seedTags(Village $village): \Illuminate\Support\Collection
    {
        $isBayan = $village->slug === 'bayan';

        $tagNames = $isBayan
            ? ['Handmade', 'Tenun', 'Tradisional', 'Adat Sasak', 'Lokal', 'Bambu', 'Organik', 'Premium', 'Hadiah', 'Souvenir']
            : ['Organik', 'Lokal', 'Kopi', 'Hutan', 'Premium', 'Herbal', 'Handmade', 'Souvenir', 'Petualangan', 'Rinjani'];

        $tags = collect();
        foreach ($tagNames as $name) {
            $tags->push(OfferTag::create([
                'village_id'  => $village->id,
                'name'        => $name,
                'slug'        => Str::slug($name . '-' . $village->slug),
                'usage_count' => rand(5, 30),
            ]));
        }

        return $tags;
    }

    /* ------------------------------------------------------------------ */
    /*  SMEs                                                                 */
    /* ------------------------------------------------------------------ */

    private function seedSmes(Village $village, \Illuminate\Support\Collection $communities, \Illuminate\Support\Collection $places): \Illuminate\Support\Collection
    {
        $isBayan = $village->slug === 'bayan';

        $smesData = $isBayan
            ? [
                [
                    'community' => 0, // index into $communities
                    'name'      => 'Rumah Tenun Inaq Sari',
                    'owner'     => 'Inaq Sari',
                    'desc'      => 'Usaha tenun keluarga yang menghasilkan kain songket dan ragi genep bermotif adat Bayan. Aktif sejak 1982.',
                    'type'      => 'product',
                    'place'     => 2,
                ],
                [
                    'community' => 0,
                    'name'      => 'Tenun Sasak Bu Aminah',
                    'owner'     => 'Aminah Saputri',
                    'desc'      => 'Penenun generasi ketiga yang mengajarkan tenun tradisional kepada generasi muda Bayan.',
                    'type'      => 'product',
                    'place'     => 2,
                ],
                [
                    'community' => 1,
                    'name'      => 'Kerajinan Bambu Pak Wirya',
                    'owner'     => 'I Wayan Wirya',
                    'desc'      => 'Pengrajin anyaman bambu: keranjang, tikar, dan perabot rumah tangga dari bambu hutan sekitar Bayan.',
                    'type'      => 'product',
                    'place'     => null,
                ],
                [
                    'community' => 2,
                    'name'      => 'Madu Hutan Bayan Asli',
                    'owner'     => 'Lalu Hamdi',
                    'desc'      => 'Madu hutan liar yang dipanen secara tradisional dari lebah trigona dan apis dorsata di hutan sekitar Bayan.',
                    'type'      => 'product',
                    'place'     => null,
                ],
                [
                    'community' => 2,
                    'name'      => 'Dapur Sasak Bu Rohani',
                    'owner'     => 'Rohani Dewi',
                    'desc'      => 'Warung masakan Sasak khas Bayan: beberuk, ayam taliwang versi asli, dan sate rembige.',
                    'type'      => 'service',
                    'place'     => 3,
                ],
            ]
            : [
                [
                    'community' => 0,
                    'name'      => 'Rinjani Coffee Pak Dedi',
                    'owner'     => 'Dedi Kurniawan',
                    'desc'      => 'Kebun dan pengolahan kopi arabika di ketinggian 800 mdpl. Biji dipetik tangan, diproses natural dan honey.',
                    'type'      => 'product',
                    'place'     => null,
                ],
                [
                    'community' => 0,
                    'name'      => 'Madu Lebah Rinjani',
                    'owner'     => 'Hamzan Wadi',
                    'desc'      => 'Madu lebah hutan dari sarang alami di kawasan hutan Rinjani. Dipanen tanpa merusak ekosistem.',
                    'type'      => 'product',
                    'place'     => null,
                ],
                [
                    'community' => 1,
                    'name'      => 'Anyaman Rotan Senaru',
                    'owner'     => 'Nur Aini',
                    'desc'      => 'Kerajinan anyaman rotan dan bambu: tas, topi, dan aksesoris untuk pendaki Rinjani.',
                    'type'      => 'product',
                    'place'     => null,
                ],
                [
                    'community' => 2,
                    'name'      => 'Senaru Eco Trek',
                    'owner'     => 'Bq. Murniati',
                    'desc'      => 'Jasa tur alam: trekking ke air terjun, bird-watching, dan tur desa untuk wisatawan mancanegara.',
                    'type'      => 'service',
                    'place'     => 2,
                ],
                [
                    'community' => 2,
                    'name'      => 'Warung Alam Senaru',
                    'owner'     => 'Rahayu Sari',
                    'desc'      => 'Warung makan di tepi jalan menuju Rinjani. Menyajikan masakan Sasak dan minuman kopi Rinjani.',
                    'type'      => 'service',
                    'place'     => 3,
                ],
            ];

        $smes = collect();
        foreach ($smesData as $d) {
            $community = $communities->values()[$d['community']] ?? $communities->first();
            $place = isset($d['place']) && $d['place'] !== null ? $places->values()[$d['place']] ?? null : null;

            $smes->push(Sme::create([
                'community_id' => $community->id,
                'place_id'     => $place?->id,
                'name'         => $d['name'],
                'slug'         => Str::slug($d['name']),
                'description'  => $d['desc'],
                'owner_name'   => $d['owner'],
                'type'         => $d['type'],
                'is_active'    => true,
                'is_verified'  => true,
            ]));
        }

        return $smes;
    }

    /* ------------------------------------------------------------------ */
    /*  Offers                                                               */
    /* ------------------------------------------------------------------ */

    private function seedOffers(Village $village, \Illuminate\Support\Collection $smes, \Illuminate\Support\Collection $categories, \Illuminate\Support\Collection $tags): void
    {
        $isBayan = $village->slug === 'bayan';

        $offerData = $isBayan
            ? [
                // Rumah Tenun Inaq Sari (SME 0)
                ['sme' => 0, 'name' => 'Kain Songket Bayan Motif Ragi Genep', 'cat' => 'Tenun Sasak', 'price' => 850000, 'unit' => 'lembar', 'short' => 'Kain songket tulis tangan bermotif ragi genep, simbol kesempurnaan dalam tradisi Bayan. Dikerjakan 2–4 minggu per lembar.', 'avail' => 'available', 'featured' => true, 'tags' => ['Tenun', 'Handmade', 'Adat Sasak', 'Premium']],
                ['sme' => 0, 'name' => 'Selendang Tenun Motif Wayang', 'cat' => 'Tenun Sasak', 'price' => 380000, 'unit' => 'helai', 'short' => 'Selendang panjang bermotif wayang — karya penenun senior Desa Bayan, cocok sebagai cendera mata premium.', 'avail' => 'available', 'featured' => false, 'tags' => ['Tenun', 'Handmade', 'Souvenir']],
                // Bu Aminah (SME 1)
                ['sme' => 1, 'name' => 'Sarung Sutra Sasak Bayan', 'cat' => 'Tenun Sasak', 'price' => 1200000, 'unit' => 'helai', 'short' => 'Sarung sutra Sasak bermotif geometri kuno. Pewarna alami dari tanaman lokal Lombok Utara.', 'avail' => 'on_demand', 'featured' => true, 'tags' => ['Tenun', 'Premium', 'Adat Sasak', 'Handmade']],
                // Pak Wirya (SME 2)
                ['sme' => 2, 'name' => 'Keranjang Anyam Bambu Bayan', 'cat' => 'Kerajinan Bambu', 'price' => 75000, 'unit' => 'buah', 'short' => 'Keranjang anyaman bambu petung dari hutan Bayan. Kuat, ringan, dan ramah lingkungan.', 'avail' => 'available', 'featured' => false, 'tags' => ['Bambu', 'Handmade', 'Lokal']],
                ['sme' => 2, 'name' => 'Set Piring Anyam Bambu', 'cat' => 'Kerajinan Bambu', 'price_min' => 150000, 'price_max' => 250000, 'unit' => 'set', 'short' => 'Set piring dan mangkuk anyaman bambu untuk sajian tradisional. Pilihan isi 4 atau 6 pcs.', 'avail' => 'available', 'featured' => false, 'tags' => ['Bambu', 'Handmade', 'Hadiah']],
                // Madu Hutan (SME 3)
                ['sme' => 3, 'name' => 'Madu Trigona Hutan Bayan 250ml', 'cat' => 'Madu & Herbal', 'price' => 95000, 'unit' => 'botol', 'short' => 'Madu lebah trigona liar dari hutan Bayan. Asam, kaya antioksidan, dipanen tanpa bahan kimia.', 'avail' => 'seasonal', 'featured' => true, 'tags' => ['Organik', 'Lokal', 'Madu Hutan']],
                ['sme' => 3, 'name' => 'Madu Apis Dorsata 500ml', 'cat' => 'Madu & Herbal', 'price' => 165000, 'unit' => 'botol', 'short' => 'Madu pahit dari lebah apis dorsata hutan tua di sekitar Bayan. Khasiat tinggi untuk imunitas.', 'avail' => 'seasonal', 'featured' => false, 'tags' => ['Organik', 'Premium', 'Herbal']],
            ]
            : [
                // Rinjani Coffee (SME 0)
                ['sme' => 0, 'name' => 'Kopi Arabika Rinjani Natural 250g', 'cat' => 'Kopi Rinjani', 'price' => 85000, 'unit' => 'pack', 'short' => 'Kopi arabika single origin dari ketinggian 800 mdpl Senaru. Proses natural: fruity, body medium.', 'avail' => 'available', 'featured' => true, 'tags' => ['Kopi', 'Organik', 'Premium', 'Rinjani']],
                ['sme' => 0, 'name' => 'Kopi Arabika Rinjani Honey Process 250g', 'cat' => 'Kopi Rinjani', 'price' => 95000, 'unit' => 'pack', 'short' => 'Proses honey — manis karamel dan floral. Dipetik merah, dijemur 3 minggu di lahan kebun.', 'avail' => 'available', 'featured' => false, 'tags' => ['Kopi', 'Premium', 'Lokal']],
                // Madu Rinjani (SME 1)
                ['sme' => 1, 'name' => 'Madu Hutan Rinjani 500ml', 'cat' => 'Madu Hutan', 'price' => 185000, 'unit' => 'botol', 'short' => 'Madu lebah hutan dari kawasan lindung Rinjani. Dipanen dari sarang alami, murni tanpa campuran.', 'avail' => 'seasonal', 'featured' => true, 'tags' => ['Madu Hutan', 'Organik', 'Premium', 'Hutan']],
                ['sme' => 1, 'name' => 'Propolis Lebah Hutan Rinjani 30ml', 'cat' => 'Madu Hutan', 'price' => 120000, 'unit' => 'botol', 'short' => 'Propolis dari lebah hutan Rinjani. Antibakteri alami untuk daya tahan tubuh.', 'avail' => 'available', 'featured' => false, 'tags' => ['Herbal', 'Organik', 'Premium']],
                // Anyaman Rotan (SME 2)
                ['sme' => 2, 'name' => 'Topi Rotan Pendaki Rinjani', 'cat' => 'Kerajinan Rotan', 'price' => 125000, 'unit' => 'buah', 'short' => 'Topi lebar anyaman rotan — ringan, kuat, dan cocok untuk pendakian. Dibuat tangan oleh warga Senaru.', 'avail' => 'available', 'featured' => false, 'tags' => ['Handmade', 'Souvenir', 'Rinjani', 'Petualangan']],
                ['sme' => 2, 'name' => 'Tas Anyam Rotan Senaru', 'cat' => 'Kerajinan Rotan', 'price' => 195000, 'unit' => 'buah', 'short' => 'Tas jinjing anyaman rotan kombinasi bambu. Khas Senaru, sering dicari sebagai oleh-oleh pendakian.', 'avail' => 'available', 'featured' => true, 'tags' => ['Handmade', 'Souvenir', 'Lokal']],
                // Herbal (SME 1 secondary)
                ['sme' => 1, 'name' => 'Paket Herbal Hutan Rinjani', 'cat' => 'Produk Herbal', 'price' => 75000, 'unit' => 'paket', 'short' => 'Campuran tanaman obat hutan Rinjani: jahe merah, temulawak, dan daun kratom. Siap seduh.', 'avail' => 'available', 'featured' => false, 'tags' => ['Herbal', 'Organik', 'Hutan']],
            ];

        $productCats = $categories->where('type', 'product');

        foreach ($offerData as $d) {
            $sme = $smes->values()[$d['sme']] ?? $smes->first();
            $cat = $productCats->where('name', $d['cat'])->first() ?? $productCats->first();

            $offerAttrs = [
                'sme_id'            => $sme->id,
                'category_id'       => $cat?->id,
                'name'              => $d['name'],
                'slug'              => Str::slug($d['name']),
                'short_description' => $d['short'],
                'availability'      => $d['avail'],
                'is_active'         => true,
                'is_featured'       => $d['featured'],
            ];

            if (isset($d['price'])) {
                $offerAttrs['price'] = $d['price'];
            }
            if (isset($d['price_min'])) {
                $offerAttrs['price_range_min'] = $d['price_min'];
                $offerAttrs['price_range_max'] = $d['price_max'];
            }
            if (isset($d['unit'])) {
                $offerAttrs['price_unit'] = $d['unit'];
            }

            $offer = Offer::create($offerAttrs);

            // Tags
            $offerTagIds = $tags->whereIn('name', $d['tags'] ?? [])->pluck('id');
            if ($offerTagIds->isNotEmpty()) {
                $offer->tags()->attach($offerTagIds);
            }

            // E-commerce link (WhatsApp for all local products)
            OfferEcommerceLink::create([
                'offer_id'    => $offer->id,
                'platform'    => 'whatsapp',
                'store_name'  => $sme->name,
                'product_url' => 'https://wa.me/6281234567890',
                'is_active'   => true,
                'sort_order'  => 0,
            ]);
        }
    }

    /* ------------------------------------------------------------------ */
    /*  Articles                                                             */
    /* ------------------------------------------------------------------ */

    private function seedArticles(Village $village, \Illuminate\Support\Collection $communities, \Illuminate\Support\Collection $places): void
    {
        $isBayan = $village->slug === 'bayan';

        $articles = $isBayan
            ? [
                [
                    'title'   => 'Mengenal Wetu Telu: Kepercayaan Asli Masyarakat Bayan',
                    'content' => '<p>Wetu Telu adalah sistem kepercayaan yang berakar dari perpaduan Islam dan tradisi lokal Sasak. Di Desa Bayan, tradisi ini masih dijaga oleh segelintir komunitas yang mewarisi ajaran leluhur mereka selama berabad-abad.</p><p>Berbeda dengan Islam lima waktu (Waktu Lima), Wetu Telu menjalankan shalat tiga waktu dan memiliki kalender ritual tersendiri yang mengatur kapan upacara adat, panen, dan pernikahan boleh dilaksanakan.</p><p>Masjid Bayan Beleq — yang berdiri sejak abad ke-16 — menjadi pusat dari seluruh kegiatan spiritual dan adat masyarakat Wetu Telu Bayan.</p>',
                    'featured' => true,
                    'place'    => 0,
                ],
                [
                    'title'   => 'Proses Menenun: Dari Kapas hingga Kain Songket Bayan',
                    'content' => '<p>Menenun di Bayan bukan sekadar kerajinan — ini adalah ritual yang diturunkan dari ibu ke anak perempuan selama berabad-abad. Proses dimulai dari memintal kapas, mewarnai benang dengan pewarna alami (daun nila, kulit kayu, dan akar tanaman hutan), hingga proses tenun yang bisa memakan waktu berbulan-bulan untuk satu lembar kain upacara.</p><p>Motif ragi genep adalah motif paling sakral — hanya boleh dipakai dalam upacara pernikahan dan kematian. Setiap motif menyimpan cerita dan simbol yang hanya diketahui oleh penenun senior.</p>',
                    'featured' => true,
                    'place'    => 2,
                ],
                [
                    'title'   => 'Masjid Bayan Beleq: Warisan Abad 16 yang Masih Tegak Berdiri',
                    'content' => '<p>Di antara rerumputan dan pepohonan tua, Masjid Bayan Beleq berdiri dengan tenang — terbuat dari bambu, kayu, dan ijuk tanpa satu pun paku besi. Dibangun sekitar abad ke-16 oleh Gaos Abd Razak, masjid ini diyakini sebagai masjid tertua di Lombok.</p><p>Bangunannya tidak pernah direnovasi besar sejak didirikan. Setiap material yang diganti menggunakan bahan dan teknik yang sama persis seperti aslinya — termasuk tiang utama yang diganti secara ritual setiap beberapa dekade.</p>',
                    'featured' => false,
                    'place'    => 0,
                ],
            ]
            : [
                [
                    'title'   => 'Mendaki Rinjani via Senaru: Panduan untuk Pendaki Pertama',
                    'content' => '<p>Jalur Senaru adalah jalur pendakian Rinjani yang paling populer dan paling lengkap fasilitasnya. Dari gerbang Senaru di ketinggian 601 mdpl, pendaki melewati hutan hujan tropis yang rapat sebelum mencapai padang savana di ketinggian 2.000 mdpl.</p><p>Perjalanan normal ke Danau Segara Anak memakan waktu 2 hari dari gerbang Senaru. Untuk mencapai puncak (3.726 mdpl), tambahkan satu hari lagi via jalur berpasir yang menantang.</p><p>Semua pendaki wajib menggunakan pemandu lokal berlisensi dari Senaru. Ini tidak hanya memastikan keselamatan, tapi juga langsung mendukung ekonomi warga desa.</p>',
                    'featured' => true,
                    'place'    => 2,
                ],
                [
                    'title'   => 'Air Terjun Tiu Kelep: Permata Tersembunyi Senaru',
                    'content' => '<p>Jika Sendang Gile adalah air terjun yang semua orang kunjungi, Tiu Kelep adalah yang dicari oleh mereka yang mau sedikit berjuang. Lokasinya 45 menit berjalan dari Sendang Gile, melewati jembatan gantung di atas sungai berbatu dan hutan yang semakin rapat.</p><p>Tingginya 45 meter, dan kolam di bawahnya cukup dalam untuk berenang. Kabut air yang terbawa angin membuat suhu di sekitarnya 5-8 derajat lebih dingin dari jalur masuk — sensasi yang sempurna setelah pendakian singkat.</p>',
                    'featured' => true,
                    'place'    => 1,
                ],
                [
                    'title'   => 'Kopi Rinjani: Dari Kebun di 800 mdpl ke Cangkir Anda',
                    'content' => '<p>Kopi arabika yang tumbuh di lereng Rinjani, Senaru, mendapat keuntungan dari dua hal: tanah vulkanik yang subur dan ketinggian yang sempurna untuk kopi specialty. Petani seperti Pak Dedi menanam varietas typica dan bourbon di ketinggian antara 700-900 mdpl.</p><p>Proses panen dilakukan sepenuhnya manual — hanya buah merah matang yang dipetik. Ini memperlambat produksi, tapi menghasilkan kopi dengan profil rasa yang jauh lebih bersih dan kompleks dibanding kebun dataran rendah.</p>',
                    'featured' => false,
                    'place'    => null,
                ],
            ];

        foreach ($articles as $d) {
            $place = isset($d['place']) && $d['place'] !== null ? $places->values()[$d['place']] ?? null : null;
            $community = $communities->first();

            Article::create([
                'village_id'    => $village->id,
                'community_id'  => $community->id,
                'place_id'      => $place?->id,
                'title'         => $d['title'],
                'slug'          => Str::slug($d['title']),
                'content'       => $d['content'],
                'is_published'  => true,
                'is_featured'   => $d['featured'],
                'published_at'  => now()->subDays(rand(1, 90)),
            ]);
        }
    }

    /* ------------------------------------------------------------------ */
    /*  Images                                                               */
    /* ------------------------------------------------------------------ */

    private function seedImages(Village $village, \Illuminate\Support\Collection $places): void
    {
        $seeds = $village->slug === 'bayan'
            ? ['bayan-masjid', 'bayan-tenun', 'bayan-adat', 'bayan-pasar', 'bayan-ritual', 'bayan-bambu', 'bayan-alam']
            : ['senaru-waterfall', 'senaru-forest', 'senaru-rinjani', 'senaru-kopi', 'senaru-trek', 'senaru-desa', 'senaru-madu'];

        foreach ($seeds as $i => $seed) {
            Image::create([
                'village_id' => $village->id,
                'place_id'   => $places->values()[$i % $places->count()]?->id,
                'image_url'  => "https://picsum.photos/seed/{$seed}/800/600",
                'caption'    => null,
                'is_featured'=> true,
                'sort_order' => $i,
            ]);
        }
    }
}
