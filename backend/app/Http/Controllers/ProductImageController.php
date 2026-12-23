<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReorderProductImagesRequest;
use App\Http\Requests\UpdateProductImageRequest;
use App\Http\Requests\UploadProductImagesRequest;
use App\Http\Resources\ProductImageResource;
use App\Models\Product;
use App\Services\ProductImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductImageController extends Controller
{
    public function store(UploadProductImagesRequest $request, Product $product, ProductImageService $service): JsonResponse
    {
        return ProductImageResource::collection($service->upload($product, $request->file('images')))->response()->setStatusCode(201);
    }

    public function index(Product $product): AnonymousResourceCollection
    {
        return ProductImageResource::collection($product->images);
    }

    public function update(UpdateProductImageRequest $request, Product $product, int $image, ProductImageService $service): ProductImageResource
    {
        return new ProductImageResource($service->setPrimary($product, $image));
    }

    public function reorder(ReorderProductImagesRequest $request, Product $product, ProductImageService $service): AnonymousResourceCollection
    {
        $service->reorder($product, $request->validated('image_ids'));

        return ProductImageResource::collection($product->images()->get());
    }

    public function destroy(Product $product, int $image, ProductImageService $service): JsonResponse
    {
        $service->delete($product, $image);

        return response()->json(['message' => 'Image removed.']);
    }
}
