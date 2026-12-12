<?php

namespace App\Http\Controllers;

use App\Http\Requests\HealthRequest;
use App\Http\Resources\HealthResource;
use App\Services\HealthService;

class HealthController extends Controller
{
    public function index(
        HealthRequest $request,
        HealthService $service
    ): HealthResource {
        return new HealthResource(
            $service->check($request->boolean('verbose'))
        );
    }
}
