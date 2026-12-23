<?php

namespace App\Services;

use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

class OrderCodeService
{
    private const MAX_ATTEMPTS = 5;

    public function generate(): string
    {
        return 'DH-'.strtoupper(bin2hex(random_bytes(12)));
    }

    /**
     * @param  array<string, mixed>  $attributes  Server-prepared order fields.
     * @return array{id: int, order_code: string}
     */
    public function insertOrder(array $attributes): array
    {
        for ($attempt = 1; ; $attempt++) {
            $code = $this->generate();
            try {
                $id = DB::table('orders')->insertGetId([
                    ...$attributes,
                    'order_code' => $code,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                return ['id' => $id, 'order_code' => $code];
            } catch (UniqueConstraintViolationException $exception) {
                if ($attempt >= self::MAX_ATTEMPTS || ! $this->isOrderCodeCollision($exception)) {
                    throw $exception;
                }
            }
        }
    }

    private function isOrderCodeCollision(UniqueConstraintViolationException $exception): bool
    {
        $message = $exception->errorInfo[2] ?? '';

        return str_ends_with($message, 'UNIQUE constraint failed: orders.order_code')
            || preg_match("/for key ['\x60](?:orders\.)?uq_orders_order_code['\x60]$/i", $message) === 1;
    }
}
