<?php

namespace App\Http\Requests;

class RegisterRequest extends UserDataRequest
{
    public function rules(): array
    {
        $rules = parent::rules();
        $rules['password'][] = 'confirmed';

        return $rules;
    }
}
