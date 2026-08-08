<?php

// Model: Activity.php

namespace App\Models;

use App\Traits\HasImageUrls;
use App\Traits\HasSlug;
use App\Traits\HasVillageScope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Activity extends Model
{
    use HasFactory, HasImageUrls, HasSlug, HasUuids, HasVillageScope;

    protected $fillable = [
        'village_id',
        'place_id',
        'sme_id',
        'category_id',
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
        'is_featured',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'highlights' => 'array',
        'what_to_bring' => 'array',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Relationships
     */
    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }

    public function place(): BelongsTo
    {
        return $this->belongsTo(Place::class);
    }

    public function sme(): BelongsTo
    {
        return $this->belongsTo(Sme::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Scopes
     */
    public function scopeDo(Builder $query): Builder
    {
        return $query->where('type', 'do');
    }

    public function scopeLearn(Builder $query): Builder
    {
        return $query->where('type', 'learn');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    /**
     * Slug uniqueness is scoped per village (multi-tenant).
     */
    protected function slugExists(string $slug): bool
    {
        $query = static::where('slug', $slug)
            ->where('village_id', $this->village_id);

        if ($this->exists) {
            $query->where('id', '!=', $this->id);
        }

        return $query->exists();
    }

    /**
     * Ensure array fields are stored as valid JSON (mirrors Offer convention).
     */
    public function setHighlightsAttribute($value)
    {
        $this->attributes['highlights'] = is_array($value) ? json_encode($value) : ($value ?? '[]');
    }

    public function setWhatToBringAttribute($value)
    {
        $this->attributes['what_to_bring'] = is_array($value) ? json_encode($value) : ($value ?? '[]');
    }
}
