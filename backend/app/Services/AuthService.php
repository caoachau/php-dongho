<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Schema;

class AuthService
{
    public function register(array $data): User
    {
        $user = new User(collect($data)->only(['name', 'email', 'password'])->all());
        if (Schema::hasColumn('users', 'role')) {
            $user->role = 'member';
        }
        $user->save();

        return $user;
    }
}
