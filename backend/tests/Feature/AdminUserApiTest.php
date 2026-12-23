<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminUserApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Schema::table('users', function (Blueprint $table): void {
            $table->string('role')->default('member');
            $table->string('status')->default('active');
        });
    }

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->role = 'admin';
        $user->save();

        return $user;
    }

    public function test_only_admin_can_search_and_paginate_users_without_sensitive_data(): void
    {
        $headers = ['Origin' => 'http://localhost:5173'];
        $admin = $this->admin();
        $member = User::factory()->create(['name' => 'Kiều Nhi', 'email' => 'nhi@example.com']);
        User::factory()->create(['name' => 'Khác', 'email' => 'second@example.com']);
        $this->getJson('/api/admin/users', $headers)->assertUnauthorized();
        $this->actingAs($member)->getJson('/api/admin/users', $headers)->assertForbidden();
        $this->actingAs($admin)->getJson('/api/admin/users?per_page=1&page=2', $headers)->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.total', 3)->assertJsonPath('meta.current_page', 2)->assertJsonMissingPath('data.0.password')->assertJsonMissingPath('data.0.remember_token')->assertJsonMissingPath('data.0.tokens')->assertJsonMissingPath('data.0.access_token');
        $this->getJson('/api/admin/users?search=Ki%E1%BB%81u', $headers)->assertOk()->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.id', $member->id);
        $this->getJson('/api/admin/users?search=nhi%40example', $headers)->assertOk()->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.id', $member->id);
        $this->getJson('/api/admin/users?search=%25', $headers)->assertOk()->assertJsonPath('meta.total', 0);
        $this->getJson('/api/admin/users?per_page=101', $headers)->assertUnprocessable();
    }

    public function test_admin_can_block_and_unblock_and_denied_users_cannot_change_status(): void
    {
        $headers = ['Origin' => 'http://localhost:5173'];
        $admin = $this->admin();
        $target = User::factory()->create();
        $member = User::factory()->create();
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
        });
        DB::table('orders')->insert(['id' => 1, 'user_id' => $target->id]);
        $this->patchJson("/api/admin/users/$target->id/status", ['status' => 'blocked'], $headers)->assertUnauthorized();
        $this->actingAs($member)->patchJson("/api/admin/users/$target->id/status", ['status' => 'blocked'], $headers)->assertForbidden();
        $this->actingAs($admin)->patchJson("/api/admin/users/$target->id/status", ['status' => 'bad'], $headers)->assertUnprocessable()->assertJsonValidationErrors('status');
        $this->assertDatabaseHas('users', ['id' => $target->id, 'status' => 'active']);
        $this->patchJson('/api/admin/users/999999/status', ['status' => 'blocked'], $headers)->assertNotFound();
        $this->patchJson("/api/admin/users/$target->id/status", ['status' => 'blocked'], $headers)->assertOk()->assertJsonPath('data.status', 'blocked')->assertJsonMissingPath('data.password');
        $this->assertDatabaseHas('users', ['id' => $target->id, 'status' => 'blocked', 'email' => $target->email]);
        $this->patchJson("/api/admin/users/$target->id/status", ['status' => 'active'], $headers)->assertOk()->assertJsonPath('data.status', 'active');
        $this->assertDatabaseHas('users', ['id' => $target->id, 'status' => 'active', 'email' => $target->email]);
        $this->assertDatabaseHas('orders', ['id' => 1, 'user_id' => $target->id]);
    }

    public function test_blocked_user_cannot_start_a_new_session_and_can_login_after_unblocking(): void
    {
        $headers = ['Origin' => 'http://localhost:5173'];
        $admin = $this->admin();
        $target = User::factory()->create(['email' => 'blocked@example.com', 'password' => 'password123']);
        $this->actingAs($admin)->patchJson("/api/admin/users/$target->id/status", ['status' => 'blocked'], $headers)->assertOk();
        Auth::forgetGuards();
        $blocked = $this->postJson('/api/login', ['email' => $target->email, 'password' => 'password123'], $headers)->assertUnprocessable()->assertJsonMissingPath('token')->assertJsonMissingPath('access_token');
        $blockedCookie = $blocked->getCookie(config('session.cookie'));
        $this->assertNotNull($blockedCookie);
        $this->withUnencryptedCookie($blockedCookie->getName(), $blockedCookie->getValue());
        Auth::forgetGuards();
        $this->getJson('/api/me', $headers)->assertUnauthorized();
        $this->unencryptedCookies = [];
        Auth::forgetGuards();
        $login = $this->postJson('/api/login', ['email' => $admin->email, 'password' => 'password'], $headers)->assertOk();
        $cookie = $login->getCookie(config('session.cookie'));
        $this->assertNotNull($cookie);
        Auth::forgetGuards();
        $this->withUnencryptedCookie($cookie->getName(), $cookie->getValue())->patchJson("/api/admin/users/$target->id/status", ['status' => 'active'], $headers)->assertOk();
        $this->postJson('/api/logout', [], $headers)->assertOk();
        $this->unencryptedCookies = [];
        Auth::forgetGuards();
        $this->postJson('/api/login', ['email' => $target->email, 'password' => 'password123'], $headers)->assertOk()->assertJsonPath('data.id', $target->id);
    }
}
