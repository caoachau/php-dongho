<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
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
                    $images->push($locked->images()->create(['image_path' => $path, 'is_primary' => $count === 0 && $images->isEmpty(), 'sort_order' => ++$sort]));
                }

                return $images;
            }, 1);
        } catch (Throwable $exception) {
            foreach ($paths as $path) {
                $disk->delete($path);
            }
            throw $exception;
        }
    }
}
