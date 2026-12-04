<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'shipping', 'completed', 'cancelled'];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('user_id')->nullable();
            $table->string('order_code', 50);
            $table->string('receiver_name', 100);
            $table->string('receiver_phone', 20);
            $table->string('receiver_email');
            $table->string('shipping_address', 500);
            $table->decimal('subtotal', 15, 2);
            $table->decimal('shipping_fee', 15, 2)->default('0.00');
            $table->decimal('total_amount', 15, 2);
            $table->enum('payment_method', ['cod'])->default('cod');
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid');
            $table->enum('order_status', self::ORDER_STATUSES)->default('pending');
            $table->string('cancellation_reason', 1000)->nullable();
            $table->text('note')->nullable();
            $table->dateTime('completed_at')->nullable();
            $table->dateTime('stock_restored_at')->nullable();
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->unique('order_code', 'uq_orders_order_code');
            $table->index(['user_id', 'created_at'], 'ix_orders_user_created');
            $table->index(['order_status', 'completed_at'], 'ix_orders_status_completed');
            $table->foreign('user_id', 'fk_orders_user')->references('id')->on('users')->restrictOnUpdate()->restrictOnDelete();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('order_id');
            $table->foreignId('product_id');
            $table->string('product_name', 200);
            $table->string('product_sku', 100);
            $table->unsignedSmallInteger('quantity');
            $table->decimal('unit_price', 15, 2);
            $table->decimal('subtotal', 15, 2);
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->unique(['order_id', 'product_id'], 'uq_order_items_order_product');
            $table->index('product_id', 'ix_order_items_product');
            $table->foreign('order_id', 'fk_order_items_order')->references('id')->on('orders')->restrictOnUpdate()->restrictOnDelete();
            $table->foreign('product_id', 'fk_order_items_product')->references('id')->on('products')->restrictOnUpdate()->restrictOnDelete();
        });

        Schema::create('order_status_histories', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('order_id');
            $table->foreignId('actor_user_id')->nullable();
            $table->enum('from_status', self::ORDER_STATUSES)->nullable();
            $table->enum('to_status', self::ORDER_STATUSES);
            $table->enum('actor_type', ['guest', 'member', 'admin', 'system']);
            $table->string('reason', 1000)->nullable();
            $table->dateTime('changed_at');

            $table->index(['order_id', 'changed_at', 'id'], 'ix_order_histories_timeline');
            $table->index('actor_user_id', 'ix_order_histories_actor');
            $table->foreign('order_id', 'fk_order_histories_order')->references('id')->on('orders')->restrictOnUpdate()->restrictOnDelete();
            $table->foreign('actor_user_id', 'fk_order_histories_actor')->references('id')->on('users')->restrictOnUpdate()->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_status_histories');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
