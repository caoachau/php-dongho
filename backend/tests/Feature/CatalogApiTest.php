<?php

namespace Tests\Feature;

use App\Models\ProductImage;
use App\Models\User;
use Database\Seeders\CatalogDemoSeeder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CatalogApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Schema::table('users', fn (Blueprint $table) => $table->string('role')->default('member'));
        Schema::create('categories', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 150)->unique();
            $table->text('description')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
        });
        Schema::create('brands', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 150)->unique();
            $table->text('description')->nullable();
            $table->string('logo_path')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
        });
        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->foreignId('brand_id')->constrained()->restrictOnDelete();
            $table->string('name', 200);
            $table->string('slug', 220)->unique();
            $table->string('sku', 100)->unique();
            $table->string('gender');
            $table->string('movement');
            $table->string('origin')->nullable();
            $table->string('case_material')->nullable();
            $table->string('glass_material')->nullable();
            $table->string('strap_material')->nullable();
            $table->decimal('case_size', 5, 2)->nullable();
            $table->unsignedSmallInteger('water_resistance')->default(0);
            $table->text('description')->nullable();
            $table->decimal('price', 15, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->string('status')->default('active');
            $table->timestamps();
        });
        Schema::create('product_images', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->string('image_path');
            $table->boolean('is_primary')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    private function catalog(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('products/watch.webp', 'test fixture');
        DB::table('categories')->insert([['id' => 1, 'name' => 'Active category', 'slug' => 'active-category', 'status' => 'active'], ['id' => 2, 'name' => 'Hidden category', 'slug' => 'hidden-category', 'status' => 'inactive']]);
        DB::table('brands')->insert([['id' => 1, 'name' => 'Active brand', 'slug' => 'active-brand', 'status' => 'active', 'logo_path' => 'brands/logo.webp'], ['id' => 2, 'name' => 'Hidden brand', 'slug' => 'hidden-brand', 'status' => 'inactive', 'logo_path' => null]]);
        for ($i = 1; $i <= 14; $i++) {
            DB::table('products')->insert(['id' => $i, 'category_id' => 1, 'brand_id' => 1, 'name' => "Watch $i", 'slug' => "watch-$i", 'sku' => "SKU-$i", 'price' => '1000000.00', 'stock' => $i, 'gender' => 'unisex', 'movement' => 'quartz', 'status' => 'active']);
        }
        DB::table('products')->insert(['id' => 15, 'category_id' => 1, 'brand_id' => 1, 'name' => 'Hidden watch', 'slug' => 'hidden-watch', 'sku' => 'hidden', 'price' => '1.00', 'stock' => 0, 'gender' => 'unisex', 'movement' => 'quartz', 'status' => 'inactive']);
        DB::table('products')->insert(['id' => 16, 'category_id' => 2, 'brand_id' => 1, 'name' => 'Hidden category watch', 'slug' => 'hidden-category-watch', 'sku' => 'hidden-category', 'price' => '1.00', 'stock' => 0, 'gender' => 'unisex', 'movement' => 'quartz', 'status' => 'active']);
        DB::table('products')->insert(['id' => 17, 'category_id' => 1, 'brand_id' => 2, 'name' => 'Hidden brand watch', 'slug' => 'hidden-brand-watch', 'sku' => 'hidden-brand', 'price' => '1.00', 'stock' => 0, 'gender' => 'unisex', 'movement' => 'quartz', 'status' => 'active']);
        DB::table('product_images')->insert(['product_id' => 1, 'image_path' => 'products/watch.webp', 'is_primary' => 1]);
    }

    public function test_public_lists_are_empty_or_only_active_for_guest_and_member(): void
    {
        $this->getJson('/api/categories')->assertOk()->assertExactJson(['data' => []]);
        $this->getJson('/api/brands')->assertOk()->assertExactJson(['data' => []]);
        $this->getJson('/api/products')->assertOk()->assertJsonPath('meta.total', 0)->assertJsonPath('data', []);
        $this->catalog();
        $this->getJson('/api/categories')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', 'active-category');
        $this->getJson('/api/brands')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.logo_url', Storage::disk('public')->url('brands/logo.webp'));
        $this->actingAs(User::factory()->create())->getJson('/api/categories')->assertOk()->assertJsonCount(1, 'data');
        $this->actingAs(User::factory()->create())->getJson('/api/brands')->assertOk()->assertJsonCount(1, 'data');
        $this->call('OPTIONS', '/api/categories', [], [], [], ['HTTP_ORIGIN' => 'http://localhost:5173', 'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET'])->assertSuccessful()->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }

    public function test_products_paginate_stably_and_eager_load_related_data(): void
    {
        $this->catalog();
        DB::enableQueryLog();
        $response = $this->getJson('/api/products?per_page=12&page=1')->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('meta.total', 14)->assertJsonPath('meta.last_page', 2)->assertJsonPath('data.0.price', '1000000.00')->assertJsonPath('data.0.stock', 1)->assertJsonPath('data.0.category.slug', 'active-category')->assertJsonPath('data.0.brand.slug', 'active-brand')->assertJsonPath('data.0.image_url', Storage::disk('public')->url('products/watch.webp'));
        $this->assertLessThanOrEqual(5, count(DB::getQueryLog()));
        $this->getJson('/api/products?per_page=12&page=2')->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.id', 13);
        $this->getJson('/api/products?per_page=101')->assertUnprocessable()->assertJsonValidationErrors('per_page');
        $this->getJson('/api/products?page=0')->assertUnprocessable()->assertJsonValidationErrors('page');
        $response->assertJsonMissingPath('data.0.description');
    }

    public function test_admin_can_manage_categories_without_deleting_referenced_products(): void
    {
        $this->catalog();
        $origin = ['Origin' => 'http://localhost:5173'];
        $this->getJson('/api/admin/categories', $origin)->assertUnauthorized();
        $member = User::factory()->create();
        $this->actingAs($member)->getJson('/api/admin/categories', $origin)->assertForbidden();
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $this->actingAs($admin)->getJson('/api/admin/categories', $origin)->assertOk()->assertJsonCount(2, 'data');
        $this->actingAs($admin)->getJson('/api/admin/categories/999', $origin)->assertNotFound();
        $this->actingAs($admin)->postJson('/api/admin/categories', ['name' => 'New', 'slug' => 'new'], $origin)->assertCreated()->assertJsonPath('data.status', 'active');
        $this->actingAs($admin)->postJson('/api/admin/categories', ['name' => 'New', 'slug' => 'active-category'], $origin)->assertUnprocessable()->assertJsonValidationErrors('slug');
        $this->actingAs($admin)->patchJson('/api/admin/categories/1', ['slug' => 'active-category', 'status' => 'inactive'], $origin)->assertOk()->assertJsonPath('data.status', 'inactive');
        $this->assertDatabaseHas('products', ['id' => 1, 'category_id' => 1]);
        $this->getJson('/api/categories')->assertJsonCount(1, 'data')->assertJsonMissing(['slug' => 'active-category']);
        $this->actingAs($admin)->patchJson('/api/admin/categories/1', ['status' => 'active'], $origin)->assertOk()->assertJsonPath('data.status', 'active');
        $this->actingAs($admin)->patchJson('/api/admin/categories/1', ['status' => 'wrong'], $origin)->assertUnprocessable()->assertJsonValidationErrors('status');
    }

    public function test_demo_seeder_can_be_repeated_without_overwriting_products(): void
    {
        $this->seed(CatalogDemoSeeder::class);
        DB::table('products')->where('sku', 'CATALOG-DEMO-01')->update(['name' => 'Existing name']);
        $this->seed(CatalogDemoSeeder::class);
        $this->assertSame(12, DB::table('products')->count());
        $this->assertDatabaseHas('products', ['sku' => 'CATALOG-DEMO-01', 'name' => 'Existing name']);
        $this->getJson('/api/products')->assertOk()->assertJsonCount(12, 'data')->assertJsonPath('meta.total', 12);
    }

    public function test_admin_brand_management_and_category_validation(): void
    {
        $this->catalog();
        $origin = ['Origin' => 'http://localhost:5173'];
        $this->getJson('/api/admin/brands', $origin)->assertUnauthorized();
        $this->actingAs(User::factory()->create())->getJson('/api/admin/brands', $origin)->assertForbidden();
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $this->actingAs($admin)->getJson('/api/admin/brands', $origin)->assertOk()->assertJsonCount(2, 'data');
        $this->postJson('/api/admin/brands', [], $origin)->assertUnprocessable()->assertJsonValidationErrors(['name', 'slug']);
        $this->postJson('/api/admin/brands', ['name' => 'Brand', 'slug' => 'Bad Slug'], $origin)->assertUnprocessable()->assertJsonValidationErrors('slug');
        $this->postJson('/api/admin/brands', ['name' => 'Brand', 'slug' => 'active-brand'], $origin)->assertUnprocessable()->assertJsonValidationErrors('slug');
        $this->postJson('/api/admin/brands', ['name' => 'New brand', 'slug' => 'new-brand'], $origin)->assertCreated()->assertJsonPath('data.logo_url', null);
        $this->getJson('/api/admin/brands/999', $origin)->assertNotFound();
        $this->patchJson('/api/admin/brands/1', ['slug' => 'active-brand', 'status' => 'inactive'], $origin)->assertOk()->assertJsonPath('data.status', 'inactive');
        $this->assertDatabaseHas('products', ['id' => 1, 'brand_id' => 1]);
        $this->getJson('/api/brands')->assertJsonMissing(['slug' => 'active-brand']);
        $this->patchJson('/api/admin/brands/1', ['status' => 'active'], $origin)->assertOk();
        $this->patchJson('/api/admin/brands/1', ['status' => 'bad'], $origin)->assertUnprocessable();
        $this->postJson('/api/admin/categories', [], $origin)->assertUnprocessable()->assertJsonValidationErrors(['name', 'slug']);
        $this->postJson('/api/admin/categories', ['name' => 'X', 'slug' => 'Bad Slug'], $origin)->assertUnprocessable()->assertJsonValidationErrors('slug');
        $this->patchJson('/api/admin/categories/1', ['slug' => 'hidden-category'], $origin)->assertUnprocessable()->assertJsonValidationErrors('slug');
    }

    public function test_search_filter_sort_and_detail_only_reveal_visible_products(): void
    {
        $this->catalog();
        DB::table('products')->where('id', 1)->update(['price' => '250.00', 'description' => 'Details', 'case_size' => '40.00', 'water_resistance' => 50]);
        DB::table('products')->where('id', 2)->update(['price' => '500.00', 'gender' => 'male']);
        $this->getJson('/api/products?q=SKU-1')->assertOk()->assertJsonPath('meta.total', 6);
        $this->getJson('/api/products?q=hidden')->assertOk()->assertJsonPath('meta.total', 0);
        $this->getJson('/api/products?q=Watch&brand=active-brand&category_id=1&gender=male&min_price=400&max_price=600&sort=price&direction=asc&per_page=1')->assertOk()->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.id', 2);
        $this->getJson('/api/products?sort=price_desc&per_page=1')->assertOk()->assertJsonPath('meta.total', 14)->assertJsonPath('data.0.price', '1000000.00')->assertJsonPath('meta.last_page', 14);
        $this->getJson('/api/products?sort=created_at&direction=desc&per_page=2')->assertOk()->assertJsonCount(2, 'data');
        $this->getJson('/api/products?min_price=10&max_price=1')->assertUnprocessable()->assertJsonValidationErrors('max_price');
        $this->getJson('/api/products?sort=password')->assertUnprocessable()->assertJsonValidationErrors('sort');
        $this->getJson('/api/products/watch-1')->assertOk()->assertJsonPath('data.description', 'Details')->assertJsonPath('data.case_size', '40.00')->assertJsonCount(1, 'data.images');
        $this->getJson('/api/products/watch-2')->assertOk()->assertJsonCount(0, 'data.images');
        $hidden = $this->getJson('/api/products/hidden-watch')->assertNotFound()->json();
        $missing = $this->getJson('/api/products/not-found')->assertNotFound()->json();
        $this->assertSame($hidden, $missing);
    }

    public function test_image_upload_validates_authorization_files_limits_and_cleanup(): void
    {
        $this->catalog();
        $origin = ['Origin' => 'http://localhost:5173'];
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=');
        $image = fn () => UploadedFile::fake()->createWithContent('watch.png', $png);
        $this->postJson('/api/admin/products/1/images', ['images' => [$image()]], $origin)->assertUnauthorized();
        $this->actingAs(User::factory()->create())->postJson('/api/admin/products/1/images', ['images' => [$image()]], $origin)->assertForbidden();
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $this->actingAs($admin)->postJson('/api/admin/products/999/images', ['images' => [$image()]], $origin)->assertNotFound();
        $this->postJson('/api/admin/products/1/images', [], $origin)->assertUnprocessable();
        $bad = UploadedFile::fake()->createWithContent('evil.jpg', '<?php echo 1;');
        $this->postJson('/api/admin/products/1/images', ['images' => [$bad]], $origin)->assertUnprocessable();
        $php = UploadedFile::fake()->createWithContent('evil.php', '<?php echo 1;');
        $this->postJson('/api/admin/products/1/images', ['images' => [$php]], $origin)->assertUnprocessable();
        $oversized = $image()->size(5121);
        $this->postJson('/api/admin/products/1/images', ['images' => [$oversized]], $origin)->assertUnprocessable();
        $response = $this->postJson('/api/admin/products/1/images', ['images' => [$image(), $image()]], $origin)->assertCreated()->assertJsonCount(2, 'data');
        $this->assertSame(3, DB::table('product_images')->where('product_id', 1)->count());
        $uploaded = DB::table('product_images')->where('id', $response->json('data.0.id'))->first();
        Storage::disk('public')->assertExists($uploaded->image_path);
        $this->getJson('/api/products/watch-1')->assertOk()->assertJsonCount(3, 'data.images');
        $files = Storage::disk('public')->allFiles('products/1');
        ProductImage::creating(fn () => throw new \RuntimeException('simulated database failure'));
        $this->postJson('/api/admin/products/1/images', ['images' => [$image()]], $origin)->assertStatus(500);
        ProductImage::flushEventListeners();
        $this->assertSame($files, Storage::disk('public')->allFiles('products/1'));
        $this->assertSame(3, DB::table('product_images')->where('product_id', 1)->count());
        $many = array_fill(0, 9, null);
        $many = array_map(fn () => $image(), $many);
        $this->postJson('/api/admin/products/1/images', ['images' => $many], $origin)->assertUnprocessable();
        foreach (range(1, 9) as $i) {
            DB::table('product_images')->insert(['product_id' => 1, 'image_path' => "existing/$i.png", 'sort_order' => $i]);
        }
        $this->postJson('/api/admin/products/1/images', ['images' => [$image()]], $origin)->assertUnprocessable();
    }

    public function test_admin_product_management_enforces_publication_and_uniqueness(): void
    {
        $this->catalog();
        $origin = ['Origin' => 'http://localhost:5173'];
        $this->getJson('/api/admin/products', $origin)->assertUnauthorized();
        $this->actingAs(User::factory()->create())->getJson('/api/admin/products', $origin)->assertForbidden();
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $this->actingAs($admin)->getJson('/api/me', $origin)->assertOk()->assertJsonPath('data.role', 'admin');
        $this->actingAs($admin)->getJson('/api/admin/products?q=SKU-1', $origin)->assertOk()->assertJsonPath('meta.total', 6);
        $this->getJson('/api/admin/products/15', $origin)->assertOk()->assertJsonPath('data.status', 'inactive');
        $this->getJson('/api/admin/products/999', $origin)->assertNotFound();
        $data = ['name' => 'New watch', 'slug' => 'new-watch', 'sku' => 'NEW-WATCH', 'category_id' => 1, 'brand_id' => 1, 'gender' => 'unisex', 'movement' => 'quartz', 'price' => '500.00', 'stock' => 1];
        $this->postJson('/api/admin/products', $data + ['status' => 'active'], $origin)->assertUnprocessable()->assertJsonValidationErrors('status');
        $created = $this->postJson('/api/admin/products', $data, $origin)->assertCreated()->assertJsonPath('data.status', 'inactive');
        $id = $created->json('data.id');
        $this->patchJson("/api/admin/products/$id", ['status' => 'active'], $origin)->assertUnprocessable();
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=');
        $image = UploadedFile::fake()->createWithContent('watch.png', $png);
        $this->postJson("/api/admin/products/$id/images", ['images' => [$image]], $origin)->assertCreated();
        $this->patchJson("/api/admin/products/$id", ['status' => 'active', 'sku' => 'NEW-WATCH', 'slug' => 'new-watch'], $origin)->assertOk()->assertJsonPath('data.status', 'active');
        $this->patchJson("/api/admin/products/$id", ['status' => 'inactive'], $origin)->assertOk();
        $this->getJson('/api/products/new-watch')->assertNotFound();
        $this->postJson('/api/admin/products', $data, $origin)->assertUnprocessable()->assertJsonValidationErrors(['slug', 'sku']);
        $this->patchJson("/api/admin/products/$id", ['price' => 0, 'stock' => -1], $origin)->assertUnprocessable()->assertJsonValidationErrors(['price', 'stock']);
    }

    public function test_admin_products_filter_sort_and_paginate_before_returning_results(): void
    {
        $this->catalog();
        DB::table('products')->where('id', 2)->update(['price' => '500.00', 'gender' => 'male']);
        DB::table('products')->where('id', 3)->update(['price' => '400.00', 'gender' => 'male']);
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $headers = ['Origin' => 'http://localhost:5173'];
        $this->actingAs($admin)->getJson('/api/admin/products?q=Watch&brand_id=1&category_id=1&gender=male&status=active&min_price=300&max_price=600&sort=price&direction=asc&per_page=1', $headers)
            ->assertOk()->assertJsonPath('meta.total', 2)->assertJsonPath('meta.last_page', 2)->assertJsonPath('data.0.id', 3);
        $this->getJson('/api/admin/products?q=Watch&brand_id=1&category_id=1&gender=male&status=active&min_price=300&max_price=600&sort=price&direction=asc&per_page=1&page=2', $headers)
            ->assertOk()->assertJsonPath('data.0.id', 2);
        $this->getJson('/api/admin/products?status=inactive', $headers)->assertOk()->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.id', 15);
        $this->getJson('/api/admin/products?status=unknown', $headers)->assertUnprocessable()->assertJsonValidationErrors('status');
        $this->getJson('/api/admin/products?sort=password', $headers)->assertUnprocessable()->assertJsonValidationErrors('sort');
    }

    public function test_admin_image_order_primary_and_safe_delete(): void
    {
        $this->catalog();
        $origin = ['Origin' => 'http://localhost:5173'];
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $disk = Storage::disk('public');
        foreach (['a', 'b'] as $name) {
            $disk->put("products/2/$name.png", 'test');
            DB::table('product_images')->insert(['product_id' => 2, 'image_path' => "products/2/$name.png", 'is_primary' => $name === 'a', 'sort_order' => $name === 'a' ? 0 : 1]);
        }
        $images = DB::table('product_images')->where('product_id', 2)->orderBy('id')->pluck('id')->all();
        $this->actingAs($admin)->patchJson("/api/admin/products/2/images/{$images[1]}", ['is_primary' => true], $origin)->assertOk();
        $this->assertSame(1, DB::table('product_images')->where('product_id', 2)->where('is_primary', true)->count());
        $this->patchJson('/api/admin/products/2/images/reorder', ['image_ids' => [$images[1], $images[0]]], $origin)->assertOk()->assertJsonPath('data.0.id', $images[1]);
        $this->getJson('/api/products/watch-2')->assertOk()->assertJsonPath('data.images.0.id', $images[1]);
        $this->patchJson('/api/admin/products/2/images/reorder', ['image_ids' => [$images[0], $images[0]]], $origin)->assertUnprocessable();
        $this->patchJson('/api/admin/products/1/images/'.$images[0], ['is_primary' => true], $origin)->assertNotFound();
        $this->deleteJson("/api/admin/products/2/images/{$images[1]}", [], $origin)->assertOk();
        $disk->assertMissing('products/2/b.png');
        $disk->assertExists('products/2/a.png');
        $this->assertDatabaseHas('product_images', ['id' => $images[0], 'is_primary' => true]);
        $this->deleteJson("/api/admin/products/2/images/{$images[0]}", [], $origin)->assertUnprocessable();
    }

    public function test_failed_file_deletion_is_logged_after_database_commit(): void
    {
        $this->catalog();
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $disk = Storage::disk('public');
        $disk->put('products/2/orphan.png', 'file');
        $id = DB::table('product_images')->insertGetId(['product_id' => 2, 'image_path' => 'products/2/orphan.png', 'is_primary' => false, 'sort_order' => 0]);
        $mock = \Mockery::mock($disk)->makePartial();
        $mock->shouldReceive('delete')->once()->with('products/2/orphan.png')->andReturn(false);
        Storage::shouldReceive('disk')->with('public')->andReturn($mock);
        Log::spy();
        $this->actingAs($admin)->deleteJson("/api/admin/products/2/images/$id", [], ['Origin' => 'http://localhost:5173'])->assertOk();
        $this->assertDatabaseMissing('product_images', ['id' => $id]);
        $disk->assertExists('products/2/orphan.png');
        Log::shouldHaveReceived('error')->with('Product image file deletion requires retry.', ['path' => 'products/2/orphan.png'])->once();
    }

    public function test_deletion_handles_missing_and_shared_files_without_deleting_other_images(): void
    {
        $this->catalog();
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $admin->save();
        $disk = Storage::disk('public');
        $disk->put('products/2/shared.png', 'file');
        $first = DB::table('product_images')->insertGetId(['product_id' => 2, 'image_path' => 'products/2/shared.png', 'is_primary' => false, 'sort_order' => 0]);
        $second = DB::table('product_images')->insertGetId(['product_id' => 1, 'image_path' => 'products/2/shared.png', 'is_primary' => false, 'sort_order' => 0]);
        $missing = DB::table('product_images')->insertGetId(['product_id' => 2, 'image_path' => 'products/2/missing.png', 'is_primary' => false, 'sort_order' => 1]);
        $origin = ['Origin' => 'http://localhost:5173'];
        $this->actingAs($admin)->deleteJson("/api/admin/products/2/images/$first", [], $origin)->assertOk();
        $disk->assertExists('products/2/shared.png');
        $this->assertDatabaseHas('product_images', ['id' => $second]);
        $this->artisan('images:retry-delete', ['path' => 'products/2/shared.png'])->assertExitCode(1);
        $disk->put('products/2/orphan.png', 'file');
        $this->artisan('images:retry-delete', ['path' => 'products/2/orphan.png'])->assertExitCode(0);
        $disk->assertMissing('products/2/orphan.png');
        $this->deleteJson("/api/admin/products/2/images/$missing", [], $origin)->assertOk();
    }
}
