<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class CheckoutValidationTest extends TestCase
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
            });
            DB::table($tableName)->insert(['id' => 1, 'status' => 'active']);
        }
        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('brand_id')->default(1);
            $table->foreignId('category_id')->default(1);
            $table->decimal('price', 15, 2);
            $table->integer('stock')->default(5);
            $table->string('status')->default('active');
        });
        DB::table('products')->insert(['id' => 1, 'price' => '1000000.10']);
    }

    private function payload(): array
    {
        return [
            'receiver_name' => 'Nguyễn Á Châu',
            'receiver_phone' => '+84 912 345 678',
            'receiver_email' => 'chau@example.com',
            'shipping_address' => '12 Nguyễn Huệ, TP.HCM',
            'payment_method' => 'cod',
            'items' => [['product_id' => 1, 'quantity' => 2]],
        ];
    }

    public function test_guest_and_member_can_validate_checkout_without_creating_an_order(): void
    {
        $this->postJson('/api/checkout/validate', $this->payload())->assertNoContent();
        $this->assertGuest();
        $payload = $this->payload();
        $payload['receiver_phone'] = '0912345678';
        $payload['note'] = 'Giao buổi sáng';
        $this->actingAs(User::factory()->create())->postJson('/api/checkout/validate', $payload)->assertNoContent();
    }

    public function test_guest_receives_field_errors_instead_of_a_login_challenge(): void
    {
        $this->postJson('/api/checkout/validate', [])->assertUnprocessable()->assertJsonValidationErrors([
            'receiver_name', 'receiver_phone', 'receiver_email', 'shipping_address', 'items',
        ]);
        $this->postJson('/api/checkout/validate', [
            'receiver_name' => '  ',
            'receiver_phone' => '123abc',
            'receiver_email' => 'chau@localhost',
            'shipping_address' => str_repeat('a', 501),
            'payment_method' => 'card',
            'items' => [],
        ])->assertUnprocessable()->assertJsonValidationErrors([
            'receiver_name', 'receiver_phone', 'receiver_email', 'shipping_address', 'payment_method', 'items',
        ]);
    }

    public function test_invalid_quantities_duplicate_products_and_client_prices_are_rejected(): void
    {
        $payload = $this->payload();
        $payload['items'] = [
            ['product_id' => 1, 'quantity' => 0],
            ['product_id' => '1', 'quantity' => -2],
            ['product_id' => 2, 'quantity' => 1.5],
            ['product_id' => 3, 'quantity' => 65536],
            ['product_id' => 4],
            ['quantity' => 1],
            ['product_id' => 5, 'quantity' => 1, 'price' => 1],
        ];
        $this->postJson('/api/checkout/validate', $payload)->assertUnprocessable()->assertJsonValidationErrors([
            'items.0.product_id', 'items.1.product_id', 'items.0.quantity', 'items.1.quantity',
            'items.2.quantity', 'items.3.quantity', 'items.4.quantity', 'items.5.product_id', 'items.6',
        ]);
    }

    public function test_unknown_product_is_reported_on_the_correct_line(): void
    {
        $payload = $this->payload();
        $payload['items'][] = ['product_id' => 999, 'quantity' => 1];
        $this->postJson('/api/checkout/validate', $payload)->assertUnprocessable()
            ->assertJsonValidationErrors('items.1.product_id')->assertJsonMissingValidationErrors('items.0.product_id');
    }

    public function test_member_receives_errors_for_invalid_types_and_oversized_fields(): void
    {
        $payload = $this->payload();
        $payload['receiver_name'] = str_repeat('Đ', 101);
        $payload['receiver_email'] = str_repeat('a', 245).'@example.com';
        $payload['receiver_phone'] = ['0912345678'];
        $payload['note'] = ['invalid'];
        $payload['items'] = [['product_id' => true, 'quantity' => true]];
        $this->actingAs(User::factory()->create())->postJson('/api/checkout/validate', $payload)
            ->assertUnprocessable()->assertJsonValidationErrors([
                'receiver_name', 'receiver_email', 'receiver_phone', 'note', 'items.0.product_id', 'items.0.quantity',
            ]);
    }

    public function test_guest_quote_ignores_forged_totals_and_member_quote_uses_updated_prices(): void
    {
        DB::table('products')->insert(['id' => 2, 'price' => '2000000.25']);
        $payload = [
            'items' => [['product_id' => '2', 'quantity' => 2], ['product_id' => 1, 'quantity' => 3]],
            'payment_method' => 'cod',
            'subtotal' => 1,
            'shipping_fee' => -1000,
            'total_amount' => 0,
        ];
        $this->postJson('/api/checkout/quote', $payload)->assertOk()->assertExactJson(['data' => [
            'items' => [
                ['product_id' => 2, 'quantity' => 2, 'unit_price' => '2000000.25', 'subtotal' => '4000000.50'],
                ['product_id' => 1, 'quantity' => 3, 'unit_price' => '1000000.10', 'subtotal' => '3000000.30'],
            ],
            'subtotal' => '7000000.80',
            'shipping_fee' => '0.00',
            'total_amount' => '7000000.80',
            'payment_method' => 'cod',
        ]]);
        $this->assertGuest();
        DB::table('products')->where('id', 1)->update(['price' => '900000.05']);
        $this->actingAs(User::factory()->create())->postJson('/api/checkout/quote', $payload)->assertOk()
            ->assertJsonPath('data.items.1.unit_price', '900000.05')
            ->assertJsonPath('data.total_amount', '6700000.65');
        $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 5]);
    }

    public function test_quote_rejects_client_prices_and_non_cod_payment(): void
    {
        $this->postJson('/api/checkout/quote', [
            'payment_method' => 'card',
            'items' => [['product_id' => 1, 'quantity' => 2, 'unit_price' => 1, 'subtotal' => 2]],
        ])->assertUnprocessable()->assertJsonValidationErrors(['items.0', 'payment_method']);
    }

    public function test_quote_rejects_insufficient_stock_unavailable_products_and_decimal_overflow(): void
    {
        $payload = ['items' => [['product_id' => 1, 'quantity' => 2]]];
        DB::table('products')->update(['stock' => 1]);
        $this->postJson('/api/checkout/quote', $payload)->assertUnprocessable()
            ->assertJsonValidationErrors('items.0.quantity');
        DB::table('products')->update(['stock' => 2, 'price' => '5000000000000.00']);
        $this->postJson('/api/checkout/quote', $payload)->assertUnprocessable()
            ->assertJsonValidationErrors('items');
        DB::table('brands')->update(['status' => 'inactive']);
        $this->postJson('/api/checkout/quote', $payload)->assertUnprocessable()
            ->assertJsonValidationErrors('items.0.product_id');
    }

    public function test_quote_and_validation_return_all_stock_errors_with_original_line_indexes(): void
    {
        DB::table('products')->insert([
            ['id' => 2, 'price' => 10, 'stock' => 0, 'status' => 'active'],
            ['id' => 3, 'price' => 10, 'stock' => 5, 'status' => 'inactive'],
        ]);
        $payload = $this->payload();
        $payload['items'] = [
            ['product_id' => 2, 'quantity' => 1],
            ['product_id' => 1, 'quantity' => 6],
            ['product_id' => 3, 'quantity' => 1],
        ];
        foreach (['quote', 'validate'] as $endpoint) {
            $this->postJson("/api/checkout/$endpoint", $payload)->assertUnprocessable()
                ->assertJsonValidationErrors(['items.0.quantity', 'items.1.quantity', 'items.2.product_id'])
                ->assertJsonFragment(['items.0.quantity' => ['Sản phẩm đã hết hàng.']]);
        }
    }
}
