<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class MemberCartTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Origin', 'http://localhost:5173');

        foreach (['categories', 'brands'] as $tableName) {
            Schema::create($tableName, function (Blueprint $table): void {
                $table->id();
                $table->string('status');
                $table->string('name')->nullable();
                $table->string('slug')->nullable();
                $table->string('description')->nullable();
                $table->string('logo_path')->nullable();
            });
            DB::table($tableName)->insert(['id' => 1, 'status' => 'active']);
        }
        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('category_id')->default(1);
            $table->foreignId('brand_id')->default(1);
            $table->string('name');
            $table->string('sku')->nullable();
            $table->string('slug')->nullable();
            $table->string('gender')->nullable();
            $table->decimal('price', 15, 2);
            $table->unsignedInteger('stock')->default(10);
            $table->string('status')->default('active');
        });
        Schema::create('product_images', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id');
            $table->integer('sort_order');
        });
        Schema::create('carts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->unique();
        });
        Schema::create('cart_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('cart_id');
            $table->foreignId('product_id');
            $table->unsignedSmallInteger('quantity');
        });
    }

    public function test_only_authenticated_members_can_read_their_cart(): void
    {
        $this->getJson('/api/cart')->assertUnauthorized();
        $this->actingAs(User::factory()->create())->getJson('/api/cart')->assertOk()
            ->assertJsonPath('data.items', [])
            ->assertJsonPath('data.subtotal', '0.00');
    }

    public function test_cart_uses_current_database_prices_and_only_the_members_own_quantities(): void
    {
        [$member, $other] = User::factory()->count(2)->create();
        $cart = DB::table('carts')->insertGetId(['user_id' => $member->id]);
        $anotherCart = DB::table('carts')->insertGetId(['user_id' => $other->id]);
        DB::table('products')->insert([
            ['id' => 1, 'name' => 'A', 'price' => '1000000.10'],
            ['id' => 2, 'name' => 'B', 'price' => '2000000.25'],
        ]);
        DB::table('cart_items')->insert([
            ['cart_id' => $cart, 'product_id' => 1, 'quantity' => 3],
            ['cart_id' => $cart, 'product_id' => 2, 'quantity' => 2],
            ['cart_id' => $anotherCart, 'product_id' => 1, 'quantity' => 5],
        ]);

        $this->actingAs($member)->getJson("/api/cart?user_id={$other->id}&price=1&quantity=1&subtotal=1")
            ->assertOk()->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0.product.price', '1000000.10')
            ->assertJsonPath('data.items.0.line_total', '3000000.30')
            ->assertJsonPath('data.subtotal', '7000000.80');

        DB::table('products')->where('id', 1)->update(['price' => '900000.05']);
        $this->getJson('/api/cart')->assertOk()->assertJsonPath('data.subtotal', '6700000.65');

        DB::table('products')->where('id', 2)->update(['stock' => 0]);
        $this->getJson('/api/cart')->assertOk()->assertJsonPath('data.items.1.line_total', '0.00')
            ->assertJsonPath('data.subtotal', '2700000.15');

        DB::table('brands')->update(['status' => 'inactive']);
        $this->getJson('/api/cart')->assertOk()->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0.product.stock', 0)
            ->assertJsonPath('data.subtotal', '0.00');
    }
}
