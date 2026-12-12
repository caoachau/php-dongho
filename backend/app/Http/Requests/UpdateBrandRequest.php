<?php

namespace App\Http\Requests;

class UpdateBrandRequest extends StoreBrandRequest
{
    public function rules(): array
    {
        $rules = parent::rules();
        foreach (['name', 'slug'] as $field) {
            array_unshift($rules[$field], 'sometimes');
        }

        return $rules;
    }
}
