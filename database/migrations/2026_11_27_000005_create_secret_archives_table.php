<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('secret_archives', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('category', 80)->default('Experimental 3D');
            $table->string('status', 40)->default('private_draft'); // private_draft, experimental, archived
            $table->text('summary')->nullable();
            $table->longText('notes')->nullable();
            $table->json('tags')->nullable();
            $table->string('private_asset_path')->nullable(); // Stored exclusively on private local disk
            $table->string('external_url')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('secret_archives');
    }
};
