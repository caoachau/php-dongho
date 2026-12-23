<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $path = ($this->images->firstWhere('is_primary', true) ?? $this->images->first())?->image_path;
        $safe = is_string($path) && preg_match('#\A[a-zA-Z0-9][a-zA-Z0-9/_.-]*\z#', $path) && ! str_contains($path, '..');

        return ['id' => $this->id, 'name' => $this->name, 'slug' => $this->slug, 'sku' => $this->sku, 'price' => $this->price, 'stock' => $this->stock, 'gender' => $this->gender, 'status' => $this->status, 'category_id' => $this->category_id, 'brand_id' => $this->brand_id, 'category' => new CategoryResource($this->whenLoaded('category')), 'brand' => new BrandResource($this->whenLoaded('brand')), 'image_url' => $safe && Storage::disk('public')->exists($path) ? Storage::disk('public')->url($path) : null];
    }
}
