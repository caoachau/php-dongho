<?php

namespace App\Services;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Brick\Math\BigDecimal;
use Illuminate\Support\Facades\DB;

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
            $stock = $this->availableStock($product);
            $lineTotal = $stock > 0 ? BigDecimal::of($product->price)->multipliedBy($quantity) : $zero;
            $subtotal = $subtotal->plus($lineTotal);
            $items[] = [
                'id' => (int) $product->line_id,
                'quantity' => $quantity,
                'product' => array_replace((new ProductResource($product))->resolve(), [
                    'stock' => $stock,
                ]),
                'line_total' => (string) $lineTotal,
            ];
        }

        return ['items' => $items, 'subtotal' => (string) $subtotal];
    }

    private function availableStock(?Product $product): int
    {
        if ($product?->status !== 'active' || $product->brand?->status !== 'active' || $product->category?->status !== 'active') {
            return 0;
        }

        return min($product->stock, 65535);
    }

    /** @param list<array{product_id: int|string, quantity: int|string}> $items */
    public function merge(int $userId, array $items, string $key): array
    {
        $quantities = [];
        foreach ($items as $item) {
            $id = (int) $item['product_id'];
            $quantities[$id] = ($quantities[$id] ?? 0) + (int) $item['quantity'];
        }
        ksort($quantities);
        $payloadHash = hash('sha256', json_encode($quantities, JSON_THROW_ON_ERROR));
        $identity = ['user_id' => $userId, 'key_hash' => hash('sha256', $key)];

        return DB::transaction(function () use ($userId, $quantities, $identity, $payloadHash): array {
            // Serialize even the first two merges, when the member has no cart row yet.
            DB::table('users')->where('id', $userId)->lockForUpdate()->firstOrFail();
            $receipt = DB::table('cart_merge_requests')->where($identity)->lockForUpdate()->first();
            if ($receipt !== null) {
                abort_if($receipt->payload_hash !== $payloadHash, 409);

                return json_decode($receipt->response, true, flags: JSON_THROW_ON_ERROR);
            }

            $cartId = DB::table('carts')->where('user_id', $userId)->lockForUpdate()->value('id');
            if ($cartId === null) {
                $cartId = DB::table('carts')->insertGetId(['user_id' => $userId, 'created_at' => now(), 'updated_at' => now()]);
            }

            $products = Product::query()->with(['category', 'brand'])->whereKey(array_keys($quantities))
                ->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $existing = DB::table('cart_items')->where('cart_id', $cartId)
                ->whereIn('product_id', array_keys($quantities))->lockForUpdate()->pluck('quantity', 'product_id');
            $adjustments = [];
            $rows = [];
            $unavailable = [];
            foreach ($quantities as $id => $quantity) {
                $requested = $quantity + (int) $existing->get($id, 0);
                $final = min($requested, $this->availableStock($products->get($id)));
                if ($final < $requested) {
                    $adjustments[] = ['product_id' => $id, 'requested_quantity' => min($requested, 9007199254740991), 'final_quantity' => $final];
                }
                if ($final === 0) {
                    $unavailable[] = $id;

                    continue;
                }
                $rows[] = ['cart_id' => $cartId, 'product_id' => $id, 'quantity' => $final, 'created_at' => now(), 'updated_at' => now()];
            }

            if ($unavailable) {
                DB::table('cart_items')->where('cart_id', $cartId)->whereIn('product_id', $unavailable)->delete();
            }
            if ($rows) {
                DB::table('cart_items')->upsert($rows, ['cart_id', 'product_id'], ['quantity', 'updated_at']);
            }
            $result = $this->get($userId) + ['adjustments' => $adjustments];
            DB::table('cart_merge_requests')->insert($identity + [
                'payload_hash' => $payloadHash,
                'response' => json_encode($result, JSON_THROW_ON_ERROR),
            ]);

            return $result;
        }, 3);
    }
}
