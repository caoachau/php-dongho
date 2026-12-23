<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBrandRequest;
use App\Http\Requests\UpdateBrandRequest;
use App\Http\Resources\BrandResource;
use App\Models\Brand;
use App\Services\BrandService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BrandController extends Controller
{
    public function index(BrandService $service): AnonymousResourceCollection
    {
        return BrandResource::collection($service->active());
    }

    public function adminIndex(BrandService $service): AnonymousResourceCollection
    {
        return BrandResource::collection($service->all());
    }

    public function show(Brand $brand): BrandResource
    {
        return new BrandResource($brand);
    }

    public function store(StoreBrandRequest $request, BrandService $service): JsonResponse
    {
        return (new BrandResource($service->save(new Brand, $request->validated())))->response()->setStatusCode(201);
    }

    public function update(UpdateBrandRequest $request, Brand $brand, BrandService $service): BrandResource
    {
        return new BrandResource($service->save($brand, $request->validated()));
    }
}
