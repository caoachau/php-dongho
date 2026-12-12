<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = ['category_id', 'brand_id', 'name', 'slug', 'sku', 'origin', 'gender', 'movement', 'case_material', 'glass_material', 'strap_material', 'case_size', 'water_resistance', 'description', 'price', 'stock', 'status'];

    protected function casts(): array
    {
        return ['price' => 'decimal:2', 'case_size' => 'decimal:2', 'stock' => 'integer', 'water_resistance' => 'integer'];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderByDesc('is_primary')->orderBy('sort_order')->orderBy('id');
    }
}
