<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadProductImagesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('admin') ?? false;
    }

    public function rules(): array
    {
        return ['images' => ['required', 'array', 'min:1', 'max:8'], 'images.*' => ['bail', 'required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120', function (string $attribute, mixed $file, \Closure $fail): void {
            $info = @getimagesize($file->getRealPath());
            if ($info === false || ! in_array($info['mime'] ?? '', ['image/jpeg', 'image/png', 'image/webp'], true)) {
                $fail('The file must contain a valid JPEG, PNG or WebP image.');
            }
        }]];
    }
}
