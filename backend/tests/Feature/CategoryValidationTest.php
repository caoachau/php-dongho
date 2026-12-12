<?php

namespace Tests\Feature;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;

class CategoryValidationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Schema::create('categories', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 150)->unique();
            $table->text('description')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
        });
        DB::table('categories')->insert([['id' => 1, 'name' => 'A', 'slug' => 'first', 'status' => 'active'], ['id' => 2, 'name' => 'B', 'slug' => 'second', 'status' => 'active']]);
    }

    public function test_store_rules_validate_name_slug_status_and_uniqueness(): void
    {
        $rules = (new StoreCategoryRequest)->rules();
        $this->assertTrue(Validator::make(['name' => 'A', 'slug' => 'valid-slug', 'status' => 'active'], $rules)->passes());
        $this->assertTrue(Validator::make(['name' => '', 'slug' => 'Invalid slug', 'status' => 'other'], $rules)->fails());
        $this->assertTrue(Validator::make(['name' => str_repeat('a', 101), 'slug' => 'first'], $rules)->fails());
    }

    public function test_update_allows_own_slug_but_rejects_another(): void
    {
        $request = new UpdateCategoryRequest;
        $route = new Route('PATCH', '/categories/{category}', []);
        $route->bind(Request::create('/categories/1', 'PATCH'));
        $request->setRouteResolver(fn () => $route);
        $rules = $request->rules();
        $this->assertTrue(Validator::make(['slug' => 'first'], $rules)->passes());
        $this->assertTrue(Validator::make(['slug' => 'second'], $rules)->fails());
    }
}
