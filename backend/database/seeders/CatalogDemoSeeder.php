<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Database\UniqueConstraintViolationException;

class CatalogDemoSeeder extends Seeder
{
    public function run(): void
    {
        $category = Category::query()->firstOrCreate(['slug' => 'catalog-demo-category'], ['name' => 'Danh mục mẫu', 'status' => 'active']);
        $brand = Brand::query()->firstOrCreate(['slug' => 'catalog-demo-brand'], ['name' => 'Thương hiệu mẫu', 'status' => 'active']);
        if ($category->status !== 'active' || $brand->status !== 'active') {
            return;
        }

        for ($number = 1; $number <= 12; $number++) {
            $sku = sprintf('CATALOG-DEMO-%02d', $number);
            $slug = sprintf('catalog-demo-watch-%02d', $number);
            if (Product::query()->where('sku', $sku)->orWhere('slug', $slug)->exists()) {
                continue;
            }
            try {
                Product::query()->create(['category_id' => $category->id, 'brand_id' => $brand->id, 'name' => sprintf('Đồng hồ mẫu %02d', $number), 'slug' => $slug, 'sku' => $sku, 'gender' => 'unisex', 'movement' => 'quartz', 'price' => '1500000.00', 'stock' => 10, 'status' => 'active']);
            } catch (UniqueConstraintViolationException $exception) {
                if (! Product::query()->where('sku', $sku)->orWhere('slug', $slug)->exists()) {
                    throw $exception;
                }
            }
        }
    }
}
