<?php

namespace App\Http\Controllers;

use App\Http\Requests\MergeCartRequest;
use App\Services\MemberCartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MemberCartController extends Controller
{
    public function __invoke(Request $request, MemberCartService $carts): JsonResponse
    {
        return response()->json(['data' => $carts->get($request->user()->id)]);
    }

    public function merge(MergeCartRequest $request, MemberCartService $carts): JsonResponse
    {
        $data = $carts->merge($request->user()->id, $request->validated('items'), $request->validated('request_key'));

        return response()->json(['data' => $data]);
    }
}
