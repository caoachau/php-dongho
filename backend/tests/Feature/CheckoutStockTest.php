<?php

namespace Tests\Feature;

use App\Services\CheckoutStockService;
use App\Services\OrderCodeService;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Database\QueryException;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Tests\TestCase;

class CheckoutStockTest extends TestCase
{
    use DatabaseMigrations;

    protected function setUp(): void
    {
        parent::setUp();
        foreach (['brands', 'categories'] as $table) {
            Schema::create($table, function (Blueprint $table): void {
                $table->id();
                $table->string('status');
            });
            DB::table($table)->insert(['id' => 1, 'status' => 'active']);
        }
        Schema::create('products', function (Blueprint $table): void {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('brand_id')->default(1);
            $table->foreignId('category_id')->default(1);
            $table->string('status')->default('active');
            $table->decimal('price', 15, 2);
            $table->unsignedInteger('stock');
            $table->timestamps();
        });
        DB::table('products')->insert([
            ['id' => 1, 'stock' => 1, 'price' => '10.25'],
            ['id' => 2, 'stock' => 4, 'price' => '15.00'],
        ]);
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->decimal('total_amount', 15, 2);
            $table->string('order_code', 50)->nullable()->unique('uq_orders_order_code');
            $table->timestamps();
        });
    }

    public function test_last_unit_can_only_be_sold_once(): void
    {
        $service = app(CheckoutStockService::class);
        $items = [['product_id' => 1, 'quantity' => 1]];
        $save = function (array $quote): int {
            $this->assertGreaterThan(0, DB::transactionLevel());

            return DB::table('orders')->insertGetId(['total_amount' => $quote['total_amount']]);
        };
        $id = $service->placeOrder($items, $save);
        $this->assertDatabaseHas('orders', ['id' => $id, 'total_amount' => '10.25']);
        try {
            $service->placeOrder($items, $save);
            $this->fail('The last unit was sold twice.');
        } catch (ValidationException $error) {
            $this->assertArrayHasKey('items.0.quantity', $error->errors());
        }
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 0]);
    }

    public function test_failed_order_write_rolls_back_every_stock_change_and_the_order(): void
    {
        try {
            app(CheckoutStockService::class)->placeOrder([
                ['product_id' => 2, 'quantity' => 3],
                ['product_id' => 1, 'quantity' => 1],
            ], function (array $quote): never {
                $this->assertSame('55.25', $quote['total_amount']);
                $this->assertDatabaseHas('products', ['id' => 2, 'stock' => 1]);
                $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 0]);
                DB::table('orders')->insert(['total_amount' => $quote['total_amount']]);
                throw new RuntimeException('Order line write failed');
            });
            $this->fail('Expected the order write to fail.');
        } catch (RuntimeException $error) {
            $this->assertSame('Order line write failed', $error->getMessage());
        }
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 1]);
        $this->assertDatabaseHas('products', ['id' => 2, 'stock' => 4]);
    }

    public function test_invalid_or_insufficient_quantities_never_change_stock(): void
    {
        foreach ([-1, 0, 1.5, 2] as $quantity) {
            try {
                app(CheckoutStockService::class)->placeOrder([
                    ['product_id' => 2, 'quantity' => 2],
                    ['product_id' => 1, 'quantity' => $quantity],
                ], fn () => $this->fail('Order should not be written.'));
                $this->fail('Expected a stock error.');
            } catch (ValidationException $error) {
                $this->assertArrayHasKey('items.1.quantity', $error->errors());
            }
        }
        $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 1]);
        $this->assertDatabaseHas('products', ['id' => 2, 'stock' => 4]);
    }

    public function test_mixed_cart_reports_every_invalid_line_before_writing_any_order_or_stock(): void
    {
        DB::table('products')->insert([
            ['id' => 3, 'stock' => 0, 'price' => 25, 'status' => 'active'],
            ['id' => 4, 'stock' => 7, 'price' => 30, 'status' => 'inactive'],
        ]);
        $before = DB::table('products')->orderBy('id')->pluck('stock', 'id')->all();
        try {
            app(CheckoutStockService::class)->placeOrder([
                ['product_id' => 2, 'quantity' => 1],
                ['product_id' => 3, 'quantity' => 1],
                ['product_id' => 4, 'quantity' => 1],
                ['product_id' => 1, 'quantity' => 2],
                ['product_id' => 999, 'quantity' => 1],
            ], fn () => $this->fail('Invalid cart reached order creation.'));
            $this->fail('Expected invalid items to be rejected.');
        } catch (ValidationException $error) {
            $this->assertEqualsCanonicalizing([
                'items.1.quantity', 'items.2.product_id', 'items.3.quantity', 'items.4.product_id',
            ], array_keys($error->errors()));
        }
        $this->assertDatabaseCount('orders', 0);
        $this->assertSame($before, DB::table('products')->orderBy('id')->pluck('stock', 'id')->all());
    }

    public function test_product_deactivated_after_quote_prevents_the_whole_order(): void
    {
        $items = [['product_id' => 2, 'quantity' => 4], ['product_id' => 1, 'quantity' => 1]];
        $this->postJson('/api/checkout/quote', ['items' => $items])->assertOk();
        DB::table('products')->where('id', 1)->update(['status' => 'inactive']);
        try {
            app(CheckoutStockService::class)->placeOrder($items, fn () => $this->fail('Order should not be saved.'));
            $this->fail('Expected product to be unavailable.');
        } catch (ValidationException $error) {
            $this->assertArrayHasKey('items.1.product_id', $error->errors());
        }
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('products', ['id' => 2, 'stock' => 4]);
        $this->assertDatabaseHas('products', ['id' => 1, 'stock' => 1]);
    }

    public function test_order_code_collision_does_not_deduct_stock_twice(): void
    {
        DB::table('orders')->insert(['order_code' => 'TAKEN', 'total_amount' => '100.00']);
        $codes = $this->createPartialMock(OrderCodeService::class, ['generate']);
        $codes->expects($this->exactly(2))->method('generate')->willReturn('TAKEN', 'NEW');

        $order = app(CheckoutStockService::class)->placeOrder(
            [['product_id' => 2, 'quantity' => 2]],
            fn (array $quote): array => $codes->insertOrder(['total_amount' => $quote['total_amount']])
        );

        $this->assertSame('NEW', $order['order_code']);
        $this->assertDatabaseHas('orders', $order + ['total_amount' => '30.00']);
        $this->assertDatabaseCount('orders', 2);
        $this->assertDatabaseHas('products', ['id' => 2, 'stock' => 2]);
    }

    public function test_innodb_locks_selected_rows_before_the_first_decrement(): void
    {
        if (! in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            $this->markTestSkipped('Requires an isolated MySQL or MariaDB test database.');
        }

        config(['database.connections.competitor' => config('database.connections.'.DB::getDefaultConnection())]);
        $other = DB::connection('competitor');
        $other->statement('SET SESSION innodb_lock_wait_timeout = 1');
        $blocked = false;
        DB::listen(function (QueryExecuted $event) use ($other, &$blocked): void {
            if ($event->connectionName === 'competitor' || ! str_contains(strtolower($event->sql), 'for update')) {
                return;
            }
            $this->assertGreaterThan(0, $event->connection->transactionLevel());
            $this->assertSame(1, (int) $event->connection->table('products')->where('id', 1)->value('stock'));
            $this->assertSame(1, $other->table('products')->where('id', 2)->decrement('stock'));
            try {
                $other->table('products')->where('id', 1)->decrement('stock');
                $this->fail('A second connection changed a locked product.');
            } catch (QueryException $error) {
                $this->assertSame(1205, $error->errorInfo[1]);
                $blocked = true;
            }
        });

        try {
            app(CheckoutStockService::class)->placeOrder(
                [['product_id' => 1, 'quantity' => 1]],
                fn (array $quote): int => DB::table('orders')->insertGetId(['total_amount' => $quote['total_amount']])
            );
            $this->assertTrue($blocked);
            $this->assertSame(0, (int) $other->table('products')->where('id', 1)->value('stock'));
        } finally {
            DB::purge('competitor');
        }
    }
}
