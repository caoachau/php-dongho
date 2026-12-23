<?php

namespace App\Services;

use App\Models\Product;
use Brick\Math\BigDecimal;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Validation\ValidationException;

class CheckoutPricingService
{
    /**
     * @param  list<array{product_id: int|string, quantity: int|string}>  $items
     * @return array{items: list<array{product_id: int, quantity: int, unit_price: string, subtotal: string}>, subtotal: string, shipping_fee: string, total_amount: string, payment_method: string}
     */
    public function quote(array $items, bool $lockForUpdate = false): array
    {
        $products = $this->validatedProducts($items, $lockForUpdate);
        $lines = [];
        $subtotal = BigDecimal::of('0.00');
        foreach ($items as $item) {
            $product = $products->get((int) $item['product_id']);
            $quantity = (int) $item['quantity'];
            $price = BigDecimal::of($product->price);
            $amount = $price->multipliedBy($quantity);
            $subtotal = $subtotal->plus($amount);
            if ($price->isNegative() || $subtotal->isGreaterThan('9999999999999.99')) {
                throw ValidationException::withMessages(['items' => 'Giá trị đơn hàng không hợp lệ.']);
            }

            $lines[] = [
                'product_id' => $product->id,
                'quantity' => $quantity,
                'unit_price' => (string) $price,
                'subtotal' => (string) $amount,
            ];
        }

        return [
            'items' => $lines,
            'subtotal' => (string) $subtotal,
            'shipping_fee' => '0.00',
            'total_amount' => (string) $subtotal,
            'payment_method' => 'cod',
        ];
    }

    /**
     * @param  list<array{product_id: int|string, quantity: int|string}>  $items
     * @return Collection<int, Product>
     */
    public function validatedProducts(array $items, bool $lockForUpdate = false): Collection
    {
        $query = Product::query()
            ->whereKey(array_column($items, 'product_id'))
            ->where('status', 'active')
            ->whereRelation('brand', 'status', 'active')
            ->whereRelation('category', 'status', 'active');

        if ($lockForUpdate) {
            $query->orderBy('id')->lockForUpdate();
        }

        $products = $query
            ->get(['id', 'price', 'stock'])->keyBy('id');

        $errors = [];
        foreach ($items as $index => $item) {
            $product = $products->get((int) $item['product_id']);
            $quantity = $item['quantity'];
            if ($product === null) {
                $errors["items.$index.product_id"] = 'Sản phẩm không tồn tại hoặc đã ngừng bán.';
            } elseif ($product->stock <= 0) {
                $errors["items.$index.quantity"] = 'Sản phẩm đã hết hàng.';
            } elseif (! is_numeric($quantity) || filter_var($quantity, FILTER_VALIDATE_INT) === false || $quantity < 1 || $quantity > 65535) {
                $errors["items.$index.quantity"] = 'Số lượng phải là số nguyên từ 1 đến 65535.';
            } elseif ($quantity > $product->stock) {
                $errors["items.$index.quantity"] = "Chỉ còn {$product->stock} sản phẩm trong kho.";
            }
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }

        return $products;
    }
}
