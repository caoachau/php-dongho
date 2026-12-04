<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('carts', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('user_id');
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->unique('user_id', 'uq_carts_user');
            $table->foreign('user_id', 'fk_carts_user')->references('id')->on('users')->restrictOnUpdate()->restrictOnDelete();
        });

        Schema::create('cart_items', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('cart_id');
            $table->foreignId('product_id');
            $table->unsignedSmallInteger('quantity');
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->unique(['cart_id', 'product_id'], 'uq_cart_items_cart_product');
            $table->index('product_id', 'ix_cart_items_product');
            $table->foreign('cart_id', 'fk_cart_items_cart')->references('id')->on('carts')->restrictOnUpdate()->cascadeOnDelete();
            $table->foreign('product_id', 'fk_cart_items_product')->references('id')->on('products')->restrictOnUpdate()->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('carts');
    }
};
