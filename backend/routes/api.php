<?php

use App\Http\Controllers\AdminProductController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BrandController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CheckoutQuoteController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\MemberCartController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductImageController;
use App\Http\Controllers\ProfileController;
use App\Http\Middleware\RequireSpaSession;
use App\Http\Requests\CheckoutRequest;
use Illuminate\Support\Facades\Route;

Route::get('/health', [HealthController::class, 'index']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/brands', [BrandController::class, 'index']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);
Route::post('/checkout/quote', CheckoutQuoteController::class)->middleware('cache.headers:private;no_store');
Route::post('/checkout/validate', fn (CheckoutRequest $request) => response()->noContent());
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::middleware([
    RequireSpaSession::class,
    'auth:sanctum',
])->group(function (): void {
    Route::get('/cart', MemberCartController::class)->middleware('cache.headers:private;no_store');
    Route::post('/cart/merge', [MemberCartController::class, 'merge'])->middleware('cache.headers:private;no_store');
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [ProfileController::class, 'show']);
    Route::patch('/me', [ProfileController::class, 'update']);
    Route::middleware('can:admin')->prefix('admin')->group(function (): void {
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::patch('/users/{user}/status', [AdminUserController::class, 'updateStatus']);
        Route::get('/categories', [CategoryController::class, 'adminIndex']);
        Route::get('/categories/{category}', [CategoryController::class, 'show']);
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::patch('/categories/{category}', [CategoryController::class, 'update']);
        Route::get('/brands', [BrandController::class, 'adminIndex']);
        Route::get('/brands/{brand}', [BrandController::class, 'show']);
        Route::post('/brands', [BrandController::class, 'store']);
        Route::patch('/brands/{brand}', [BrandController::class, 'update']);
        Route::get('/products', [AdminProductController::class, 'index']);
        Route::get('/products/{product}', [AdminProductController::class, 'show']);
        Route::post('/products', [AdminProductController::class, 'store']);
        Route::patch('/products/{product}', [AdminProductController::class, 'update']);
        Route::get('/products/{product}/images', [ProductImageController::class, 'index']);
        Route::post('/products/{product}/images', [ProductImageController::class, 'store']);
        Route::patch('/products/{product}/images/reorder', [ProductImageController::class, 'reorder']);
        Route::patch('/products/{product}/images/{image}', [ProductImageController::class, 'update'])->whereNumber('image');
        Route::delete('/products/{product}/images/{image}', [ProductImageController::class, 'destroy'])->whereNumber('image');
    });
});
