<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tourism fields for the Pariwisata "SEE" catalogue.
 *
 * A new migration rather than filling in svnv_000016_add_business_hours: that
 * one is already recorded as run (its up() body was left as a bare comment, so
 * it never actually added a column), and editing it would not re-execute.
 *
 * `ticket_price` and `opening_hours` are strings, not decimal/time: the source
 * data is free text ("Gratis", "Buka 24 Jam", "06.00 - 06.00 setiap hari").
 * `phone_number` already exists and serves as the WhatsApp contact.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('places', function (Blueprint $table) {
            $table->string('opening_hours')->nullable()->after('phone_number');
            $table->string('ticket_price')->nullable()->after('opening_hours');
            $table->json('facilities')->nullable()->after('ticket_price');
            $table->string('contact_name')->nullable()->after('phone_number');
        });
    }

    public function down(): void
    {
        Schema::table('places', function (Blueprint $table) {
            $table->dropColumn(['opening_hours', 'ticket_price', 'facilities', 'contact_name']);
        });
    }
};
