<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReorderProductImagesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('admin') ?? false;
    }

    public function rules(): array
    {
        return ['image_ids' => ['required', 'array', 'min:1', 'max:12'], 'image_ids.*' => ['required', 'integer', 'distinct']];
    }
}
