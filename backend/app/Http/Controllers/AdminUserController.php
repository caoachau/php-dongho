<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdminUserIndexRequest;
use App\Http\Requests\UpdateUserStatusRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminUserController extends Controller
{
    public function index(AdminUserIndexRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();
        $query = User::query()->select(['id', 'name', 'email', 'role', 'status', 'created_at', 'updated_at']);
        $search = trim((string) ($filters['search'] ?? ''));
        if ($search !== '') {
            $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';
            $query->where(fn ($q) => $q->whereRaw("name LIKE ? ESCAPE '!'", [$pattern])->orWhereRaw("email LIKE ? ESCAPE '!'", [$pattern]));
        }

        return AdminUserResource::collection($query->orderBy('id')->paginate((int) ($filters['per_page'] ?? 15))->withQueryString());
    }

    public function updateStatus(UpdateUserStatusRequest $request, User $user): AdminUserResource
    {
        $user->status = $request->validated('status');
        $user->save();

        return new AdminUserResource($user);
    }
}
