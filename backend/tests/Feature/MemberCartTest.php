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
            $table->timestamps();
            $table->foreignId('user_id')->unique();
        });
        Schema::create('cart_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('cart_id');
            $table->foreignId('product_id');
            $table->unsignedSmallInteger('quantity');
            $table->timestamps();
            $table->unique(['cart_id', 'product_id']);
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

    public function test_merge_combines_duplicate_ids_limits_stock_and_replays_once_per_member(): void
    {
        [$member, $other] = User::factory()->count(2)->create();
        DB::table('products')->insert([
            ['id' => 1, 'name' => 'A', 'price' => '20.15', 'stock' => 8],
            ['id' => 2, 'name' => 'B', 'price' => '10.00', 'stock' => 5],
            ['id' => 3, 'name' => 'C', 'price' => '12.00', 'stock' => 0],
        ]);
        $cart = DB::table('carts')->insertGetId(['user_id' => $member->id]);
        DB::table('cart_items')->insert(['cart_id' => $cart, 'product_id' => 1, 'quantity' => 5]);
        $input = ['items' => [
            ['product_id' => '1', 'quantity' => 2],
            ['product_id' => 1, 'quantity' => 3],
            ['product_id' => 2, 'quantity' => 1],
            ['product_id' => 3, 'quantity' => 4],
            ['product_id' => 999, 'quantity' => 1],
        ]];
        $this->withHeader('Idempotency-Key', 'guest-1');
        $this->postJson('/api/cart/merge', $input)->assertUnauthorized();
        $first = $this->actingAs($member)->postJson('/api/cart/merge', $input)->assertOk()
            ->assertJsonCount(2, 'data.items')->assertJsonPath('data.subtotal', '171.20')
            ->assertJsonPath('data.adjustments', [
                ['product_id' => 1, 'requested_quantity' => 10, 'final_quantity' => 8],
                ['product_id' => 3, 'requested_quantity' => 4, 'final_quantity' => 0],
                ['product_id' => 999, 'requested_quantity' => 1, 'final_quantity' => 0],
            ]);
        $this->postJson('/api/cart/merge', ['items' => array_reverse($input['items'])])
            ->assertOk()->assertExactJson($first->json());
        $this->postJson('/api/cart/merge', ['items' => []])->assertConflict();
        $this->assertDatabaseCount('cart_items', 2);
        $this->assertDatabaseHas('cart_items', ['cart_id' => $cart, 'product_id' => 2, 'quantity' => 1]);
        $this->actingAs($other)->postJson('/api/cart/merge', $input)->assertOk()
            ->assertJsonPath('data.items.0.quantity', 5);
        $this->assertDatabaseCount('carts', 2);
        $this->assertDatabaseCount('cart_merge_requests', 2);
    }

    public function test_invalid_merge_cannot_partially_write_a_cart(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/cart/merge', ['items' => []])->assertJsonValidationErrors('request_key');
        $this->withHeader('Idempotency-Key', 'guest-2')->postJson('/api/cart/merge', ['items' => [
            ['product_id' => 1, 'quantity' => 2],
            ['product_id' => 2, 'quantity' => 0],
            ['product_id' => 3, 'quantity' => 1, 'price' => 1],
        ]])->assertUnprocessable()->assertJsonValidationErrors(['items.1.quantity', 'items.2']);
        $this->assertDatabaseCount('carts', 0);
        $this->assertDatabaseCount('cart_merge_requests', 0);
    }
}
