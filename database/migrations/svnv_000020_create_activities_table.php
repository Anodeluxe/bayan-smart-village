<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Migration: svnv_000020_create_activities_table.php
return new class extends Migration
{
    public function up()
    {
        Schema::create('activities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('village_id');
            $table->uuid('place_id')->nullable();
            $table->uuid('sme_id')->nullable();
            $table->uuid('category_id')->nullable();
            $table->enum('type', ['do', 'learn']);
            $table->string('name');
            $table->string('slug');
            $table->string('short_description', 500)->nullable();
            $table->text('description');
            $table->string('image_url')->nullable();
            $table->json('highlights')->nullable();
            $table->string('duration', 100)->nullable();
            $table->string('best_time', 150)->nullable();
            $table->json('what_to_bring')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->foreign('village_id')->references('id')->on('villages')->onDelete('cascade');
            $table->foreign('place_id')->references('id')->on('places')->nullOnDelete();
            $table->foreign('sme_id')->references('id')->on('smes')->nullOnDelete();
            $table->foreign('category_id')->references('id')->on('categories')->nullOnDelete();

            $table->unique(['village_id', 'slug']);
            $table->index(['village_id', 'is_active']);
            $table->index(['village_id', 'type', 'is_active']);
            $table->index(['is_featured', 'is_active']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('activities');
    }
};
