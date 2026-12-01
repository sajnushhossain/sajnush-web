<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('photographs', function (Blueprint $table) {
            // JSON map of responsive display variant URLs: thumbnail, medium, large
            $table->json('variants')->nullable()->after('src');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('photographs', function (Blueprint $table) {
            $table->dropColumn('variants');
        });
    }
};
