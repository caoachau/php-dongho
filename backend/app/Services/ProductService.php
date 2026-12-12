<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ProductService
{
    private function visible(): Builder
    {
        return Product::query()->where('status', 'active')->whereHas('category', fn ($q) => $q->where('status', 'active'))->whereHas('brand', fn ($q) => $q->where('status', 'active'));
    }

    public function active(array $filters): LengthAwarePaginator
    {
        $query = $this->visible()->select(['id', 'category_id', 'brand_id', 'name', 'slug', 'sku', 'price', 'stock', 'status', 'gender', 'created_at'])
            ->with(['category:id,name,slug,description,status', 'brand:id,name,slug,status,logo_path', 'images:id,product_id,image_path,is_primary,sort_order']);
        $search = trim((string) ($filters['q'] ?? $filters['search'] ?? ''));
        if ($search !== '') {
            $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';
            $query->where(fn ($q) => $q->whereRaw("name LIKE ? ESCAPE '!'", [$pattern])->orWhereRaw("sku LIKE ? ESCAPE '!'", [$pattern]));
        }
        foreach (['category_id', 'brand_id', 'gender'] as $field) {
            if (isset($filters[$field])) {
                $query->where($field, $filters[$field]);
            }
        }
        foreach (['category', 'brand'] as $relation) {
            if (isset($filters[$relation])) {
                $query->whereHas($relation, fn ($q) => $q->where('slug', $filters[$relation]));
            }
        }
        if (isset($filters['min_price'])) {
            $query->where('price', '>=', $filters['min_price']);
        }
        if (isset($filters['max_price'])) {
            $query->where('price', '<=', $filters['max_price']);
        }
        [$field,$direction] = match ($filters['sort'] ?? '') {
            'price_asc' => ['price', 'asc'], 'price_desc' => ['price', 'desc'], 'newest' => ['created_at', 'desc'], 'oldest' => ['created_at', 'asc'],
            'price','name','created_at' => [$filters['sort'], $filters['direction'] ?? 'asc'], default => ['id', 'asc'],
        };

        return $query->orderBy($field, $direction)->orderBy('id')->paginate((int) ($filters['per_page'] ?? 12))->withQueryString();
    }

    public function findVisible(string $slug): Product
    {
        return $this->visible()->with(['category', 'brand', 'images'])->where('slug',$slug)->firstOrFail();
    }
}
