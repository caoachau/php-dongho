<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $email = Str::lower(trim((string) config('watch_store.seed_admin.email')));
        $password = (string) config('watch_store.seed_admin.password');

        if ($email === '' && $password === '') {
            $this->command?->warn('Skipping admin seed. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the initial admin.');

            return;
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException('SEED_ADMIN_EMAIL must be a valid email address.');
        }

        if (mb_strlen($password) < 12 || strlen($password) > 72 || str_contains($password, "\0")) {
            throw new RuntimeException('SEED_ADMIN_PASSWORD must have at least 12 characters, at most 72 bytes, and no null bytes.');
        }

        $name = trim((string) config('watch_store.seed_admin.name'));
        if ($name === '' || mb_strlen($name) > 100) {
            throw new RuntimeException('SEED_ADMIN_NAME must contain between 1 and 100 characters.');
        }

        $admin = User::unguarded(fn (): User => User::query()->firstOrCreate(
            ['email' => $email],
            fn (): array => [
                'name' => $name,
                'password' => Hash::make($password),
                'role' => 'admin',
                'status' => 'active',
            ],
        ));

        if ($admin->role !== 'admin') {
            throw new RuntimeException('SEED_ADMIN_EMAIL already belongs to a non-admin account.');
        }
    }
}
