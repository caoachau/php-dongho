<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\User;
use Database\Seeders\AdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;
use Tests\TestCase;

class WatchStoreSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        $connection = DB::connection();

        $this->assertSame('sqlite', $connection->getDriverName());
        $this->assertSame(':memory:', $connection->getDatabaseName());
    }

    public function test_seed_creates_catalog_defaults_without_an_implicit_admin(): void
    {
        config([
            'watch_store.seed_admin.email' => null,
            'watch_store.seed_admin.password' => null,
        ]);

        $this->artisan('db:seed', ['--no-interaction' => true])->assertSuccessful();

        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('categories', 4);
        $this->assertDatabaseCount('brands', 5);
        $this->assertDatabaseHas('categories', ['slug' => 'dong-ho-the-thao', 'status' => 'active']);
        $this->assertDatabaseHas('brands', ['slug' => 'seiko', 'status' => 'active']);
    }

    public function test_reseeding_preserves_the_admin_credentials_and_catalog_edits(): void
    {
        $password = Str::random(32);

        config([
            'watch_store.seed_admin.email' => '  ADMIN@EXAMPLE.TEST  ',
            'watch_store.seed_admin.password' => $password,
            'watch_store.seed_admin.name' => 'Initial Admin',
        ]);

        $this->artisan('db:seed', ['--no-interaction' => true])->assertSuccessful();

        $admin = User::query()->where('email', 'admin@example.test')->sole();
        $this->assertSame('admin', $admin->role);
        $this->assertSame('active', $admin->status);
        $this->assertTrue(Hash::check($password, $admin->password));
        $originalHash = $admin->password;

        $admin->forceFill(['name' => 'Edited Admin', 'status' => 'blocked'])->save();
        Category::query()->where('slug', 'dong-ho-co-dien')->update(['name' => 'Đồng hồ vintage']);
        Brand::query()->where('slug', 'casio')->update(['status' => 'inactive']);
        config(['watch_store.seed_admin.password' => Str::random(32)]);

        $this->artisan('db:seed', ['--no-interaction' => true])->assertSuccessful();

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('categories', 4);
        $this->assertDatabaseCount('brands', 5);
        $this->assertDatabaseHas('users', ['id' => $admin->id, 'name' => 'Edited Admin', 'role' => 'admin', 'status' => 'blocked']);
        $this->assertSame($originalHash, $admin->fresh()->password);
        $this->assertDatabaseHas('categories', ['slug' => 'dong-ho-co-dien', 'name' => 'Đồng hồ vintage']);
        $this->assertDatabaseHas('brands', ['slug' => 'casio', 'status' => 'inactive']);
    }

    public function test_seed_fails_instead_of_promoting_an_existing_member(): void
    {
        $member = User::factory()->create(['email' => 'member@example.test', 'role' => 'member']);

        config([
            'watch_store.seed_admin.email' => $member->email,
            'watch_store.seed_admin.password' => Str::random(32),
            'watch_store.seed_admin.name' => 'Initial Admin',
        ]);

        $this->assertThrows(
            fn () => $this->seed(AdminSeeder::class),
            RuntimeException::class,
            'SEED_ADMIN_EMAIL already belongs to a non-admin account.',
        );

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseHas('users', ['id' => $member->id, 'role' => 'member']);
        $this->assertSame($member->password, $member->fresh()->password);
    }

    public function test_seed_rejects_a_partially_configured_admin(): void
    {
        config([
            'watch_store.seed_admin.email' => 'admin@example.test',
            'watch_store.seed_admin.password' => null,
        ]);

        $this->assertThrows(fn () => $this->seed(AdminSeeder::class), RuntimeException::class);

        $this->assertDatabaseCount('users', 0);
    }
}
