<?php

namespace App\Services;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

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
        return $this->visible()->with(['category', 'brand', 'images'])->where('slug', $slug)->firstOrFail();
    }

    public function adminList(array $filters): LengthAwarePaginator
    {
        $query = Product::query()->with(['category', 'brand', 'images']);
        $search = trim((string) ($filters['q'] ?? $filters['search'] ?? ''));
        if ($search !== '') {
            $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';
            $query->where(fn ($q) => $q->whereRaw("name LIKE ? ESCAPE '!'", [$pattern])->orWhereRaw("sku LIKE ? ESCAPE '!'", [$pattern]));
        }

        foreach (['category_id', 'brand_id', 'gender', 'status'] as $field) {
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
        [$field, $direction] = match ($filters['sort'] ?? '') {
            'price_asc' => ['price', 'asc'], 'price_desc' => ['price', 'desc'],
            'newest' => ['created_at', 'desc'], 'oldest' => ['created_at', 'asc'],
            'price', 'name', 'created_at' => [$filters['sort'], $filters['direction'] ?? 'asc'],
            default => ['id', 'asc'],
        };

        return $query->orderBy($field, $direction)->orderBy('id')->paginate((int) ($filters['per_page'] ?? 12))->withQueryString();
    }

    public function save(Product $product, array $data): Product
    {
        try {
            return DB::transaction(function () use ($product, $data): Product {
                $item = $product->exists ? Product::query()->lockForUpdate()->findOrFail($product->getKey()) : $product;
                if (! $item->exists && ! array_key_exists('status', $data)) {
                    $data['status'] = 'inactive';
                }
                $item->fill($data);
                if ($item->status === 'active') {
                    $primaries = $item->exists ? $item->images()->where('is_primary', true)->get() : collect();
                    $path = $primaries->first()?->image_path;
                    $validPath = is_string($path) && preg_match('#\A[a-zA-Z0-9][a-zA-Z0-9/_.-]*\z#', $path) && ! str_contains($path, '..');
                    if ($primaries->count() !== 1 || ! $validPath || ! Storage::disk('public')->exists($path) || ! Category::query()->whereKey($item->category_id)->where('status', 'active')->exists() || ! Brand::query()->whereKey($item->brand_id)->where('status', 'active')->exists()) {
                        throw ValidationException::withMessages(['status' => ['An active product requires one primary image and an active category and brand.']]);
                    }
                }
                $item->save();

                return $item->load(['category', 'brand', 'images']);
            });
        } catch (UniqueConstraintViolationException $exception) {
            $field = isset($data['sku']) && Product::query()->where('sku', $data['sku'])->where('id', '!=', $product->getKey() ?? 0)->exists() ? 'sku' : 'slug';
            throw ValidationException::withMessages([$field => ['The value has already been taken.']]);
        }
    }
}
