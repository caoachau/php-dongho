<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->words(3, true);
        $sku = fake()->unique()->bothify('WS-??-#####');

        return [
            'category_id' => Category::factory(),
            'brand_id' => Brand::factory(),
            'name' => ucfirst($name),
            'slug' => Str::slug($name.'-'.$sku),
            'sku' => $sku,
            'gender' => fake()->randomElement(['male', 'female', 'unisex']),
            'movement' => fake()->randomElement(['mechanical', 'automatic', 'quartz', 'digital']),
            'price' => fake()->numberBetween(5_000, 100_000) * 100,
            'stock' => fake()->numberBetween(1, 30),
            'status' => 'active',
        ];
    }
}
