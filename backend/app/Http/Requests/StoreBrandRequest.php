<?php

namespace App\Http\Requests;

use App\Models\Brand;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBrandRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('admin') ?? false;
    }

    public function rules(): array
    {
        $brand = $this->route('brand');
        $id = $brand instanceof Brand ? $brand->getKey() : $brand;

        return [
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['required', 'string', 'max:150', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('brands', 'slug')->ignore($id)],
            'description' => ['nullable', 'string'],
            'logo_path' => ['nullable', 'string', 'max:255', 'regex:#\A[a-zA-Z0-9][a-zA-Z0-9/_.-]*\z#', 'not_regex:/\.\./'],
            'status' => ['sometimes', 'required', Rule::in(['active', 'inactive'])],
        ];
    }
}
