<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A coarse area label for an SME ("Bayan", "Desa Adat Senaru").
 *
 * Deliberately not modelled as a Place: `places` are tourist POIs that surface
 * on the Pariwisata page, and an area name is not a destination. Keeping it as
 * a plain string avoids polluting that listing while still giving the UMKM
 * popup a location to show.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('smes', function (Blueprint $table) {
            $table->string('location_label')->nullable()->after('place_id');
        });
    }

    public function down(): void
    {
        Schema::table('smes', function (Blueprint $table) {
            $table->dropColumn('location_label');
        });
    }
};
