<?php

namespace App\Services;

use App\Models\Category;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class CategoryService
{
    public function active(): Collection
    {
        return Category::query()->where('status', 'active')->orderBy('name')->orderBy('id')->get();
    }

    public function all(): Collection
    {
        return Category::query()->orderBy('name')->orderBy('id')->get();
    }

    public function create(array $data): Category
    {
        return $this->save(new Category, $data);
    }

    public function update(Category $category, array $data): Category
    {
        return $this->save($category, $data);
    }

    private function save(Category $category, array $data): Category
    {
        try {
            $category->fill($data)->save();
        } catch (UniqueConstraintViolationException $e) {
            throw ValidationException::withMessages(['slug' => ['The slug has already been taken.']]);
        }

        return $category->refresh();
    }
}
