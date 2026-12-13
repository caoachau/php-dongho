<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class ProductImageService
{
    public function upload(Product $product, array $files): Collection
    {
        $paths = [];
        $disk = Storage::disk('public');
        try {
            return DB::transaction(function () use ($product, $files, &$paths): Collection {
                $locked = Product::query()->whereKey($product->getKey())->lockForUpdate()->firstOrFail();
                $count = $locked->images()->count();
                $primaryCount = $locked->images()->where('is_primary', true)->count();
                if ($primaryCount > 1) {
                    throw ValidationException::withMessages(['images' => ['Resolve duplicate primary images before uploading.']]);
                }
                if ($count + count($files) > 12) {
                    throw ValidationException::withMessages(['images' => ['A product may have at most 12 images.']]);
                }
                $sort = (int) ($locked->images()->max('sort_order') ?? -1);
                $images = collect();
                foreach ($files as $file) {
                    $path = $file->storePublicly('products/'.$locked->getKey(), 'public');
                    if ($path === false) {
                        throw new RuntimeException('Image storage failed.');
                    }
                    $paths[] = $path;
                    $images->push($locked->images()->create(['image_path' => $path, 'is_primary' => $primaryCount === 0 && $images->isEmpty(), 'sort_order' => ++$sort]));
                }

                return $images;
            }, 1);
        } catch (Throwable $exception) {
            foreach ($paths as $path) {
                try {
                    if (! $disk->delete($path)) {
                        Log::error('Product image file deletion requires retry.', ['path' => $path]);
                    }
                } catch (Throwable $cleanupException) {
                    Log::error('Product image file deletion requires retry.', ['path' => $path, 'error' => $cleanupException->getMessage()]);
                }
            }
            throw $exception;
        }
    }

    public function setPrimary(Product $product, int $imageId): ProductImage
    {
        return DB::transaction(function () use ($product, $imageId): ProductImage {
            $locked = Product::query()->whereKey($product->getKey())->lockForUpdate()->firstOrFail();
            $image = $locked->images()->whereKey($imageId)->firstOrFail();
            if (! $this->usablePath($image->image_path) || ! Storage::disk('public')->exists($image->image_path)) {
                throw ValidationException::withMessages(['image' => ['The image file is unavailable.']]);
            }
            ProductImage::query()->where('product_id', $locked->id)->update(['is_primary' => false]);
            $image->update(['is_primary' => true]);

            return $image->refresh();
        });
    }

    public function reorder(Product $product, array $ids): void
    {
        DB::transaction(function () use ($product, $ids): void {
            $locked = Product::query()->whereKey($product->getKey())->lockForUpdate()->firstOrFail();
            $current = $locked->images()->pluck('id')->map(fn ($id) => (int) $id)->sort()->values()->all();
            $requested = collect($ids)->map(fn ($id) => (int) $id)->sort()->values()->all();
            if ($current !== $requested) {
                throw ValidationException::withMessages(['image_ids' => ['Provide every image belonging to this product exactly once.']]);
            }
            foreach ($ids as $order => $id) {
                ProductImage::query()->where('product_id', $locked->id)->whereKey($id)->update(['sort_order' => $order]);
            }
        });
    }

    public function delete(Product $product, int $imageId): void
    {
        $path = DB::transaction(function () use ($product, $imageId): string {
            $locked = Product::query()->whereKey($product->getKey())->lockForUpdate()->firstOrFail();
            $image = $locked->images()->whereKey($imageId)->firstOrFail();
            $path = $image->image_path;
            $prefix = 'products/'.$locked->id.'/';
            if (! str_starts_with($path, $prefix) || ! preg_match('#\Aproducts/[0-9]+/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)\z#i', $path)) {
                throw ValidationException::withMessages(['image' => ['This image path requires manual review.']]);
            }
            $replacement = $locked->images()->where('id', '!=', $image->id)->get()->first(fn ($candidate) => $this->usablePath($candidate->image_path) && Storage::disk('public')->exists($candidate->image_path));
            if ($image->is_primary && ! $replacement && $locked->status === 'active') {
                throw ValidationException::withMessages(['image' => ['An active product must retain a primary image.']]);
            }
            if ($image->is_primary && $replacement) {
                ProductImage::query()->where('product_id', $locked->id)->update(['is_primary' => false]);
                $replacement->update(['is_primary' => true]);
            }
            $image->delete();

            return $path;
        });
        if (! ProductImage::query()->where('image_path', $path)->exists()) {
            try {
                $disk = Storage::disk('public');
                if ($disk->exists($path) && ! $disk->delete($path)) {
                    Log::error('Product image file deletion requires retry.', ['path' => $path]);
                }
            } catch (Throwable $exception) {
                Log::error('Product image file deletion requires retry.', ['path' => $path, 'error' => $exception->getMessage()]);
            }
        }
    }

    private function usablePath(string $path): bool
    {
        return (bool) preg_match('#\A[a-zA-Z0-9][a-zA-Z0-9/_.-]*\z#', $path) && ! str_contains($path, '..');
    }
}
