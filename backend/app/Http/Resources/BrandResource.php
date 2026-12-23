<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class BrandResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $path = $this->logo_path;
        $safe = is_string($path) && preg_match('#\A[a-zA-Z0-9][a-zA-Z0-9/_.-]*\z#', $path) && ! str_contains($path, '..');

        return ['id' => $this->id, 'name' => $this->name, 'slug' => $this->slug, 'status' => $this->status, 'logo_url' => $safe ? Storage::disk('public')->url($path) : null];
    }
}
