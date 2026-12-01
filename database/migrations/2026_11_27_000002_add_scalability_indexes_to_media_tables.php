<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Add indexes supporting fast filtering, sorting, and reference lookups
     * across large photography collections (10k+ assets).
     */
    public function up(): void
    {
        Schema::table('photographs', function (Blueprint $table) {
            $table->index(['is_published', 'is_featured'], 'photographs_published_featured_idx');
            $table->index(['collection_id', 'sort_order'], 'photographs_collection_sort_idx');
            $table->index('date', 'photographs_date_idx');
            $table->index('file_size', 'photographs_file_size_idx');
            $table->index('title', 'photographs_title_idx');
            $table->index('src', 'photographs_src_idx');
            $table->index('original_filename', 'photographs_original_filename_idx');
        });

        Schema::table('photo_collections', function (Blueprint $table) {
            $table->index('cover_image', 'photo_collections_cover_image_idx');
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->index('image', 'projects_image_idx');
        });

        Schema::table('project_images', function (Blueprint $table) {
            $table->index('image_path', 'project_images_image_path_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('photographs', function (Blueprint $table) {
            $table->dropIndex('photographs_published_featured_idx');
            $table->dropIndex('photographs_collection_sort_idx');
            $table->dropIndex('photographs_date_idx');
            $table->dropIndex('photographs_file_size_idx');
            $table->dropIndex('photographs_title_idx');
            $table->dropIndex('photographs_src_idx');
            $table->dropIndex('photographs_original_filename_idx');
        });

        Schema::table('photo_collections', function (Blueprint $table) {
            $table->dropIndex('photo_collections_cover_image_idx');
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->dropIndex('projects_image_idx');
        });

        Schema::table('project_images', function (Blueprint $table) {
            $table->dropIndex('project_images_image_path_idx');
        });
    }
};
