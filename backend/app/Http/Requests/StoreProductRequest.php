<?php

namespace App\Http\Requests;

use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('admin') ?? false;
    }

    public function rules(): array
    {
        $product = $this->route('product');
        $id = $product instanceof Product ? $product->getKey() : $product;

        return [
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')->where('status', 'active')],
            'brand_id' => ['required', 'integer', Rule::exists('brands', 'id')->where('status', 'active')],
            'name' => ['required', 'string', 'max:200'],
            'slug' => ['required', 'string', 'max:220', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('products', 'slug')->ignore($id)],
            'sku' => ['required', 'string', 'max:100', Rule::unique('products', 'sku')->ignore($id)],
            'origin' => ['nullable', 'string', 'max:100'],
            'gender' => ['required', Rule::in(['male', 'female', 'unisex'])],
            'movement' => ['required', Rule::in(['mechanical', 'automatic', 'quartz', 'digital'])],
            'case_material' => ['nullable', 'string', 'max:100'],
            'glass_material' => ['nullable', 'string', 'max:100'],
            'strap_material' => ['nullable', 'string', 'max:100'],
            'case_size' => ['nullable', 'numeric', 'decimal:0,2', 'min:0', 'max:999.99'],
            'water_resistance' => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'decimal:0,2', 'gt:0', 'max:9999999999999.99'],
            'stock' => ['sometimes', 'integer', 'min:0', 'max:4294967295'],
            'status' => ['sometimes', 'required', Rule::in(['active', 'inactive', 'discontinued'])],
        ];
    }
}
