<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            'dong-ho-thoi-trang' => 'Đồng hồ thời trang',
            'dong-ho-the-thao' => 'Đồng hồ thể thao',
            'dong-ho-co-dien' => 'Đồng hồ cổ điển',
            'dong-ho-da-ngoai' => 'Đồng hồ dã ngoại',
        ];

        foreach ($categories as $slug => $name) {
            Category::query()->firstOrCreate(['slug' => $slug], ['name' => $name]);
        }
    }
}
