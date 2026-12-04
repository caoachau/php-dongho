<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use App\OrderStatus;
use App\PaymentMethod;
use App\PaymentStatus;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subtotal = fake()->numberBetween(5_000, 100_000) * 100;

        return [
            'user_id' => User::factory(),
            'order_code' => 'WS-'.Str::upper(Str::random(16)),
            'receiver_name' => fake()->name(),
            'receiver_phone' => '09'.fake()->numerify('########'),
            'receiver_email' => fake()->safeEmail(),
            'shipping_address' => fake()->address(),
            'subtotal' => $subtotal,
            'shipping_fee' => 0,
            'total_amount' => $subtotal,
            'payment_method' => PaymentMethod::Cod->value,
            'payment_status' => PaymentStatus::Unpaid->value,
            'order_status' => OrderStatus::Pending->value,
        ];
    }

    public function guest(): static
    {
        return $this->state(['user_id' => null]);
    }
}
