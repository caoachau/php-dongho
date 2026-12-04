<?php

namespace Tests\Feature;

use App\Models\Product;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProductSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        $connection = DB::connection();

        $this->assertSame('sqlite', $connection->getDriverName());
        $this->assertSame(':memory:', $connection->getDatabaseName());
    }

    public function test_demo_seeding_is_opt_in(): void
    {
        config(['watch_store.seed_demo_products' => false]);
        $disk = Storage::fake('public');

        $this->seed(ProductSeeder::class);

        $this->assertDatabaseCount('products', 0);
        $this->assertSame([], $disk->allFiles());
    }

    public function test_seed_creates_a_filterable_catalog_with_public_images(): void
    {
        config([
            'watch_store.seed_demo_products' => true,
            'watch_store.seed_admin.email' => null,
            'watch_store.seed_admin.password' => null,
        ]);
        $disk = Storage::fake('public');

        $this->seed();

        $products = Product::query()->with('images')->get();
        $this->assertCount(16, $products);
        $this->assertCount(15, $products->where('status', 'active'));
        $this->assertCount(4, $products->pluck('category_id')->unique());
        $this->assertCount(5, $products->pluck('brand_id')->unique());
        $this->assertCount(3, $products->pluck('gender')->unique());
        $this->assertCount(4, $products->pluck('movement')->unique());
        $this->assertTrue($products->contains(fn (Product $product): bool => $product->stock === 0 && $product->status === 'active'));
        $this->assertCount(16, $disk->allFiles('products/demo'));

        foreach ($products as $product) {
            $image = $product->images->sole();
            $this->assertTrue($image->is_primary);
            $this->assertStringStartsWith('products/demo/', $image->image_path);
            $disk->assertExists($image->image_path);
            $this->assertSame('image/webp', getimagesizefromstring($disk->get($image->image_path))['mime'] ?? null);
        }
    }

    public function test_reseeding_restores_missing_local_files_and_preserves_edits(): void
    {
        config([
            'watch_store.seed_demo_products' => true,
            'watch_store.seed_admin.email' => null,
            'watch_store.seed_admin.password' => null,
        ]);
        $disk = Storage::fake('public');
        $this->seed();

        $product = Product::query()->where('sku', 'DEMO-CLASSIC-SILVER')->sole();
        $image = $product->images()->sole();
        $product->update(['price' => '1234000.00', 'stock' => 7, 'status' => 'inactive']);
        $image->update(['is_primary' => false, 'sort_order' => 5]);
        $replacementPath = 'products/uploaded-cover.webp';
        $disk->copy($image->image_path, $replacementPath);
        $replacement = $product->images()->create(['image_path' => $replacementPath, 'is_primary' => true, 'sort_order' => 0]);
        $disk->delete($image->image_path);

        $this->seed(ProductSeeder::class);

        $this->assertDatabaseCount('products', 16);
        $this->assertDatabaseCount('product_images', 17);
        $this->assertSame('1234000.00', $product->fresh()->price);
        $this->assertSame(7, $product->fresh()->stock);
        $this->assertSame('inactive', $product->fresh()->status);
        $this->assertSame(5, $image->fresh()->sort_order);
        $this->assertTrue($product->primaryImage()->sole()->is($replacement));
        $disk->assertExists($image->image_path);
    }

    public function test_reseeding_does_not_reattach_an_image_removed_in_admin(): void
    {
        config([
            'watch_store.seed_demo_products' => true,
            'watch_store.seed_admin.email' => null,
            'watch_store.seed_admin.password' => null,
        ]);
        $disk = Storage::fake('public');
        $this->seed();

        $product = Product::query()->where('sku', 'DEMO-CLASSIC-SILVER')->sole();
        $image = $product->images()->sole();
        $disk->delete($image->image_path);
        $image->delete();

        $this->seed(ProductSeeder::class);

        $this->assertSame(0, $product->images()->count());
        $disk->assertMissing($image->image_path);
    }
}
