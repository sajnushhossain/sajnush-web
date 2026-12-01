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
            $table->unsignedInteger('width')->nullable()->after('src');
            $table->unsignedInteger('height')->nullable()->after('width');
            $table->string('aspect_ratio')->nullable()->after('height'); // e.g. "3:2", "Landscape", "Portrait", "Square"
            $table->unsignedBigInteger('file_size')->nullable()->after('aspect_ratio'); // bytes
            $table->string('mime_type')->nullable()->after('file_size'); // e.g. "image/jpeg"
            $table->string('original_filename')->nullable()->after('mime_type');
            $table->string('alt_text')->nullable()->after('original_filename');
            $table->json('color_palette')->nullable()->after('alt_text'); // array of hex colors
            $table->json('exif_raw')->nullable()->after('color_palette'); // decoded raw EXIF data
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('photographs', function (Blueprint $table) {
            $table->dropColumn([
                'width',
                'height',
                'aspect_ratio',
                'file_size',
                'mime_type',
                'original_filename',
                'alt_text',
                'color_palette',
                'exif_raw',
            ]);
        });
    }
};
