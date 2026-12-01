<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Add unified 3-state publish_status ('draft' | 'published' | 'unpublished')
     * across all major portfolio content types while keeping boolean flags in sync.
     */
    public function up(): void
    {
        $tables = [
            'projects' => 'is_published',
            'photo_collections' => 'is_published',
            'photographs' => 'is_published',
            'testimonials' => 'is_published',
            'services' => 'is_active',
            'skills' => null,
        ];

        foreach ($tables as $table => $boolColumn) {
            if (! Schema::hasTable($table)) {
                continue;
            }

            if (! Schema::hasColumn($table, 'publish_status')) {
                Schema::table($table, function (Blueprint $blueprint) {
                    $blueprint->string('publish_status', 20)->default('published')->index();
                });
            }

            if ($boolColumn && Schema::hasColumn($table, $boolColumn)) {
                DB::table($table)->where($boolColumn, true)->update(['publish_status' => 'published']);
                DB::table($table)->where($boolColumn, false)->update(['publish_status' => 'draft']);
            } else {
                DB::table($table)->whereNull('publish_status')->update(['publish_status' => 'published']);
            }
        }
    }

    public function down(): void
    {
        foreach (['projects', 'photo_collections', 'photographs', 'testimonials', 'services', 'skills'] as $table) {
            if (Schema::hasTable($table) && Schema::hasColumn($table, 'publish_status')) {
                Schema::table($table, function (Blueprint $blueprint) use ($table) {
                    $blueprint->dropIndex(["{$table}_publish_status_index"]);
                    $blueprint->dropColumn('publish_status');
                });
            }
        }
    }
};
