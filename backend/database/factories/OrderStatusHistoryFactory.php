<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\OrderStatus;
use App\OrderStatusActorType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderStatusHistory>
 */
class OrderStatusHistoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory()->guest(),
            'actor_user_id' => null,
            'from_status' => null,
            'to_status' => OrderStatus::Pending->value,
            'actor_type' => OrderStatusActorType::Guest->value,
            'changed_at' => now(),
        ];
    }
}
