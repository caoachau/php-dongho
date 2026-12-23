<?php

namespace App\Services;

class HealthService
{
    public function check(bool $verbose = false): array
    {
        $data = ['status' => 'ok'];

        if ($verbose) {
            $data['service'] = 'Watch Store API';
        }

        return $data;
    }
}
