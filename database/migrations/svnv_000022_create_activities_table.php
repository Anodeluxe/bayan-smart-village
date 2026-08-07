<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * "DO & LEARN" activities for the Pariwisata page.
 *
 * `place_id` is the SEE location the activity happens at; `sme_id` is the
 * organiser ("Penyelenggara", drawn from the UMKM & VENDOR list). Both are
 * nullable with onDelete('set null') — an activity outlives the loss of its
 * venue or operator and should not disappear with it.
 *
 * `highlights` and `what_to_bring` are JSON arrays; the source spreadsheet
 * supplies them as `;`-separated text which the seeder/admin splits.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('village_id');
            $table->uuid('place_id')->nullable();
            $table->uuid('sme_id')->nullable();
            $table->enum('type', ['do', 'learn']);
            $table->string('name');
            $table->string('slug');
            $table->text('short_description')->nullable();
            $table->text('description');
            $table->string('image_url')->nullable();
            $table->json('highlights')->nullable();
            $table->string('duration')->nullable();
            $table->string('best_time')->nullable();
            $table->json('what_to_bring')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->foreign('village_id')->references('id')->on('villages')->onDelete('cascade');
            $table->foreign('place_id')->references('id')->on('places')->onDelete('set null');
            $table->foreign('sme_id')->references('id')->on('smes')->onDelete('set null');

            $table->unique(['village_id', 'slug']);
            $table->index(['village_id', 'type', 'is_active']);
            $table->index('sort_order');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
