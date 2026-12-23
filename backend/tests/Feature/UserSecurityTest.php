<?php

namespace Tests\Feature;

use App\Http\Requests\UserDataRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Laravel\Sanctum\HasApiTokens;
use Tests\TestCase;

class UserSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_is_hashed_once_and_hidden(): void
    {
        $user = User::factory()->create(['password' => 'password123', 'remember_token' => 'secret']);
        $this->assertNotSame('password123', $user->password);
        $this->assertTrue(Hash::check('password123', $user->password));
        $hash = $user->password;
        $user->password = $hash;
        $this->assertSame($hash, $user->password);
        $this->assertArrayNotHasKey('password', $user->toArray());
        $this->assertArrayNotHasKey('remember_token', json_decode($user->toJson(), true));
        $this->assertArrayNotHasKey('password', (new UserResource($user))->resolve());
        $this->assertArrayNotHasKey('remember_token', (new UserResource($user))->resolve());
        $this->assertContains(HasApiTokens::class, class_uses_recursive(User::class));
    }

    public function test_user_validation_rejects_invalid_data_and_duplicate_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);
        $rules = (new UserDataRequest)->rules();
        $this->assertTrue(Validator::make(['name' => '', 'email' => 'invalid', 'password' => 'short'], $rules)->fails());
        $this->assertTrue(Validator::make(['name' => 'Test', 'email' => 'taken@example.com', 'password' => 'password123'], $rules)->fails());
        $this->assertTrue(Validator::make(['name' => 'Test', 'email' => 'new@example.com', 'password' => 'password123'], $rules)->passes());
    }
}
