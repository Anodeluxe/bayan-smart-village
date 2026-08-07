<?php

// Model: Activity.php — "DO & LEARN" entries on the Pariwisata page.
namespace App\Models;

use App\Traits\HasImageUrls;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Activity extends Model
{
    // HasImageUrls gives image_url the same accessor Image/Place use, which
    // rewrites a disk-relative path to /storage/... on the current host — the
    // bit that keeps URLs right across village subdomains.
    use HasUuids, HasFactory, HasImageUrls;

    protected $fillable = [
        'village_id',
        'place_id',
        'sme_id',
        'type',
        'name',
        'slug',
        'short_description',
        'description',
        'image_url',
        'highlights',
        'duration',
        'best_time',
        'what_to_bring',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'highlights' => 'array',
        'what_to_bring' => 'array',
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }

    /** The SEE location this activity takes place at. */
    public function place(): BelongsTo
    {
        return $this->belongsTo(Place::class, 'place_id');
    }

    /** The organiser ("Penyelenggara"), when one is recorded. */
    public function sme(): BelongsTo
    {
        return $this->belongsTo(Sme::class, 'sme_id');
    }
}
