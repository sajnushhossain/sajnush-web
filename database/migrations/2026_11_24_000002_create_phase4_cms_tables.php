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
        // 1. Portfolio Profile Table (singleton record or versioned)
        if (! Schema::hasTable('portfolio_profiles')) {
            Schema::create('portfolio_profiles', function (Blueprint $table) {
                $table->id();
                $table->string('full_name')->default('Sajnush Hossain');
                $table->string('headline')->nullable();
                $table->text('bio')->nullable();
                $table->text('developer_intro')->nullable();
                $table->text('photography_intro')->nullable();
                $table->text('creative_philosophy')->nullable();
                $table->string('portrait_image')->nullable();
                $table->string('resume_url')->nullable();
                $table->string('location')->default('Jashore, Bangladesh');
                $table->string('email')->default('contact@sajnushhossain.info');
                $table->string('phone')->nullable();
                $table->boolean('is_available_for_hire')->default(true);
                $table->timestamps();
            });
        }

        // 2. Skill Categories Table
        if (! Schema::hasTable('skill_categories')) {
            Schema::create('skill_categories', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('slug')->unique();
                $table->text('description')->nullable();
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });
        }

        // 3. Project Images Table (Multiple screenshots per project)
        if (! Schema::hasTable('project_images')) {
            Schema::create('project_images', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')->constrained('projects')->cascadeOnDelete();
                $table->string('image_path');
                $table->string('caption')->nullable();
                $table->boolean('is_cover')->default(false);
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });
        }

        // 4. Social Links Table
        if (! Schema::hasTable('social_links')) {
            Schema::create('social_links', function (Blueprint $table) {
                $table->id();
                $table->string('platform');
                $table->string('label')->nullable();
                $table->string('url');
                $table->string('icon')->nullable();
                $table->boolean('is_active')->default(true);
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });
        }

        // 5. Enhance Projects Table
        Schema::table('projects', function (Blueprint $table) {
            if (! Schema::hasColumn('projects', 'case_study')) {
                $table->text('case_study')->nullable();
            }
            if (! Schema::hasColumn('projects', 'status')) {
                $table->string('status')->default('completed');
            }
            if (! Schema::hasColumn('projects', 'is_featured')) {
                $table->boolean('is_featured')->default(false);
            }
        });

        // 6. Enhance Photographs Table
        Schema::table('photographs', function (Blueprint $table) {
            if (! Schema::hasColumn('photographs', 'tags')) {
                $table->json('tags')->nullable();
            }
        });

        // 7. Enhance Skills Table
        Schema::table('skills', function (Blueprint $table) {
            if (! Schema::hasColumn('skills', 'skill_category_id')) {
                $table->foreignId('skill_category_id')->nullable()->constrained('skill_categories')->nullOnDelete();
            }
        });

        // 8. Enhance Services Table
        Schema::table('services', function (Blueprint $table) {
            if (! Schema::hasColumn('services', 'image')) {
                $table->string('image')->nullable();
            }
        });

        // 9. Enhance Testimonials Table
        Schema::table('testimonials', function (Blueprint $table) {
            if (! Schema::hasColumn('testimonials', 'avatar')) {
                $table->string('avatar')->nullable();
            }
            if (! Schema::hasColumn('testimonials', 'is_published')) {
                $table->boolean('is_published')->default(false);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('social_links');
        Schema::dropIfExists('project_images');
        Schema::dropIfExists('skill_categories');
        Schema::dropIfExists('portfolio_profiles');
    }
};
