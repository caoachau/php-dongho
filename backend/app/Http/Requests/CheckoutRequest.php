<?php

namespace App\Http\Requests;

use App\Services\CheckoutPricingService;

class CheckoutRequest extends CheckoutQuoteRequest
{
    protected function prepareForValidation(): void
    {
        $phone = $this->input('receiver_phone');
        if (is_string($phone) && mb_strlen($phone) <= 20) {
            $phone = preg_replace('/[\s().-]/u', '', $phone);
            $this->merge(['receiver_phone' => preg_replace('/^\+84/', '0', $phone)]);
        }
    }

    public function rules(): array
    {
        return parent::rules() + [
            'receiver_name' => ['required', 'string', 'max:100'],
            'receiver_phone' => ['required', 'string', 'max:20', 'regex:/\A0[1-9][0-9]{8,9}\z/'],
            'receiver_email' => ['required', 'string', 'max:255', 'email', 'regex:/@[^@\s]+\.[^@\s]+\z/'],
            'shipping_address' => ['required', 'string', 'max:500'],
            'note' => ['nullable', 'string', 'max:16000'],
        ];
    }

    protected function passedValidation(): void
    {
        app(CheckoutPricingService::class)->validatedProducts($this->validated('items'));
    }

    public function messages(): array
    {
        return parent::messages() + [
            'receiver_name.required' => 'Vui lòng nhập họ và tên người nhận.',
            'receiver_phone.required' => 'Vui lòng nhập số điện thoại.',
            'receiver_phone.regex' => 'Vui lòng nhập số điện thoại Việt Nam hợp lệ.',
            'receiver_email.required' => 'Vui lòng nhập email.',
            'receiver_email.email' => 'Vui lòng nhập email hợp lệ.',
            'receiver_email.regex' => 'Vui lòng nhập email hợp lệ.',
            'shipping_address.required' => 'Vui lòng nhập địa chỉ nhận hàng.',
        ];
    }
}
