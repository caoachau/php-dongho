<?php

use App\Http\Middleware\RequireSpaSession;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();
        $middleware->prependToPriorityList(AuthenticatesRequests::class, RequireSpaSession::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $request, Throwable $e): bool => $request->is('api/*') || $request->expectsJson());
        $exceptions->respond(function (Response $response): Response {
            if (! request()->is('api/*') || $response->getStatusCode() < 400) {
                return $response;
            }

            $status = $response->getStatusCode();
            $content = json_decode($response->getContent(), true);
            $message = match (true) {
                $status >= 500 => 'Internal server error.',
                $status === 404 => 'Resource not found.',
                $status === 419 => 'Session expired or CSRF token invalid.',
                $status === 422 => 'The given data was invalid.',
                default => Response::$statusTexts[$status] ?? 'Request failed.',
            };
            $body = ['message' => $message];
            if ($status === 422 && isset($content['errors'])) {
                $body['errors'] = $content['errors'];
            }

            return response()->json($body, $status, $response->headers->all());
        });
    })->create();
