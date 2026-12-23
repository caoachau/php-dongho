<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\CategoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    public function index(CategoryService $service): AnonymousResourceCollection
    {
        return CategoryResource::collection($service->active());
    }

    public function adminIndex(CategoryService $service): AnonymousResourceCollection
    {
        return CategoryResource::collection($service->all());
    }

    public function show(Category $category): CategoryResource
    {
        return new CategoryResource($category);
    }

    public function store(StoreCategoryRequest $request, CategoryService $service): JsonResponse
    {
        return (new CategoryResource($service->create($request->validated())))->response()->setStatusCode(201);
    }

    public function update(UpdateCategoryRequest $request, Category $category, CategoryService $service): CategoryResource
    {
        return new CategoryResource($service->update($category, $request->validated()));
    }
}
