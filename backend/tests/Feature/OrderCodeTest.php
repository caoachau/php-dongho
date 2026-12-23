<?php

namespace Tests\Feature;

use App\Services\OrderCodeService;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class OrderCodeTest extends TestCase
{
    use DatabaseMigrations;

    protected function setUp(): void
    {
        parent::setUp();
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable();
            $table->string('order_code', 50)->unique('uq_orders_order_code');
            $table->timestamps();
        });
    }

    public function test_guest_and_member_orders_receive_server_generated_codes(): void
    {
        $service = new OrderCodeService;
        foreach ([null, 1] as $userId) {
            $order = $service->insertOrder(['user_id' => $userId, 'order_code' => 'CLIENT']);
            $this->assertMatchesRegularExpression('/\ADH-[A-F0-9]{24}\z/', $order['order_code']);
            $this->assertDatabaseHas('orders', $order + ['user_id' => $userId]);
        }
        $this->assertSame(2, DB::table('orders')->distinct()->count('order_code'));
    }

    public function test_collision_retries_the_insert_without_overwriting_the_existing_order(): void
    {
        DB::table('orders')->insert(['order_code' => 'TAKEN', 'user_id' => 1]);
        $service = $this->createPartialMock(OrderCodeService::class, ['generate']);
        $service->expects($this->exactly(2))->method('generate')->willReturn('TAKEN', 'NEW');

        $order = DB::transaction(fn (): array => $service->insertOrder(['user_id' => 2]));

        $this->assertSame('NEW', $order['order_code']);
        $this->assertDatabaseHas('orders', ['order_code' => 'TAKEN', 'user_id' => 1]);
        $this->assertDatabaseHas('orders', $order + ['user_id' => 2]);
        $this->assertDatabaseCount('orders', 2);
    }

    public function test_repeated_collisions_stop_after_five_attempts(): void
    {
        DB::table('orders')->insert(['order_code' => 'TAKEN']);
        $service = $this->createPartialMock(OrderCodeService::class, ['generate']);
        $service->expects($this->exactly(5))->method('generate')->willReturn('TAKEN');

        $this->expectException(UniqueConstraintViolationException::class);
        $service->insertOrder([]);
    }

    public function test_unrelated_unique_constraint_is_not_retried(): void
    {
        DB::table('orders')->insert(['id' => 1, 'order_code' => 'TAKEN']);
        $service = $this->createPartialMock(OrderCodeService::class, ['generate']);
        $service->expects($this->once())->method('generate')->willReturn('NEW');

        $this->expectException(UniqueConstraintViolationException::class);
        $service->insertOrder(['id' => 1]);
    }
}
