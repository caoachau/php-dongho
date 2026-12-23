<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductIndexRequest;
use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductResource;
use App\Services\ProductService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    public function index(ProductIndexRequest $request, ProductService $service): AnonymousResourceCollection
    {
        return ProductResource::collection($service->active($request->validated()));
    }

    public function show(string $slug, ProductService $service): ProductDetailResource
    {
        return new ProductDetailResource($service->findVisible($slug));
    }
}
