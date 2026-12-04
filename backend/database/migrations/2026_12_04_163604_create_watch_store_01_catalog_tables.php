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
        Schema::create('categories', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 150);
            $table->text('description')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->unique('slug', 'uq_categories_slug');
        });

        Schema::create('brands', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 150);
            $table->text('description')->nullable();
            $table->string('logo_path')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->unique('slug', 'uq_brands_slug');
        });

        Schema::create('products', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('category_id');
            $table->foreignId('brand_id');
            $table->string('name', 200);
            $table->string('slug', 220);
            $table->string('sku', 100);
            $table->string('origin', 100)->nullable();
            $table->enum('gender', ['male', 'female', 'unisex']);
            $table->enum('movement', ['mechanical', 'automatic', 'quartz', 'digital']);
            $table->string('case_material', 100)->nullable();
            $table->string('glass_material', 100)->nullable();
            $table->string('strap_material', 100)->nullable();
            $table->decimal('case_size', 5, 2)->nullable();
            $table->unsignedSmallInteger('water_resistance')->default(0);
            $table->text('description')->nullable();
            $table->decimal('price', 15, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->enum('status', ['active', 'inactive', 'discontinued'])->default('active');
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->unique('slug', 'uq_products_slug');
            $table->unique('sku', 'uq_products_sku');
            $table->index('category_id', 'ix_products_category');
            $table->index('brand_id', 'ix_products_brand');
            $table->foreign('category_id', 'fk_products_category')->references('id')->on('categories')->restrictOnUpdate()->restrictOnDelete();
            $table->foreign('brand_id', 'fk_products_brand')->references('id')->on('brands')->restrictOnUpdate()->restrictOnDelete();
        });

        Schema::create('product_images', function (Blueprint $table) {
            $table->engine('InnoDB');
            $table->id();
            $table->foreignId('product_id');
            $table->string('image_path');
            $table->unsignedTinyInteger('is_primary')->default(0);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->dateTime('created_at');
            $table->dateTime('updated_at');

            $table->index(['product_id', 'sort_order'], 'ix_product_images_sort');
            $table->foreign('product_id', 'fk_product_images_product')->references('id')->on('products')->restrictOnUpdate()->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_images');
        Schema::dropIfExists('products');
        Schema::dropIfExists('brands');
        Schema::dropIfExists('categories');
    }
};
