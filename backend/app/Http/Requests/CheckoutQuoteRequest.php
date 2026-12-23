<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutQuoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'payment_method' => ['sometimes', 'required', 'string', 'in:cod'],
            'items' => ['required', 'array', 'list', 'min:1', 'max:200'],
            'items.*' => ['required', 'array:product_id,quantity'],
            'items.*.product_id' => ['required', 'numeric', 'integer', 'min:1', 'distinct'],
            'items.*.quantity' => ['required', 'numeric', 'integer', 'between:1,65535'],
        ];
    }

    public function messages(): array
    {
        return [
            'payment_method.in' => 'Chỉ hỗ trợ thanh toán khi nhận hàng (COD).',
            'items.required' => 'Vui lòng chọn ít nhất một sản phẩm.',
            'items.*.product_id.distinct' => 'Sản phẩm bị trùng trong đơn hàng.',
            'items.*.quantity.required' => 'Vui lòng nhập số lượng.',
            'items.*.quantity.integer' => 'Số lượng phải là số nguyên.',
            'items.*.quantity.between' => 'Số lượng phải từ 1 đến 65535.',
        ];
    }
}
