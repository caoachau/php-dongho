<?php

namespace Tests\Feature;

use App\Services\HealthService;
use Tests\TestCase;

class ApiHealthTest extends TestCase
{
    public function test_health_and_verbose_health(): void
    {
        $this->getJson('/api/health')->assertOk()->assertExactJson(['status' => 'ok']);
        $this->getJson('/api/health?verbose=1')->assertOk()->assertExactJson(['status' => 'ok', 'service' => 'Watch Store API']);
    }

    public function test_validation_and_missing_route_are_json_without_accept_header(): void
    {
        $this->get('/api/health?verbose=abc')->assertStatus(422)->assertJsonStructure(['message', 'errors' => ['verbose']]);
        $this->get('/api/unknown')->assertNotFound()->assertExactJson(['message' => 'Resource not found.']);
    }

    public function test_system_error_is_sanitized_even_in_debug_mode(): void
    {
        config(['app.debug' => true]);
        $this->mock(HealthService::class)->shouldReceive('check')->andThrow(new \RuntimeException('secret database password'));
        $this->get('/api/health')->assertStatus(500)->assertExactJson(['message' => 'Internal server error.']);
    }

    public function test_cors_preflight(): void
    {
        $this->call('OPTIONS', '/api/health', [], [], [], ['HTTP_ORIGIN' => 'http://localhost:5173', 'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET'])
            ->assertSuccessful()->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }
}
