<?php

namespace App\Models;

use Brick\Math\BigDecimal;
use Database\Factories\OrderItemFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use InvalidArgumentException;

class OrderItem extends Model
{
    /** @use HasFactory<OrderItemFactory> */
    use HasFactory;

    private const MAX_QUANTITY = 65_535;

    private const MAX_SUBTOTAL = '9999999999999.99';

    protected $fillable = ['order_id', 'product_id', 'product_name', 'product_sku', 'quantity', 'unit_price', 'subtotal'];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'decimal:2',
            'subtotal' => 'decimal:2',
        ];
    }

    /**
     * Capture the catalog values once before saving an order line.
     *
     * @return array{product_id: int, product_name: string, product_sku: string, quantity: int, unit_price: string, subtotal: string}
     */
    public static function snapshotFor(Product $product, int $quantity): array
    {
        if (! $product->exists || $product->getKey() === null) {
            throw new InvalidArgumentException('An order line requires a saved product.');
        }

        if ($quantity < 1 || $quantity > self::MAX_QUANTITY) {
            throw new InvalidArgumentException('The order quantity is outside the supported range.');
        }

        $unitPrice = BigDecimal::of($product->price);
        $subtotal = $unitPrice->multipliedBy($quantity);

        if ($unitPrice->isNegative() || $subtotal->isGreaterThan(self::MAX_SUBTOTAL)) {
            throw new InvalidArgumentException('The order line amount is outside the supported range.');
        }

        return [
            'product_id' => $product->getKey(),
            'product_name' => $product->name,
            'product_sku' => $product->sku,
            'quantity' => $quantity,
            'unit_price' => (string) $unitPrice,
            'subtotal' => (string) $subtotal,
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
