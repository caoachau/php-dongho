<?php

namespace Tests\Feature;

use App\Http\Requests\StoreBrandRequest;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateBrandRequest;
use App\Http\Requests\UpdateProductRequest;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;

class CatalogValidationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Schema::create('categories', function (Blueprint $table): void {
            $table->id();
            $table->string('status');
        });
        Schema::create('brands', function (Blueprint $table): void {
            $table->id();
            $table->string('slug')->unique();
            $table->string('status');
        });
        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->string('sku')->unique();
            $table->string('slug')->unique();
        });
        DB::table('categories')->insert([['id' => 1, 'status' => 'active'], ['id' => 2, 'status' => 'inactive']]);
        DB::table('brands')->insert([['id' => 1, 'slug' => 'my-brand', 'status' => 'active'], ['id' => 2, 'slug' => 'hidden-brand', 'status' => 'inactive']]);
        DB::table('products')->insert([['id' => 1, 'sku' => 'SKU-1', 'slug' => 'watch-one'], ['id' => 2, 'sku' => 'SKU-2', 'slug' => 'watch-two']]);
    }

    private function withRoute($request, string $name, int $id): void
    {
        $route = new Route('PATCH', '/items/{'.$name.'}', []);
        $route->bind(Request::create('/items/'.$id, 'PATCH'));
        $request->setRouteResolver(fn () => $route);
    }

    public function test_brand_rules_validate_slug_name_status_and_storage_path(): void
    {
        $rules = (new StoreBrandRequest)->rules();
        $this->assertTrue(Validator::make(['name' => 'Brand', 'slug' => 'new-brand'], $rules)->passes());
        foreach ([['name' => '', 'slug' => 'valid'], ['name' => 'X', 'slug' => 'Bad Slug'], ['name' => 'X', 'slug' => 'my-brand'], ['name' => 'X', 'slug' => 'valid', 'status' => 'bad'], ['name' => 'X', 'slug' => 'valid', 'logo_path' => '../secret']] as $data) {
            $this->assertTrue(Validator::make($data, $rules)->fails());
        }
        $request = new UpdateBrandRequest;
        $this->withRoute($request, 'brand', 1);
        $this->assertTrue(Validator::make(['slug' => 'my-brand'], $request->rules())->passes());
        $this->assertTrue(Validator::make(['slug' => 'hidden-brand'], $request->rules())->fails());
    }

    public function test_product_rules_validate_unique_identifiers_prices_stock_and_relations(): void
    {
        $base = ['name' => 'Watch', 'slug' => 'new-watch', 'sku' => 'NEW', 'category_id' => 1, 'brand_id' => 1, 'gender' => 'unisex', 'movement' => 'quartz', 'price' => '120.00', 'stock' => 0];
        $rules = (new StoreProductRequest)->rules();
        $this->assertTrue(Validator::make($base, $rules)->passes());
        foreach ([['sku' => 'SKU-1'], ['slug' => 'watch-one'], ['price' => 0], ['price' => -1], ['price' => '1.001'], ['stock' => -1], ['stock' => 1.5], ['status' => 'bad'], ['category_id' => 99], ['brand_id' => 99], ['category_id' => 2], ['brand_id' => 2]] as $change) {
            $this->assertTrue(Validator::make(array_replace($base, $change), $rules)->fails(), json_encode($change));
        }
        $request = new UpdateProductRequest;
        $this->withRoute($request, 'product', 1);
        $this->assertTrue(Validator::make(['sku' => 'SKU-1', 'slug' => 'watch-one'], $request->rules())->passes());
        $this->assertTrue(Validator::make(['sku' => 'SKU-2', 'slug' => 'watch-two'], $request->rules())->fails());
    }
}
