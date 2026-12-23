<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutQuoteRequest;
use App\Services\CheckoutPricingService;
use Illuminate\Http\JsonResponse;

class CheckoutQuoteController extends Controller
{
    public function __invoke(CheckoutQuoteRequest $request, CheckoutPricingService $pricing): JsonResponse
    {
        return response()->json(['data' => $pricing->quote($request->validated('items'))]);
    }
}
