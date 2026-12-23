<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class ProductIndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'page' => ['sometimes', 'integer', 'min:1', 'max:1000000'], 'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'q' => ['sometimes', 'nullable', 'string', 'max:200'], 'search' => ['sometimes', 'nullable', 'string', 'max:200'],
            'category_id' => ['sometimes', 'integer', 'min:1'], 'brand_id' => ['sometimes', 'integer', 'min:1'],
            'category' => ['sometimes', 'string', 'max:150'], 'brand' => ['sometimes', 'string', 'max:150'],
            'gender' => ['sometimes', Rule::in(['male', 'female', 'unisex'])],
            'min_price' => ['sometimes', 'numeric', 'min:0'], 'max_price' => ['sometimes', 'numeric', 'min:0'],
            'sort' => ['sometimes', Rule::in(['price', 'created_at', 'name', 'price_asc', 'price_desc', 'newest', 'oldest'])],
            'direction' => ['sometimes', Rule::in(['asc', 'desc'])],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if (is_numeric($this->input('min_price')) && is_numeric($this->input('max_price')) && (float) $this->input('min_price') > (float) $this->input('max_price')) {
                $validator->errors()->add('max_price', 'The maximum price must be at least the minimum price.');
            }
        }];
    }
}
