<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdminProductIndexRequest;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductDetailResource;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminProductController extends Controller
{
    public function index(AdminProductIndexRequest $request, ProductService $service): AnonymousResourceCollection
    {
        return ProductDetailResource::collection($service->adminList($request->validated()));
    }

    public function show(Product $product): ProductDetailResource
    {
        return new ProductDetailResource($product->load(['category', 'brand', 'images']));
    }

    public function store(StoreProductRequest $request, ProductService $service): JsonResponse
    {
        return (new ProductDetailResource($service->save(new Product, $request->validated())))->response()->setStatusCode(201);
    }

    public function update(UpdateProductRequest $request, Product $product, ProductService $service): ProductDetailResource
    {
        return new ProductDetailResource($service->save($product, $request->validated()));
    }
}
