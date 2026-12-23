<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductDetailResource extends ProductResource
{
    public function toArray(Request $request): array
    {
        $images = $this->images->filter(function ($image): bool {
            $path = $image->image_path;

            return is_string($path) && preg_match('#\A[a-zA-Z0-9][a-zA-Z0-9/_.-]*\z#', $path) && ! str_contains($path, '..') && Storage::disk('public')->exists($path);
        });

        return array_merge(parent::toArray($request), [
            'description' => $this->description, 'origin' => $this->origin, 'movement' => $this->movement, 'case_material' => $this->case_material,
            'glass_material' => $this->glass_material, 'strap_material' => $this->strap_material, 'case_size' => $this->case_size,
            'water_resistance' => $this->water_resistance, 'images' => ProductImageResource::collection($images->values()),
        ]);
    }
}
