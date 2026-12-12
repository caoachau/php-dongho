<?php

namespace App\Http\Controllers;

use App\Http\Requests\UploadProductImagesRequest;
use App\Http\Resources\ProductImageResource;
use App\Models\Product;
use App\Services\ProductImageService;
use Illuminate\Http\JsonResponse;

class ProductImageController extends Controller
{
    public function store(UploadProductImagesRequest $request, Product $product, ProductImageService $service): JsonResponse
    {
        return ProductImageResource::collection($service->upload($product, $request->file('images')))->response()->setStatusCode(201);
    }
}
