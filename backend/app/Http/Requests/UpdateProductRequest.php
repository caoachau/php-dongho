<?php

namespace App\Http\Requests;

class UpdateProductRequest extends StoreProductRequest
{
    public function rules(): array
    {
        $rules = parent::rules();
        foreach (['category_id', 'brand_id', 'name', 'slug', 'sku', 'gender', 'movement', 'price'] as $field) {
            array_unshift($rules[$field], 'sometimes');
        }

        return $rules;
    }
}
