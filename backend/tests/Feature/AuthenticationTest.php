<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Schema::table('users', fn (Blueprint $table) => $table->string('role')->default('member'));
    }

    private function registration(): array
    {
        return ['name' => 'An', 'email' => 'an@example.com', 'password' => 'password123', 'password_confirmation' => 'password123'];
    }

    public function test_register_safely_assigns_member_and_hashes_password(): void
    {
        $response = $this->postJson('/api/register', $this->registration() + ['role' => 'admin']);
        $response->assertCreated()->assertJsonMissingPath('data.password')->assertJsonMissingPath('data.remember_token');
        $user = User::where('email', 'an@example.com')->firstOrFail();
        $this->assertSame('member', $user->role);
        $this->assertTrue(Hash::check('password123', $user->password));
    }

    public function test_registration_rejects_invalid_or_duplicate_input(): void
    {
        $this->postJson('/api/register', [])->assertUnprocessable()->assertJsonValidationErrors(['name', 'email', 'password']);
        $this->postJson('/api/register', array_replace($this->registration(), ['email' => 'bad', 'password' => 'short']))->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);
        $this->postJson('/api/register', $this->registration())->assertCreated();
        $this->postJson('/api/register', $this->registration())->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_login_rejects_bad_credentials_without_enumerating_accounts(): void
    {
        User::factory()->create(['email' => 'an@example.com', 'password' => 'password123']);
        $headers = ['Origin' => 'http://localhost:5173'];
        $wrong = $this->postJson('/api/login', ['email' => 'an@example.com', 'password' => 'wrong'], $headers)->assertUnprocessable()->json();
        $unknown = $this->postJson('/api/login', ['email' => 'none@example.com', 'password' => 'wrong'], $headers)->assertUnprocessable()->json();
        $this->assertSame($wrong, $unknown);
    }

    public function test_login_session_is_invalid_after_logout(): void
    {
        $user = User::factory()->create(['email' => 'session@example.com', 'password' => 'password123']);
        $origin = ['Origin' => 'http://localhost:5173'];
        $login = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password123'], $origin)
            ->assertOk()->assertJsonPath('data.id', $user->id)->assertJsonMissingPath('data.password');
        $cookie = $login->getCookie(config('session.cookie'));
        $this->assertNotNull($cookie);
        $this->withUnencryptedCookie($cookie->getName(), $cookie->getValue());
        Auth::forgetGuards();
        $this->getJson('/api/me', $origin)->assertOk()->assertJsonPath('data.id', $user->id);
        $this->postJson('/api/logout', [], $origin)->assertOk();
        Auth::forgetGuards();
        $this->withUnencryptedCookie($cookie->getName(), $cookie->getValue())->getJson('/api/me', $origin)->assertUnauthorized();
    }

    public function test_profile_is_bound_to_current_user(): void
    {
        $this->withHeader('Origin', 'http://localhost:5173');
        $a = User::factory()->create();
        $b = User::factory()->create();
        $this->getJson('/api/me')->assertUnauthorized();
        $this->actingAs($a)->getJson('/api/me')->assertOk()->assertJsonPath('data.id', $a->id)->assertJsonMissingPath('data.password');
        $this->actingAs($a)->patchJson('/api/me', ['name' => 'Updated', 'id' => $b->id, 'user_id' => $b->id, 'role' => 'admin', 'password' => 'bad'])->assertOk()->assertJsonPath('data.id', $a->id);
        $this->assertSame('Updated', $a->fresh()->name);
        $this->assertSame('member', $a->fresh()->role);
        $this->assertNotSame('Updated', $b->fresh()->name);
        $this->actingAs($a)->patchJson('/api/me', ['email' => $b->email])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->actingAs($a)->patchJson('/api/me', ['email' => $a->email])->assertOk();
    }

    public function test_bearer_authentication_is_not_used_for_spa_routes(): void
    {
        $this->withHeader('Authorization', 'Bearer 1|untrusted')->getJson('/api/me')->assertUnauthorized();
    }

    public function test_login_is_throttled_by_ip_and_preserves_retry_header(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['email' => "different$i@example.com", 'password' => 'wrong'], ['Origin' => 'http://localhost:5173'])->assertUnprocessable();
        }
        $this->postJson('/api/login', ['email' => 'other@example.com', 'password' => 'wrong'], ['Origin' => 'http://localhost:5173'])->assertStatus(429)->assertHeader('Retry-After')->assertJsonStructure(['message']);
    }

    public function test_login_limit_applies_to_account_across_ips(): void
    {
        for ($i = 1; $i <= 5; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => "192.0.2.$i"])->postJson('/api/login', ['email' => 'same@example.com', 'password' => 'wrong'], ['Origin' => 'http://localhost:5173'])->assertUnprocessable();
        }
        $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.6'])->postJson('/api/login', ['email' => 'same@example.com', 'password' => 'wrong'], ['Origin' => 'http://localhost:5173'])->assertStatus(429);
    }
}
