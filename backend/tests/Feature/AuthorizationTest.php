<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_gate_requires_authentication_and_admin_role(): void
    {
        Route::middleware(['api', 'auth:sanctum', 'can:admin'])->get('/api/test-admin', fn () => response()->json(['ok' => true]));
        $this->getJson('/api/test-admin')->assertUnauthorized();
        $member = User::factory()->create();
        $this->actingAs($member)->getJson('/api/test-admin')->assertForbidden();
        $admin = User::factory()->create();
        $admin->role = 'admin';
        $this->actingAs($admin)->getJson('/api/test-admin')->assertOk();
    }
}
