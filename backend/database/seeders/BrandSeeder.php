<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BrandSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (['Casio', 'Seiko', 'Citizen', 'Orient', 'Tissot'] as $name) {
            Brand::query()->firstOrCreate(['slug' => Str::slug($name)], ['name' => $name]);
        }
    }
}
