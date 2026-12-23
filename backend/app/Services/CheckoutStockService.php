<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutStockService
{
    public function __construct(private readonly CheckoutPricingService $pricing) {}

    /**
     * The callback writes the order and its lines on the same connection.
     * It may be retried on deadlock. Defer external effects until after commit.
     *
     * @template T
     *
     * @param  list<array{product_id: int|string, quantity: int|string}>  $items  Validated checkout items
     * @param  Closure(array): T  $saveOrder
     * @return T
     */
    public function placeOrder(array $items, Closure $saveOrder): mixed
    {
        if ($items === [] || count(array_unique(array_column($items, 'product_id'))) !== count($items)) {
            throw ValidationException::withMessages(['items' => 'Danh sách sản phẩm trống hoặc bị trùng.']);
        }

        return DB::transaction(function () use ($items, $saveOrder): mixed {
            $quote = $this->pricing->quote($items, lockForUpdate: true);
            foreach ($quote['items'] as $index => $line) {
                $changed = DB::table('products')
                    ->where('id', $line['product_id'])
                    ->where('stock', '>=', $line['quantity'])
                    ->decrement('stock', $line['quantity'], ['updated_at' => now()]);

                if ($changed !== 1) {
                    throw ValidationException::withMessages(["items.$index.quantity" => 'Số lượng vượt quá tồn kho.']);
                }
            }

            return $saveOrder($quote);
        }, 3);
    }
}
