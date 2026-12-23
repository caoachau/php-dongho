<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class MemberCartTest extends TestCase
{
    use DatabaseMigrations;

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

    public function test_member_cannot_read_update_or_remove_another_members_lines_through_merge(): void
    {
        [$alice, $bob] = User::factory()->count(2)->create();
        $bobCart = DB::table('carts')->insertGetId(['user_id' => $bob->id]);
        DB::table('products')->insert([
            ['id' => 1, 'name' => 'Shared', 'price' => '10.00', 'stock' => 5],
            ['id' => 2, 'name' => 'Sold out', 'price' => '20.00', 'stock' => 0],
            ['id' => 3, 'name' => 'Bob only', 'price' => '30.00', 'stock' => 8],
        ]);
        DB::table('cart_items')->insert([
            ['cart_id' => $bobCart, 'product_id' => 1, 'quantity' => 4],
            ['cart_id' => $bobCart, 'product_id' => 2, 'quantity' => 1],
            ['cart_id' => $bobCart, 'product_id' => 3, 'quantity' => 2],
        ]);
        $before = $this->actingAs($bob)->getJson('/api/cart')->assertOk()->json();
        $this->actingAs($alice)->getJson("/api/cart?cart_id={$bobCart}&user_id={$bob->id}")
            ->assertOk()->assertJsonPath('data.items', [])->assertJsonPath('data.subtotal', '0.00');

        $this->withHeader('Idempotency-Key', 'alice-merge')->postJson('/api/cart/merge', [
            'user_id' => $bob->id,
            'cart_id' => $bobCart,
            'items' => [['product_id' => 1, 'quantity' => 2], ['product_id' => 2, 'quantity' => 3]],
        ])->assertOk()->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.product.id', 1)
            ->assertJsonPath('data.items.0.quantity', 2)
            ->assertJsonPath('data.subtotal', '20.00')
            ->assertJsonPath('data.adjustments.0.final_quantity', 0);
        $this->assertDatabaseHas('cart_merge_requests', ['user_id' => $alice->id]);
        $this->assertDatabaseMissing('cart_merge_requests', ['user_id' => $bob->id]);
        $this->actingAs($bob)->getJson('/api/cart')->assertOk()->assertExactJson($before);
    }

    public function test_merge_rechecks_stock_after_it_falls_below_the_saved_quantity(): void
    {
        $this->actingAs(User::factory()->create());
        DB::table('products')->insert(['id' => 1, 'name' => 'Watch', 'price' => '12.50', 'stock' => 5]);
        $input = ['items' => [['product_id' => 1, 'quantity' => 5]]];
        $this->withHeader('Idempotency-Key', 'exact')->postJson('/api/cart/merge', $input)
            ->assertOk()->assertJsonPath('data.adjustments', [])->assertJsonPath('data.items.0.quantity', 5);
        $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 5]);

        DB::table('products')->where('id', 1)->update(['stock' => 2]);
        $this->withHeader('Idempotency-Key', 'reduced')->postJson('/api/cart/merge', $input)
            ->assertOk()->assertJsonPath('data.adjustments', [
                ['product_id' => 1, 'requested_quantity' => 10, 'final_quantity' => 2],
            ])->assertJsonPath('data.subtotal', '25.00');
        $this->assertDatabaseCount('cart_items', 1);
        $this->assertDatabaseHas('cart_items', ['product_id' => 1, 'quantity' => 2]);

        DB::table('products')->where('id', 1)->update(['stock' => 0]);
        $this->withHeader('Idempotency-Key', 'sold-out')->postJson('/api/cart/merge', $input)
            ->assertOk()->assertJsonPath('data.items', [])->assertJsonPath('data.subtotal', '0.00')
            ->assertJsonPath('data.adjustments.0.final_quantity', 0);
        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_merge_excludes_unavailable_products_even_with_positive_stock(): void
    {
        $this->actingAs(User::factory()->create());
        DB::table('brands')->insert(['id' => 2, 'status' => 'inactive']);
        DB::table('categories')->insert(['id' => 2, 'status' => 'inactive']);
        DB::table('products')->insert([
            ['id' => 1, 'name' => 'A', 'price' => 10, 'status' => 'discontinued', 'brand_id' => 1, 'category_id' => 1],
            ['id' => 2, 'name' => 'B', 'price' => 20, 'status' => 'active', 'brand_id' => 2, 'category_id' => 1],
            ['id' => 3, 'name' => 'C', 'price' => 30, 'status' => 'active', 'brand_id' => 1, 'category_id' => 2],
        ]);
        $this->withHeader('Idempotency-Key', 'inactive')->postJson('/api/cart/merge', ['items' => [
            ['product_id' => 1, 'quantity' => 1],
            ['product_id' => 2, 'quantity' => 1],
            ['product_id' => 3, 'quantity' => 1],
        ]])->assertOk()->assertJsonPath('data.items', [])->assertJsonCount(3, 'data.adjustments')
            ->assertJsonPath('data.adjustments.*.final_quantity', [0, 0, 0]);
        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_invalid_lines_do_not_change_an_existing_cart_or_consume_the_merge_key(): void
    {
        $member = User::factory()->create();
        $cart = DB::table('carts')->insertGetId(['user_id' => $member->id]);
        DB::table('products')->insert(['id' => 1, 'name' => 'Watch', 'price' => 10]);
        DB::table('cart_items')->insert(['cart_id' => $cart, 'product_id' => 1, 'quantity' => 2]);
        $this->actingAs($member)->withHeader('Idempotency-Key', 'retry')->postJson('/api/cart/merge', ['items' => [
            ['product_id' => 1, 'quantity' => 3],
            ['product_id' => 1, 'quantity' => -1],
            ['product_id' => 1, 'quantity' => 1.5],
            ['product_id' => 0, 'quantity' => 1],
            ['product_id' => 1, 'quantity' => 1, 'cart_id' => $cart],
        ]])->assertUnprocessable()->assertJsonValidationErrors([
            'items.1.quantity', 'items.2.quantity', 'items.3.product_id', 'items.4',
        ]);
        $this->assertDatabaseCount('cart_merge_requests', 0);
        $this->assertDatabaseHas('cart_items', ['cart_id' => $cart, 'product_id' => 1, 'quantity' => 2]);
        $this->postJson('/api/cart/merge', ['items' => [['product_id' => 1, 'quantity' => 3]]])
            ->assertOk()->assertJsonPath('data.items.0.quantity', 5);
    }
}
