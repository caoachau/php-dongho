<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Http\File;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if (! config('watch_store.seed_demo_products')) {
            return;
        }

        $categories = Category::query()->pluck('id', 'slug');
        $brands = Brand::query()->pluck('id', 'slug');

        /** @var array<string, array{string, string, string, string, string, int, int, int, int, string}> $samples */
        $samples = [
            'classic-silver' => ['Casio', 'Classic Silver', 'dong-ho-thoi-trang', 'unisex', 'quartz', 1_490_000, 18, 38, 30, 'Thép không gỉ'],
            'urban-digital' => ['Casio', 'Urban Digital', 'dong-ho-the-thao', 'unisex', 'digital', 2_190_000, 24, 42, 100, 'Nhựa'],
            'sport-graphite' => ['Casio', 'Sport Graphite', 'dong-ho-da-ngoai', 'male', 'digital', 3_890_000, 8, 44, 200, 'Nhựa'],
            'heritage-midnight' => ['Seiko', 'Heritage Midnight', 'dong-ho-co-dien', 'male', 'automatic', 8_790_000, 6, 40, 50, 'Da'],
            'dress-ivory' => ['Seiko', 'Dress Ivory', 'dong-ho-thoi-trang', 'female', 'quartz', 5_690_000, 12, 32, 30, 'Da'],
            'field-olive' => ['Seiko', 'Field Olive', 'dong-ho-da-ngoai', 'unisex', 'automatic', 7_490_000, 4, 39, 100, 'Vải dệt'],
            'essential-black' => ['Citizen', 'Essential Black', 'dong-ho-thoi-trang', 'male', 'quartz', 6_490_000, 15, 40, 50, 'Thép không gỉ'],
            'petite-pearl' => ['Citizen', 'Petite Pearl', 'dong-ho-thoi-trang', 'female', 'quartz', 4_590_000, 7, 30, 30, 'Thép không gỉ'],
            'active-blue' => ['Citizen', 'Active Blue', 'dong-ho-the-thao', 'unisex', 'quartz', 7_990_000, 0, 41, 100, 'Silicone'],
            'classic-cream' => ['Orient', 'Classic Cream', 'dong-ho-co-dien', 'male', 'automatic', 5_290_000, 9, 40, 30, 'Da'],
            'open-heart' => ['Orient', 'Open Heart', 'dong-ho-co-dien', 'unisex', 'automatic', 6_890_000, 3, 38, 50, 'Thép không gỉ'],
            'traditional-gold' => ['Orient', 'Traditional Gold', 'dong-ho-co-dien', 'female', 'mechanical', 6_190_000, 5, 34, 30, 'Lưới thép'],
            'minimal-silver' => ['Tissot', 'Minimal Silver', 'dong-ho-thoi-trang', 'unisex', 'quartz', 11_990_000, 11, 39, 50, 'Lưới thép'],
            'heritage-automatic' => ['Tissot', 'Heritage Automatic', 'dong-ho-co-dien', 'male', 'automatic', 18_990_000, 5, 40, 100, 'Thép không gỉ'],
            'petite-classic' => ['Tissot', 'Petite Classic', 'dong-ho-thoi-trang', 'female', 'quartz', 10_490_000, 6, 29, 30, 'Da'],
            'chrono-steel' => ['Tissot', 'Chrono Steel', 'dong-ho-the-thao', 'male', 'quartz', 14_990_000, 2, 43, 100, 'Thép không gỉ'],
        ];

        foreach ($samples as $key => [$brand, $line, $category, $gender, $movement, $price, $stock, $caseSize, $resistance, $strap]) {
            $sku = 'DEMO-'.Str::upper($key);
            $file = $key.'.webp';
            $path = 'products/demo/'.$file;
            $existing = Product::query()->where('sku', $sku)->first();

            if ($existing) {
                $this->restoreImageFile($existing, $file, $path);

                continue;
            }

            $categoryId = $categories->get($category);
            $brandId = $brands->get(Str::slug($brand));
            if ($categoryId === null || $brandId === null) {
                throw new RuntimeException('Run CategorySeeder and BrandSeeder before seeding demo products.');
            }

            $this->createDemoProduct($sku, $file, $path, [
                'category_id' => $categoryId,
                'brand_id' => $brandId,
                'name' => "$brand $line (mẫu)",
                'slug' => 'demo-'.$key,
                'gender' => $gender,
                'movement' => $movement,
                'case_material' => $movement === 'digital' ? 'Nhựa' : 'Thép không gỉ',
                'strap_material' => $strap,
                'case_size' => $caseSize,
                'water_resistance' => $resistance,
                'description' => 'Sản phẩm và ảnh minh họa dùng để kiểm thử. Giá và thông số là dữ liệu mẫu.',
                'price' => $price,
                'stock' => $stock,
                'status' => $key === 'chrono-steel' ? 'inactive' : 'active',
            ]);
        }
    }

    /**
     * @param  array<string, int|string>  $attributes
     */
    private function createDemoProduct(string $sku, string $file, string $path, array $attributes): void
    {
        DB::transaction(function () use ($sku, $file, $path, $attributes): void {
            $product = Product::query()->createOrFirst(['sku' => $sku], $attributes);
            if (! $product->wasRecentlyCreated) {
                $this->restoreImageFile($product, $file, $path);

                return;
            }

            $this->publishImage($file, $path);
            $product->images()->create(['image_path' => $path, 'is_primary' => true, 'sort_order' => 0]);
        });
    }

    private function restoreImageFile(Product $product, string $file, string $path): void
    {
        if ($product->images()->where('image_path', $path)->exists()) {
            $this->publishImage($file, $path);
        }
    }

    private function publishImage(string $file, string $path): void
    {
        $storage = Storage::disk('public');
        if ($storage->exists($path)) {
            return;
        }

        $source = __DIR__.'/assets/watches/'.$file;
        if (! is_readable($source) || $storage->putFileAs(dirname($path), new File($source), $file) === false) {
            throw new RuntimeException("Could not publish the demo watch image: $file.");
        }
    }
}
