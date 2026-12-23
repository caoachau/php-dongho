<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class AdminProductIndexRequest extends ProductIndexRequest
{
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'status' => ['sometimes', Rule::in(['active', 'inactive', 'discontinued'])],
        ]);
    }
}
