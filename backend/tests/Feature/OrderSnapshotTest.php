<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\OrderStatus;
use App\OrderStatusActorType;
use App\PaymentMethod;
use App\PaymentStatus;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class OrderSnapshotTest extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        $connection = DB::connection();

        $this->assertSame('sqlite', $connection->getDriverName());
        $this->assertSame(':memory:', $connection->getDatabaseName());
    }

    public function test_guest_order_retains_the_product_snapshot_after_catalog_edits(): void
    {
        $product = Product::factory()->create([
            'name' => 'Field Watch',
            'sku' => 'FIELD-01',
            'price' => '199999.95',
        ]);
        $snapshot = OrderItem::snapshotFor($product, 3);

        $order = Order::query()->create([
            'order_code' => 'WS-GUEST-01',
            'receiver_name' => 'Guest Buyer',
            'receiver_phone' => '0900000000',
            'receiver_email' => 'guest@example.test',
            'shipping_address' => 'Test address',
            'subtotal' => $snapshot['subtotal'],
            'total_amount' => $snapshot['subtotal'],
        ]);
        $order->items()->create($snapshot);
        $order->statusHistories()->create([
            'actor_type' => OrderStatusActorType::Guest,
            'to_status' => OrderStatus::Pending,
            'changed_at' => now(),
        ]);

        $product->update(['name' => 'Field Watch II', 'sku' => 'FIELD-02', 'price' => '250000.00']);

        $order = $order->fresh(['items.product', 'statusHistories']);
        $item = $order->items->sole();
        $initial = $order->statusHistories->sole();

        $this->assertDatabaseCount('users', 0);
        $this->assertNull($order->user_id);
        $this->assertSame(OrderStatus::Pending, $order->order_status);
        $this->assertSame(PaymentMethod::Cod, $order->payment_method);
        $this->assertSame(PaymentStatus::Unpaid, $order->payment_status);
        $this->assertSame('0.00', $order->shipping_fee);
        $this->assertSame('599999.85', $order->total_amount);
        $this->assertSame('Field Watch', $item->product_name);
        $this->assertSame('FIELD-01', $item->product_sku);
        $this->assertSame(3, $item->quantity);
        $this->assertSame('199999.95', $item->unit_price);
        $this->assertSame('599999.85', $item->subtotal);
        $this->assertSame('250000.00', $item->product->price);
        $this->assertNull($initial->from_status);
        $this->assertNull($initial->actor_user_id);
        $this->assertSame(OrderStatus::Pending, $initial->to_status);
        $this->assertSame(OrderStatusActorType::Guest, $initial->actor_type);
    }

    public function test_order_history_serializes_enum_values_as_strings(): void
    {
        $order = Order::factory()->guest()->create(['order_status' => OrderStatus::Confirmed]);
        $record = $order->statusHistories()->create([
            'from_status' => OrderStatus::Pending,
            'to_status' => OrderStatus::Confirmed,
            'actor_type' => OrderStatusActorType::System,
            'changed_at' => now(),
        ])->fresh();

        $this->assertSame(OrderStatus::Pending, $record->from_status);
        $this->assertSame(OrderStatus::Confirmed, $record->to_status);
        $this->assertSame('pending', $record->toArray()['from_status']);
        $this->assertSame('confirmed', $record->toArray()['to_status']);
        $this->assertSame('system', $record->toArray()['actor_type']);
        $this->assertSame('confirmed', $order->fresh()->toArray()['order_status']);
    }

    #[DataProvider('invalidQuantities')]
    public function test_snapshot_rejects_quantities_outside_the_column_range(int $quantity): void
    {
        $product = Product::factory()->create();

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('The order quantity is outside the supported range.');

        OrderItem::snapshotFor($product, $quantity);
    }

    /**
     * @return array<string, array{int}>
     */
    public static function invalidQuantities(): array
    {
        return [
            'zero' => [0],
            'above unsigned smallint' => [65_536],
        ];
    }

    public function test_snapshot_rejects_an_amount_that_exceeds_the_decimal_column(): void
    {
        $product = Product::factory()->create(['price' => '5000000000000.00']);

        $this->expectException(InvalidArgumentException::class);
        $this->expectExceptionMessage('The order line amount is outside the supported range.');

        OrderItem::snapshotFor($product, 2);
    }
}
