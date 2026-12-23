<?php

use App\Models\ProductImage;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('images:retry-delete {path}', function () {
    $path = $this->argument('path');
    if (! preg_match('#\Aproducts/[0-9]+/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)\z#i', $path)) {
        $this->error('Invalid managed image path.');

        return 1;
    }
    if (ProductImage::query()->where('image_path', $path)->exists()) {
        $this->error('Image is still referenced; no file was deleted.');

        return 1;
    }
    $disk = Storage::disk('public');
    if ($disk->exists($path) && ! $disk->delete($path)) {
        $this->error('Deletion failed; retry after correcting storage permissions.');

        return 1;
    }
    $this->info('Image file is absent.');

    return 0;
})->purpose('Retry deletion of one unreferenced managed image file');
