<?php

namespace App\Services;

use App\Models\Brand;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class BrandService
{
    public function active(): Collection
    {
        return Brand::query()->where('status', 'active')->orderBy('name')->orderBy('id')->get();
    }

    public function all(): Collection
    {
        return Brand::query()->orderBy('name')->orderBy('id')->get();
    }

    public function save(Brand $brand, array $data): Brand
    {
        try {
            $brand->fill($data)->save();
        } catch (UniqueConstraintViolationException $exception) {
            throw ValidationException::withMessages(['slug' => ['The slug has already been taken.']]);
        }

        return $brand->refresh();
    }
}
