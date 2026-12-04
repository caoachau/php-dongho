<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Brick\Math\BigDecimal;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderItem>
 */
class OrderItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $product = null;
        $findProduct = static function (array $attributes) use (&$product): Product {
            return $product ??= Product::query()->findOrFail($attributes['product_id']);
        };

        return [
            'order_id' => Order::factory(),
            'product_id' => Product::factory(),
            'product_name' => fn (array $attributes): string => $findProduct($attributes)->name,
            'product_sku' => fn (array $attributes): string => $findProduct($attributes)->sku,
            'quantity' => 1,
            'unit_price' => fn (array $attributes): string => $findProduct($attributes)->price,
            'subtotal' => fn (array $attributes): string => (string) BigDecimal::of($attributes['unit_price'])->multipliedBy($attributes['quantity']),
        ];
    }
}
