<?php

namespace App\Services;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Brick\Math\BigDecimal;

class MemberCartService
{
    /**
     * @return array{items: list<array{id: int, quantity: int, product: array, line_total: string}>, subtotal: string}
     */
    public function get(int $userId): array
    {
        $products = Product::query()
            ->join('cart_items', 'cart_items.product_id', '=', 'products.id')
            ->join('carts', 'carts.id', '=', 'cart_items.cart_id')
            ->where('carts.user_id', $userId)
            ->with(['category', 'brand', 'images'])
            ->orderBy('cart_items.id')
            ->get(['products.*', 'cart_items.id as line_id', 'cart_items.quantity']);

        $items = [];
        $zero = BigDecimal::of('0.00');
        $subtotal = $zero;
        foreach ($products as $product) {
            $quantity = (int) $product->quantity;
            $available = $product->status === 'active'
                && $product->category?->status === 'active'
                && $product->brand?->status === 'active'
                && $product->stock > 0;
            $lineTotal = $available ? BigDecimal::of($product->price)->multipliedBy($quantity) : $zero;
            $subtotal = $subtotal->plus($lineTotal);
            $items[] = [
                'id' => (int) $product->line_id,
                'quantity' => $quantity,
                'product' => array_replace((new ProductResource($product))->resolve(), [
                    'stock' => $available ? $product->stock : 0,
                ]),
                'line_total' => (string) $lineTotal,
            ];
        }

        return ['items' => $items, 'subtotal' => (string) $subtotal];
    }
}
