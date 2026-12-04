<?php

return [
    'seed_demo_products' => env('SEED_DEMO_PRODUCTS', false),

    'seed_admin' => [
        'name' => env('SEED_ADMIN_NAME', 'Quản trị viên'),
        'email' => env('SEED_ADMIN_EMAIL'),
        'password' => env('SEED_ADMIN_PASSWORD'),
    ],
];
