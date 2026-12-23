<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MergeCartRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge(['request_key' => $this->header('Idempotency-Key')]);
    }

    public function rules(): array
    {
        return [
            'request_key' => ['required', 'string', 'regex:/\A[A-Za-z0-9_-]{1,100}\z/'],
            'items' => ['present', 'array', 'list', 'max:200'],
            'items.*' => ['required', 'array:product_id,quantity'],
            'items.*.product_id' => ['required', 'integer', 'min:1'],
            'items.*.quantity' => ['required', 'integer', 'between:1,9007199254740991'],
        ];
    }
}
