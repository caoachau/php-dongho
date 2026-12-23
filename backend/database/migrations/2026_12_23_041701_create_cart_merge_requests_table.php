<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cart_merge_requests', function (Blueprint $table): void {
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->char('key_hash', 64);
            $table->char('payload_hash', 64);
            $table->json('response');
            $table->primary(['user_id', 'key_hash']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cart_merge_requests');
    }
};
