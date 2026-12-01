<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('photograph_metadata', function (Blueprint $table) {
            $table->id();
            $table->foreignId('photograph_id')
                ->unique()
                ->constrained('photographs')
                ->cascadeOnDelete();

            // Camera & optical gear
            $table->string('camera_make')->nullable();
            $table->string('camera_model')->nullable();
            $table->string('lens_model')->nullable();

            // Exposure & photographic craft settings
            $table->string('focal_length', 50)->nullable();
            $table->string('focal_length_35mm', 50)->nullable();
            $table->string('aperture', 50)->nullable();
            $table->string('shutter_speed', 50)->nullable();
            $table->string('iso', 50)->nullable();
            $table->string('exposure_bias', 50)->nullable();
            $table->string('metering_mode', 80)->nullable();
            $table->string('white_balance', 50)->nullable();
            $table->string('color_space', 50)->nullable();
            $table->string('flash', 80)->nullable();
            $table->timestamp('captured_at')->nullable();

            // Technical raster characteristics preserved independently of stripped public derivatives
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->string('aspect_ratio', 80)->nullable();
            $table->string('orientation', 30)->nullable();
            $table->string('mime_type', 80)->nullable();
            $table->unsignedBigInteger('file_size')->nullable();
            $table->json('color_palette')->nullable();

            // Sanitized technical EXIF summary (GPS & private identifying fields stripped)
            $table->json('technical_exif')->nullable();

            $table->timestamps();
        });

        // Backfill existing photographs into photograph_metadata so legacy rows are preserved too
        $existing = DB::table('photographs')->get();
        $now = now();

        foreach ($existing as $photo) {
            $orientation = null;
            if ($photo->width && $photo->height) {
                $orientation = $photo->width > $photo->height
                    ? 'Landscape'
                    : ($photo->height > $photo->width ? 'Portrait' : 'Square');
            }

            DB::table('photograph_metadata')->insert([
                'photograph_id' => $photo->id,
                'camera_model' => $photo->camera,
                'lens_model' => $photo->lens,
                'focal_length' => $photo->focal_length,
                'aperture' => $photo->aperture,
                'shutter_speed' => $photo->shutter_speed,
                'iso' => $photo->iso,
                'width' => $photo->width,
                'height' => $photo->height,
                'aspect_ratio' => $photo->aspect_ratio,
                'orientation' => $orientation,
                'mime_type' => $photo->mime_type,
                'file_size' => $photo->file_size,
                'color_palette' => $photo->color_palette,
                'technical_exif' => $photo->exif_raw,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('photograph_metadata');
    }
};
