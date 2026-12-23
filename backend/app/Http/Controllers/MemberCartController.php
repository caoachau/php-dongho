<?php

namespace App\Http\Controllers;

use App\Services\MemberCartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MemberCartController extends Controller
{
    public function __invoke(Request $request, MemberCartService $carts): JsonResponse
    {
        return response()->json(['data' => $carts->get($request->user()->id)]);
    }
}
