-- ============================================================================
-- SAJNUSH PORTFOLIO — phpMyAdmin Production SQL Dump (MySQL 8.0 / MariaDB 10.3+)
-- Website: sajnushhossain.info
-- Generated: 2026-12-01 02:51:02 UTC
-- Tables: 28 (all 17 Laravel migrations + live portfolio content)
--
-- IMPORT INSTRUCTIONS (phpMyAdmin):
--   1. Select your target database in the left sidebar of phpMyAdmin.
--   2. Click the "Import" tab.
--   3. Choose this .sql file (Character set: utf8mb4) and click "Import".
--   4. Update your production .env to DB_CONNECTION=mysql (or mariadb).
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- ----------------------------------------------------------------------------
-- Drop existing tables cleanly (if re-importing)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `secret_archives`;
DROP TABLE IF EXISTS `content_revisions`;
DROP TABLE IF EXISTS `activity_logs`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `photograph_metadata`;
DROP TABLE IF EXISTS `photographs`;
DROP TABLE IF EXISTS `photo_collections`;
DROP TABLE IF EXISTS `project_images`;
DROP TABLE IF EXISTS `projects`;
DROP TABLE IF EXISTS `testimonials`;
DROP TABLE IF EXISTS `workflow_steps`;
DROP TABLE IF EXISTS `equipment`;
DROP TABLE IF EXISTS `services`;
DROP TABLE IF EXISTS `skills`;
DROP TABLE IF EXISTS `skill_categories`;
DROP TABLE IF EXISTS `social_links`;
DROP TABLE IF EXISTS `site_settings`;
DROP TABLE IF EXISTS `portfolio_profiles`;
DROP TABLE IF EXISTS `passkeys`;
DROP TABLE IF EXISTS `failed_jobs`;
DROP TABLE IF EXISTS `job_batches`;
DROP TABLE IF EXISTS `jobs`;
DROP TABLE IF EXISTS `cache_locks`;
DROP TABLE IF EXISTS `cache`;
DROP TABLE IF EXISTS `sessions`;
DROP TABLE IF EXISTS `password_reset_tokens`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `migrations`;

-- ----------------------------------------------------------------------------
-- Table structure for `migrations`
-- ----------------------------------------------------------------------------
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `migrations` (17 rows)
INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2024_01_01_000000_create_passkeys_table', 1),
(5, '2025_08_14_170933_add_two_factor_columns_to_users_table', 1),
(6, '2026_11_21_000001_add_is_admin_to_users_table', 2),
(7, '2026_11_24_000001_create_control_room_tables', 3),
(8, '2026_11_24_000002_create_phase4_cms_tables', 4),
(9, '2026_11_24_000003_add_media_library_columns_to_photographs_table', 5),
(10, '2026_11_25_000001_add_variants_to_photographs_table', 6),
(11, '2026_11_27_000001_create_photograph_metadata_table', 7),
(12, '2026_11_27_000002_add_scalability_indexes_to_media_tables', 8),
(13, '2026_11_27_000003_add_publish_status_to_content_tables', 9),
(14, '2026_11_27_000004_create_content_revisions_table', 10),
(15, '2026_11_27_000005_create_secret_archives_table', 11),
(16, '2026_11_27_000006_add_objectives_to_projects_table', 12),
(17, '2026_11_28_000001_add_whatsapp_notification_fields_to_contact_messages_table', 13);
ALTER TABLE `migrations` AUTO_INCREMENT = 18;

-- ----------------------------------------------------------------------------
-- Table structure for `users`
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `is_admin` tinyint(1) NOT NULL DEFAULT '0',
  `two_factor_secret` text NULL,
  `two_factor_recovery_codes` text NULL,
  `two_factor_confirmed_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `users` (2 rows)
INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `is_admin`, `two_factor_secret`, `two_factor_recovery_codes`, `two_factor_confirmed_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Sajnush Hossain', 'sajnushhossain.cse@gmail.com', '2026-11-26 20:37:09', '$2y$12$edbpnpVops7kuaNjjOKGYuaZ1VqxG34Vv8bC7/Ot9Y6SKAwcUBIP6', 1, NULL, NULL, NULL, NULL, '2026-11-26 20:37:09', '2026-11-26 20:37:09'),
(3, 'Sajnush Hossain', 'ronalddula1223@gmail.com', '2026-11-27 00:04:19', '$2y$12$deyUhxtB34Ssu4WQR9isqOkwuiRj79R8.tdvTF1hAPRykFw3XtRre', 1, NULL, NULL, NULL, NULL, '2026-11-27 00:04:19', '2026-11-27 00:04:19');
ALTER TABLE `users` AUTO_INCREMENT = 4;

-- ----------------------------------------------------------------------------
-- Table structure for `password_reset_tokens`
-- ----------------------------------------------------------------------------
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Transient runtime table `password_reset_tokens` intentionally left empty for clean production import.

-- ----------------------------------------------------------------------------
-- Table structure for `sessions`
-- ----------------------------------------------------------------------------
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text NULL,
  `payload` longtext NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Transient runtime table `sessions` intentionally left empty for clean production import.

-- ----------------------------------------------------------------------------
-- Table structure for `cache`
-- ----------------------------------------------------------------------------
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Transient runtime table `cache` intentionally left empty for clean production import.

-- ----------------------------------------------------------------------------
-- Table structure for `cache_locks`
-- ----------------------------------------------------------------------------
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Transient runtime table `cache_locks` intentionally left empty for clean production import.

-- ----------------------------------------------------------------------------
-- Table structure for `jobs`
-- ----------------------------------------------------------------------------
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Transient runtime table `jobs` intentionally left empty for clean production import.

-- ----------------------------------------------------------------------------
-- Table structure for `job_batches`
-- ----------------------------------------------------------------------------
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext NULL,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Transient runtime table `job_batches` intentionally left empty for clean production import.

-- ----------------------------------------------------------------------------
-- Table structure for `failed_jobs`
-- ----------------------------------------------------------------------------
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Transient runtime table `failed_jobs` intentionally left empty for clean production import.

-- ----------------------------------------------------------------------------
-- Table structure for `passkeys`
-- ----------------------------------------------------------------------------
CREATE TABLE `passkeys` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `name` varchar(255) NOT NULL,
  `credential_id` varchar(255) NOT NULL,
  `credential` json NOT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `passkeys_credential_id_unique` (`credential_id`),
  KEY `passkeys_user_id_index` (`user_id`),
  CONSTRAINT `passkeys_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- ----------------------------------------------------------------------------
-- Table structure for `portfolio_profiles`
-- ----------------------------------------------------------------------------
CREATE TABLE `portfolio_profiles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) NOT NULL DEFAULT 'Sajnush Hossain',
  `headline` varchar(255) DEFAULT NULL,
  `bio` text NULL,
  `developer_intro` text NULL,
  `photography_intro` text NULL,
  `creative_philosophy` text NULL,
  `portrait_image` varchar(255) DEFAULT NULL,
  `resume_url` varchar(255) DEFAULT NULL,
  `location` varchar(255) NOT NULL DEFAULT 'Jashore, Bangladesh',
  `email` varchar(255) NOT NULL DEFAULT 'contact@sajnushhossain.info',
  `phone` varchar(255) DEFAULT NULL,
  `is_available_for_hire` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `portfolio_profiles` (1 rows)
INSERT INTO `portfolio_profiles` (`id`, `full_name`, `headline`, `bio`, `developer_intro`, `photography_intro`, `creative_philosophy`, `portrait_image`, `resume_url`, `location`, `email`, `phone`, `is_available_for_hire`, `created_at`, `updated_at`) VALUES
(1, 'Sajnush Hossain', 'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer', 'Laravel Full-Stack Developer, Interactive 3D Web Creator, and Documentary Photographer based in Jashore, Bangladesh. Building scalable Laravel & React platforms, immersive Three.js 3D websites, and authentic visual narratives.', 'Full-stack web engineer specializing in Laravel 13, PHP 8.4, React, and TypeScript — architecting custom SaaS platforms, CMS engines, REST APIs, and interactive 3D websites powered by Three.js, React Three Fiber, and WebGL.', 'Documenting the raw atmospheric reality of northern borderlands, street life, and negative space through 35mm optical framing.', 'A codebase is an architecture of logic; a photograph is an architecture of light. Both demand uncompromising focus on detail, composition, and human resonance.', '/images/profile/sajnush-portrait.jpg', '/resume.pdf', 'Jashore, Bangladesh', 'sajnushhossain.cse@gmail.com', '+8801949387422', 1, '2026-11-23 15:57:09', '2026-11-27 01:03:23');
ALTER TABLE `portfolio_profiles` AUTO_INCREMENT = 2;

-- ----------------------------------------------------------------------------
-- Table structure for `site_settings`
-- ----------------------------------------------------------------------------
CREATE TABLE `site_settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `key` varchar(255) NOT NULL,
  `value` text NULL,
  `group` varchar(255) NOT NULL DEFAULT 'general',
  `type` varchar(255) NOT NULL DEFAULT 'text',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `site_settings_key_unique` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `site_settings` (17 rows)
INSERT INTO `site_settings` (`id`, `key`, `value`, `group`, `type`, `created_at`, `updated_at`) VALUES
(1, 'site_name', 'SAJNUSH — The Art of Becoming', 'general', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(2, 'site_tagline', 'Where Logic Meets The Shutter', 'general', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(3, 'author_name', 'Sajnush Hossain', 'general', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(4, 'brand_moniker', 'AYESHA.SH', 'general', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(5, 'location_city', 'Jashore, Bangladesh', 'general', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(6, 'contact_email', 'sajnushhossain.cse@gmail.com', 'contact', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(7, 'contact_phone', '+8801949387422', 'contact', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(8, 'biography_excerpt', 'Laravel Full-Stack Developer, Interactive 3D Web Creator, and Documentary Photographer based in Jashore, Bangladesh. Building scalable Laravel & React platforms, immersive Three.js 3D websites, and authentic visual narratives.', 'biography', 'text', '2026-11-23 15:19:44', '2026-11-27 01:03:23'),
(9, 'creative_philosophy', 'A codebase is an architecture of logic; a photograph is an architecture of light. Both demand uncompromising focus on detail, composition, and human resonance.', 'biography', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(10, 'published_experience', 'Over 5 years crafting resilient web applications and documentary photography.', 'biography', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(11, 'github_url', 'https://github.com/sajnushhossain', 'social', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(12, 'linkedin_url', 'https://linkedin.com/in/sajnushhossain', 'social', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(13, 'theme_background', '#080808', 'theme', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(14, 'theme_card_surface', '#171717', 'theme', 'text', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(15, 'footer_copy', '© 2026 Sajnush Hossain. All rights reserved. Built with Laravel 13, React, and Three.js.', 'general', 'text', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(16, 'seo_keywords', 'Sajnush Hossain, Laravel Full-Stack Developer, 3D Website Developer, Three.js, WebGL, React, TypeScript, PHP 8.4, Documentary Photography, Jashore', 'seo', 'text', '2026-11-23 15:57:09', '2026-11-27 01:03:23'),
(17, 'portrait_image', '/images/profile/sajnush-portrait.jpg', 'biography', 'text', '2026-11-27 00:30:21', '2026-11-27 00:30:21');
ALTER TABLE `site_settings` AUTO_INCREMENT = 18;

-- ----------------------------------------------------------------------------
-- Table structure for `social_links`
-- ----------------------------------------------------------------------------
CREATE TABLE `social_links` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `platform` varchar(255) NOT NULL,
  `label` varchar(255) DEFAULT NULL,
  `url` varchar(255) NOT NULL,
  `icon` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `social_links` (5 rows)
INSERT INTO `social_links` (`id`, `platform`, `label`, `url`, `icon`, `is_active`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 'GitHub', 'github.com/sajnushhossain', 'https://github.com/sajnushhossain', 'GitBranch', 1, 1, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(2, 'LinkedIn', 'linkedin.com/in/sajnushhossain', 'https://linkedin.com/in/sajnushhossain', 'Linkedin', 1, 2, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(3, 'Instagram', '@sajnush.raw', 'https://instagram.com/sajnush.raw', 'Instagram', 1, 3, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(4, 'Unsplash', 'unsplash.com/@sajnush', 'https://unsplash.com/@sajnush', 'Camera', 1, 4, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(5, 'X / Twitter', '@sajnush', 'https://x.com/sajnush', 'Twitter', 1, 5, '2026-11-23 15:57:09', '2026-11-23 15:57:09');
ALTER TABLE `social_links` AUTO_INCREMENT = 6;

-- ----------------------------------------------------------------------------
-- Table structure for `skill_categories`
-- ----------------------------------------------------------------------------
CREATE TABLE `skill_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` text NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `skill_categories_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `skill_categories` (5 rows)
INSERT INTO `skill_categories` (`id`, `name`, `slug`, `description`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 'Frontend Architecture', 'frontend', 'Modern reactive user interfaces, component systems, state management, and design engineering.', 1, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(2, 'Backend Engineering', 'backend', 'Scalable APIs, database architectures, queuing, background jobs, and microservices.', 2, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(3, 'Databases & In-Memory', 'database', 'Relational database design, query optimization, caching strategies, and data persistence.', 3, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(4, 'DevOps & Quality Assurance', 'devops-qa', 'Automated testing suites, static analysis, linting, continuous integration, and deployments.', 4, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(5, 'Design & Interface Systems', 'design-interface', 'Design systems, wireframing, high-fidelity prototyping, and responsive usability standards.', 5, '2026-11-23 15:57:09', '2026-11-23 15:57:09');
ALTER TABLE `skill_categories` AUTO_INCREMENT = 6;

-- ----------------------------------------------------------------------------
-- Table structure for `skills`
-- ----------------------------------------------------------------------------
CREATE TABLE `skills` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL,
  `proficiency_text` varchar(255) DEFAULT NULL,
  `icon` varchar(255) DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `skill_category_id` bigint unsigned DEFAULT NULL,
  `publish_status` varchar(20) NOT NULL DEFAULT 'published',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `skills_skill_category_id_foreign` (`skill_category_id`),
  KEY `skills_publish_status_index` (`publish_status`),
  CONSTRAINT `skills_skill_category_id_foreign` FOREIGN KEY (`skill_category_id`) REFERENCES `skill_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `skills` (35 rows)
INSERT INTO `skills` (`id`, `name`, `category`, `proficiency_text`, `icon`, `is_featured`, `sort_order`, `skill_category_id`, `publish_status`, `created_at`, `updated_at`) VALUES
(1, 'React 19 / React 18', 'Frontend', 'Expert Component Lifecycle, Custom Hooks, Server Components, State Machines', 'Code', 1, 1, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(2, 'Next.js (App Router)', 'Frontend', 'Server-Side Rendering (SSR), Static Generation, API Routes', 'Globe', 1, 2, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(3, 'TypeScript', 'Frontend', 'Strict Typing & Generics', 'Code2', 1, 2, 1, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(4, 'Tailwind CSS (v3 / v4)', 'Frontend', 'Mobile-First Systems, Custom Container Plugins, Modern CSS Variables', 'Palette', 1, 4, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(5, 'Inertia.js & Blade', 'Frontend', 'Zero-API SPA Architecture, State Hydration, Component Routing', 'Layers', 1, 5, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(6, 'Three.js & WebGL', 'Frontend', '3D Scene Graphs, Shaders, React Three Fiber, Dynamic Camera Rigging', 'Box', 1, 6, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(7, 'GSAP & ScrollTrigger', 'Frontend', 'Hardware-Accelerated Timelines', 'Sparkles', 1, 5, 1, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(8, 'PHP 8.4', 'Backend', 'Strict Typing, Readonly Classes, Match Expressions, High Performance JIT', 'Server', 1, 8, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(9, 'Laravel 13', 'Backend', 'MVC Architecture, Middleware Pipelines, Service Providers, Artisan CLI', 'Shield', 1, 9, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(10, 'Eloquent ORM', 'Backend', 'Eager Loading & Aggregates', 'Database', 1, 10, 2, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(11, 'RESTful APIs & Webhooks', 'Backend', 'Resourceful Endpoints, JSON:API Standards, HMAC Signature Security', 'Cpu', 1, 11, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(12, 'Background Jobs & Queues', 'Backend', 'Asynchronous Job Processing, Cron Scheduler, Worker Supervisors', 'Clock', 1, 12, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(13, 'MySQL', 'Database', 'Schema Normalization, Multi-Index Optimizations, ACID Transactions', 'Database', 1, 13, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(14, 'SQLite', 'Database', 'Local Persistence & Testing', 'HardDrive', 1, 14, 3, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(15, 'Redis', 'Database', 'Session Caching & Atomic Locks', 'Zap', 0, 15, 3, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(16, 'Git & GitHub Actions', 'DevOps & QA', 'Automated CI/CD Pipelines', 'GitBranch', 1, 16, 4, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(17, 'Vite & Build Tooling', 'DevOps & QA', 'Hot Module Replacement (HMR), Rollup Bundlers, Asset Code Splitting', 'Terminal', 1, 17, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(18, 'Pest PHP & PHPUnit', 'DevOps & QA', 'Feature Route Testing, Unit Assertions, Regression Guarding', 'CheckCircle', 1, 18, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(19, 'Laravel Pint', 'DevOps & QA', 'Automated Code Standard Grooming', 'Brush', 0, 19, 4, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(20, 'Figma & UI/UX', 'Design & Interface', 'Design Systems, Auto-Layout Tokens, High-Fidelity Interactive Wireframes', 'Layout', 1, 20, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(21, 'Lightroom & Capture One', 'Design & Interface', 'RAW Color Grading, Dynamic Range Preservation, Archival Print Prep', 'Camera', 1, 21, NULL, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(22, 'React 19 & Next.js', 'Frontend', 'Production Architect', 'Atom', 1, 1, 1, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(23, 'Tailwind CSS 4', 'Frontend', 'Design Token Architecture', 'Palette', 1, 3, 1, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(24, 'Three.js & R3F', 'Frontend', 'WebGL Shader Pipelines', 'Box', 1, 4, 1, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(25, 'SCSS & Modern CSS', 'Frontend', 'Modular Styling', 'Layers', 0, 6, 1, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(26, 'Blade Templating', 'Frontend', 'Server Component Architecture', 'FileCode', 0, 7, 1, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(27, 'Laravel 13 & PHP 8.4', 'Backend', 'Core Architecture', 'Server', 1, 8, 2, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(28, 'REST APIs & Webhooks', 'Backend', 'Contract-First OpenAPI', 'Network', 1, 9, 2, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(29, 'Inertia.js Protocol', 'Backend', 'Monolithic SPA Hybrid', 'Zap', 1, 11, 2, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(30, 'Queue Workers & Background Jobs', 'Backend', 'Asynchronous Processing', 'Cpu', 0, 12, 2, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(31, 'MySQL 8', 'Database', 'Indexing & Schema Design', 'Database', 1, 13, 3, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(32, 'Vite Bundler', 'DevOps & QA', 'HMR & Tree-Shaking Optimization', 'Flame', 1, 17, 4, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(33, 'Pest & PHPUnit Testing', 'DevOps & QA', 'TDD & Feature Verification', 'CheckCircle2', 1, 18, 4, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(34, 'Figma Systems', 'Design & Interface', 'Component Libraries & Autolayout', 'Figma', 1, 20, 5, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(35, 'Responsive Architecture', 'Design & Interface', 'Mobile-First Viewports & Ergonomics', 'Smartphone', 1, 21, 5, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09');
ALTER TABLE `skills` AUTO_INCREMENT = 36;

-- ----------------------------------------------------------------------------
-- Table structure for `services`
-- ----------------------------------------------------------------------------
CREATE TABLE `services` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `description` text NOT NULL,
  `deliverables` json NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `image` varchar(255) DEFAULT NULL,
  `publish_status` varchar(20) NOT NULL DEFAULT 'published',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `services_publish_status_index` (`publish_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `services` (4 rows)
INSERT INTO `services` (`id`, `title`, `subtitle`, `description`, `deliverables`, `is_active`, `sort_order`, `image`, `publish_status`, `created_at`, `updated_at`) VALUES
(8, 'Laravel Full-Stack Web Development', 'Laravel 13, PHP 8.4, Inertia.js, React & Scalable APIs', 'End-to-end full-stack web engineering with Laravel 13, PHP 8.4, React, and TypeScript. From relational database design and secure authentication to custom CMS dashboards, REST APIs, and automated test suites.', '[\"Custom Laravel 13 + Inertia.js & React Full-Stack Applications\",\"RESTful APIs, Payment Integrations & Webhook Pipelines\",\"Relational Database Architecture & Query Optimization\",\"Role-Based Access Control (RBAC) & Admin Control Rooms\",\"Automated Pest \\/ PHPUnit Test Suites & CI\\/CD\"]', 1, 1, NULL, 'published', '2026-11-27 01:03:23', '2026-11-27 01:03:23'),
(9, 'Interactive 3D Websites & WebGL Experiences', 'Three.js, React Three Fiber, Shaders & GSAP Motion', 'Designing and engineering bespoke interactive 3D websites that run smoothly at 60fps. Combining Three.js, React Three Fiber, custom GLSL lighting, and scroll-driven storytelling without sacrificing SEO or performance.', '[\"Bespoke Interactive 3D Websites & Product Showcases\",\"Three.js & React Three Fiber Spatial Scene Pipelines\",\"Scroll-Choreographed GSAP Camera & Model Timelines\",\"Responsive Mobile-Safe WebGL Fallbacks & Asset Optimization\",\"High-Contrast Editorial UI Paired with Real-Time 3D\"]', 1, 2, NULL, 'published', '2026-11-27 01:03:23', '2026-11-27 01:03:23'),
(10, 'Documentary Photography & Visual Storytelling', 'Atmospheric 35mm Street, Architecture & Human Truth', 'Capturing unvarnished human moments, negative architectural space, and honest street rhythms. Available for documentary projects, editorial assignments, and fine art prints.', '[\"Documentary Street & Cultural Series\",\"Architectural & Spatial Studies\",\"Automotive & Industrial Fine Art Imagery\",\"High-Resolution Curated RAW Masters\",\"Exhibition & Editorial Licensing Rights\"]', 1, 3, NULL, 'published', '2026-11-27 01:03:23', '2026-11-27 01:03:23'),
(11, 'Design Systems & UI/UX Engineering', 'From Figma Component Tokens to Production Code', 'Translating conceptual brand design into robust, reusable design systems. Bridging the gap between Figma design files and production Tailwind CSS architectures.', '[\"Atomic Design Component Systems in Figma\",\"Tailwind CSS Theme Token Architectures\",\"Dark-Mode First Cinematic Aesthetic Design\",\"Interactive Prototypes & Micro-Interaction Testing\"]', 1, 4, NULL, 'published', '2026-11-27 01:03:23', '2026-11-27 01:03:23');
ALTER TABLE `services` AUTO_INCREMENT = 12;

-- ----------------------------------------------------------------------------
-- Table structure for `equipment`
-- ----------------------------------------------------------------------------
CREATE TABLE `equipment` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL,
  `specs` varchar(255) DEFAULT NULL,
  `focal_aperture` varchar(255) DEFAULT NULL,
  `condition` varchar(255) DEFAULT NULL,
  `in_kit` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `equipment` (3 rows)
INSERT INTO `equipment` (`id`, `name`, `category`, `specs`, `focal_aperture`, `condition`, `in_kit`, `sort_order`, `created_at`, `updated_at`) VALUES
(20, 'Fujifilm X-T5 + XF 35mm f/1.4 R', 'Primary Street Setup', '40.2MP X-Trans CMOS 5 HR body paired with classic 53mm-equivalent prime glass and a K&F Black Mist 1/4 diffusion filter for intimate street narratives and dusk halation.', '35mm · f/1.4 · 40.2MP', 'Everyday Street Carry', 1, 1, '2026-11-27 01:03:23', '2026-11-27 01:03:23'),
(21, 'Fujifilm X-T5 + XF 23mm f/2 R WR', 'Environmental Setup', 'Weather-sealed 35mm-equivalent wide prime mounted on a Manfrotto Befree Carbon tripod with dual UHS-II V90 redundancy — built for brutalist geometry, Harbin sub-zero winters, and monsoon rain.', '23mm · f/2.0 · WR', 'Sub-Zero & Monsoon Field', 1, 2, '2026-11-27 01:03:23', '2026-11-27 01:03:23'),
(22, 'Sony Alpha 7 IV + FE 50mm f/1.2 GM + Godox V1', 'Portrait & Lighting Setup', '33MP full-frame sensor paired with flagship f/1.2 portrait optics and wireless magnetic strobe shaping for crisp editorial portraiture, automotive detail, and controlled studio shadow falloff.', '50mm · f/1.2 · 76Ws', 'Editorial & Low-Light Studio', 1, 3, '2026-11-27 01:03:23', '2026-11-27 01:03:23');
ALTER TABLE `equipment` AUTO_INCREMENT = 23;

-- ----------------------------------------------------------------------------
-- Table structure for `workflow_steps`
-- ----------------------------------------------------------------------------
CREATE TABLE `workflow_steps` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `step_number` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `description` text NOT NULL,
  `deliverables` json NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `workflow_steps` (4 rows)
INSERT INTO `workflow_steps` (`id`, `step_number`, `title`, `subtitle`, `description`, `deliverables`, `created_at`, `updated_at`) VALUES
(1, 1, 'Discovery, Conceptual Architecture & Visual Identity', 'Phase 01', 'Uncovering core objectives, user personas, brand voice, and technical constraints. Mapping system architecture, data models, and aesthetic style tiles before writing a line of code.', '[\"Project Scope & Technical Architecture Specification\",\"Entity-Relationship Diagrams (ERD) & Route Manifests\",\"Interactive Figma Wireframes & Design System Tokens\",\"Visual Direction Moodboard & Photographic Style Guidelines\"]', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(2, 2, 'System Design, Prototyping & Visual Asset Preparation', 'Phase 02', 'Building high-fidelity interactive component mockups and curating authentic photography assets. Fine-tuning typography hierarchies, color schemes, and responsive touch targets.', '[\"Full High-Fidelity Interactive Figma Prototype\",\"Curated & Color-Graded RAW Image Assets\",\"Design Token Schemas (Spacing, Typography, Contrast)\",\"Component Library Documentation\"]', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(3, 3, 'Frontend Engineering, Backend APIs & Interactive Motion', 'Phase 03', 'Developing resilient, modular codebase using Laravel 13, React 19, TypeScript, and Three.js. Connecting reactive state machines to clean REST endpoints with atomic transaction handling.', '[\"Clean, Strictly Typed TypeScript Component Hierarchy\",\"Optimized Three.js \\/ WebGL Spatial Scene Pipeline\",\"Pest Feature Test Suites with 90%+ Assertion Coverage\",\"Secure Laravel Authentication & Rate-Limited API Routes\"]', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(4, 4, 'Performance Optimization, Automated Testing & Deployment', 'Phase 04', 'Rigorous multi-browser cross-device verification, lighthouse performance audits, asset tree-shaking, automated CI/CD pipeline configuration, and production launch.', '[\"95+ Lighthouse Score Verification Report\",\"Production Asset Bundle Optimization (< 250ms Initial Paint)\",\"Automated GitHub Actions CI\\/CD Pipeline\",\"Post-Launch Monitoring & Runtime Error Telemetry\"]', '2026-11-23 15:19:44', '2026-11-23 15:57:09');
ALTER TABLE `workflow_steps` AUTO_INCREMENT = 5;

-- ----------------------------------------------------------------------------
-- Table structure for `testimonials`
-- ----------------------------------------------------------------------------
CREATE TABLE `testimonials` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `author` varchar(255) NOT NULL,
  `designation` varchar(255) DEFAULT NULL,
  `organization` varchar(255) DEFAULT NULL,
  `content` text NOT NULL,
  `is_verified` tinyint(1) NOT NULL DEFAULT '0',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `avatar` varchar(255) DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT '0',
  `publish_status` varchar(20) NOT NULL DEFAULT 'published',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `testimonials_publish_status_index` (`publish_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `testimonials` (3 rows)
INSERT INTO `testimonials` (`id`, `author`, `designation`, `organization`, `content`, `is_verified`, `is_featured`, `avatar`, `is_published`, `publish_status`, `created_at`, `updated_at`) VALUES
(1, 'Marcus Vance', 'Editorial Director', 'Northern Monologue Journal', 'The photographic eye in the Harbin and Bengal series captures a rare emotional stillness. Working with Sajnush on our digital publication was an inspiring, meticulous experience.', 1, 1, NULL, 1, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(2, 'Elena Rostova', 'Curator & Senior Editor', 'Nordic Monograph Press', 'The photographic eye in the Harbin and Bengal series captures a rare emotional stillness. Working with Sajnush on our digital publication was an inspiring, meticulous experience.', 1, 1, NULL, 1, 'published', '2026-11-23 15:19:44', '2026-11-27 17:59:04'),
(3, 'Ayesha babu', 'Lead Product Designer', 'Aura Studio', 'Sajnush combines rare frontend precision with an architectural eye for composition. His ability to deliver complex Three.js experiences without compromising page speed or accessibility is extraordinary.', 1, 1, NULL, 1, 'published', '2026-11-23 15:57:09', '2026-11-27 17:59:19');
ALTER TABLE `testimonials` AUTO_INCREMENT = 4;

-- ----------------------------------------------------------------------------
-- Table structure for `projects`
-- ----------------------------------------------------------------------------
CREATE TABLE `projects` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL,
  `role` varchar(255) DEFAULT NULL,
  `description` text NOT NULL,
  `objectives` text NULL,
  `problem` text NULL,
  `solution` text NULL,
  `technologies` json NULL,
  `client` varchar(255) DEFAULT NULL,
  `url` varchar(255) DEFAULT NULL,
  `github_url` varchar(255) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `case_study` text NULL,
  `status` varchar(255) NOT NULL DEFAULT 'completed',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `publish_status` varchar(20) NOT NULL DEFAULT 'published',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `projects_slug_unique` (`slug`),
  KEY `projects_image_idx` (`image`),
  KEY `projects_publish_status_index` (`publish_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `projects` (5 rows)
INSERT INTO `projects` (`id`, `slug`, `title`, `category`, `role`, `description`, `objectives`, `problem`, `solution`, `technologies`, `client`, `url`, `github_url`, `image`, `is_published`, `sort_order`, `case_study`, `status`, `is_featured`, `publish_status`, `created_at`, `updated_at`) VALUES
(1, 'e-commerce-platform', 'E-Commerce Platform', 'Web Development', 'Lead Frontend & API Engineer', 'A scalable, modern e-commerce storefront engineered with React, Stripe API, and Tailwind CSS. Features client-side state caching, optimistic cart management, and seamless PCI-compliant checkout flows.', NULL, 'Traditional storefronts suffered from sluggish page transitions, desynchronized cart states, and dropped checkouts during peak sales events.', 'Engineered zero-latency optimistic cart state machines, instant client-side faceted filtering, and integrated Stripe Checkout webhooks with idempotent server verification.', '[\"React 19\",\"TypeScript\",\"Tailwind CSS\",\"Stripe API\",\"RESTful API\",\"Vite\"]', 'Commercial Enterprise', 'https://sajnushhossain.info/projects/e-commerce-platform', 'https://github.com/sajnushhossain/ecommerce-platform', '/images/projects/ecommerce-platform.png', 1, 1, 'An end-to-end modernization of commerce infrastructure designed for ultra-low latency catalog browsing, instantaneous cart mutations, and resilient multi-currency checkout reconciliation.', 'completed', 1, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(2, 'enterprise-admin-dashboard', 'Enterprise Admin Dashboard', 'Full-Stack Architecture', 'Full-Stack Software Architect', 'Comprehensive administration cockpit engineered for high-velocity operations, featuring real-time telemetry graphs, role-based access control (RBAC), and interactive database inspection tools.', NULL, 'Operations teams navigated fragmented third-party utilities with disjointed access credentials, lacking unified throughput visibility.', 'Constructed a unified single-pane operational plane with fine-grained policy gates, live telemetry charts, and automated background audit logging.', '[\"Laravel 13\",\"PHP 8.4\",\"Inertia.js\",\"React\",\"Tailwind CSS\",\"MySQL\"]', 'Internal Enterprise Infrastructure', 'https://sajnushhossain.info/projects/enterprise-admin-dashboard', 'https://github.com/sajnushhossain/enterprise-admin-dashboard', '/images/projects/enterprise-admin-dashboard.png', 1, 2, 'Designed a mission-critical control hub consolidating multi-region telemetry, employee access governance, and real-time operational auditing.', 'completed', 1, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(3, 'dynamic-editorial-cms', 'Dynamic Editorial CMS', 'Content Management', 'Full-Stack Engineer & UX Designer', 'A bespoke editorial publishing engine supporting dynamic block rendering, real-time draft previews, granular asset tagging, and high-performance WebP media pipelines.', NULL, 'Editorial teams struggled with rigid WYSIWYG editors that bloated HTML and destroyed optical metadata on photographic uploads.', 'Built an extensible block-based markdown editor with atomic asset pipelines preserving EXIF shutter metadata and rendering responsive AVIF/WebP srcset arrays.', '[\"Laravel 13\",\"React\",\"Tailwind CSS\",\"SQLite\",\"Inertia.js\"]', 'Creative & Publishing Studio', 'https://sajnushhossain.info/projects/dynamic-editorial-cms', 'https://github.com/sajnushhossain/dynamic-editorial-cms', '/images/projects/dynamic-editorial-cms.png', 1, 3, 'Engineered a high-throughput editorial suite tailored for photojournalists and documentary writers requiring instant previews and rich metadata preservation.', 'completed', 1, 'published', '2026-11-23 15:19:44', '2026-11-23 15:57:09'),
(4, 'visual-dossier-ayesha', 'Visual Dossier & Portfolio Archive', 'Creative Technology', 'Creative Technologist & Lead Architect', 'Digital publication and exhibition experience synthesizing 3D WebGL stone fragment choreography with high-resolution photographic viewing rooms.', NULL, 'Conventional portfolio templates fail to communicate the dual identity of software engineering rigor and authentic documentary vision.', 'Created a continuous cinematic camera timeline with Three.js, GSAP ScrollTrigger, and 16-page interactive print monograph layout.', '[\"Laravel 13\",\"Inertia.js\",\"React 19\",\"Three.js\",\"GSAP\",\"Tailwind CSS 4\"]', 'AYESHA.SH', 'https://sajnushhossain.info', 'https://github.com/sajnushhossain/sajnush-portfolio-web', '/images/magazine/cover/magazine-cover-front.jpg', 1, 4, NULL, 'completed', 0, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(5, 'the-art-of-becoming', 'The Art of Becoming — 3D Cinematic Portfolio', 'Creative Technology', 'Creative Technologist & Lead Architect', 'A continuous, dark architectural 3D portfolio powered by Three.js, React Three Fiber, GSAP ScrollTrigger, and Laravel. An exploration where software logic meets the documentary shutter.', NULL, 'Standard portfolio sites are flat, static, and fail to evoke the depth and tactile reality of documentary artistry.', 'Choreographed a multi-stage WebGL world synced directly to browser scroll velocity with zero layout shifts and strict 60fps frame budgeting.', '[\"Three.js\",\"React Three Fiber\",\"GSAP\",\"React 19\",\"Laravel 13\",\"Tailwind CSS 4\"]', 'Personal Flagship Project', 'https://sajnushhossain.info', 'https://github.com/sajnushhossain/sajnush-portfolio-web', '/images/hero/hero-photographer.webp', 1, 4, 'Synthesizes WebGL spatial scenes with seamless DOM scroll timelines, creating an immersive journey across dual identities: engineering and photography.', 'active', 1, 'published', '2026-11-23 15:57:09', '2026-11-23 15:57:09');
ALTER TABLE `projects` AUTO_INCREMENT = 6;

-- ----------------------------------------------------------------------------
-- Table structure for `project_images`
-- ----------------------------------------------------------------------------
CREATE TABLE `project_images` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `project_id` bigint unsigned NOT NULL,
  `image_path` varchar(255) NOT NULL,
  `caption` varchar(255) DEFAULT NULL,
  `is_cover` tinyint(1) NOT NULL DEFAULT '0',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `project_images_project_id_foreign` (`project_id`),
  KEY `project_images_image_path_idx` (`image_path`),
  CONSTRAINT `project_images_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `project_images` (4 rows)
INSERT INTO `project_images` (`id`, `project_id`, `image_path`, `caption`, `is_cover`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 1, '/images/projects/ecommerce-platform.png', 'E-Commerce Platform - Main Architectural Interface', 1, 1, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(2, 2, '/images/projects/enterprise-admin-dashboard.png', 'Enterprise Admin Dashboard - Main Architectural Interface', 1, 1, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(3, 3, '/images/projects/dynamic-editorial-cms.png', 'Dynamic Editorial CMS - Main Architectural Interface', 1, 1, '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(4, 5, '/images/hero/hero-photographer.webp', 'The Art of Becoming — 3D Cinematic Portfolio - Main Architectural Interface', 1, 1, '2026-11-23 15:57:09', '2026-11-23 15:57:09');
ALTER TABLE `project_images` AUTO_INCREMENT = 5;

-- ----------------------------------------------------------------------------
-- Table structure for `photo_collections`
-- ----------------------------------------------------------------------------
CREATE TABLE `photo_collections` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `cover_image` varchar(255) DEFAULT NULL,
  `description` text NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `publish_status` varchar(20) NOT NULL DEFAULT 'published',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `photo_collections_slug_unique` (`slug`),
  KEY `photo_collections_cover_image_idx` (`cover_image`),
  KEY `photo_collections_publish_status_index` (`publish_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `photo_collections` (7 rows)
INSERT INTO `photo_collections` (`id`, `slug`, `title`, `subtitle`, `cover_image`, `description`, `is_published`, `sort_order`, `publish_status`, `created_at`, `updated_at`) VALUES
(1, 'harbin', 'Harbin: Frozen Negative Space', 'Heilongjiang Province, China (2024)', '/images/photography/harbin/cover-harbin.jpg', 'Studies in silence, ice, and human perseverance across the northern frontier. 35mm optical framing capturing temperatures down to -25°C.', 1, 1, 'published', '2026-11-23 15:19:44', '2026-11-23 17:15:03'),
(2, 'cars', 'Automotive Monologues', 'Form, Shadow & Mechanical Solitude', '/images/photography/cars/cover-cars.jpg', 'Static portraits of mechanical forms resting in industrial darkness, parking structures, and suburban alleys.', 1, 2, 'published', '2026-11-23 15:19:44', '2026-11-23 17:15:03'),
(3, 'street-jashore', 'Street & Life in Jashore', 'Riverine Light & The Human Condition', '/images/photography/street-jashore/cover-street-jashore.jpg', 'Documentary street series capturing daily rhythms, riverfront labor, market shadows, and fleeting emotional encounters across Bengal.', 1, 3, 'published', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(4, 'street-and-life-in-jashore', 'Street & Life in Jashore', 'Bengal Homeland Documentary Series', '/images/photography/jashore/cover-jashore.jpg', 'Unscripted rhythms of commerce, labor, and fleeting human connection across the alleys and bazaars of Jashore.', 1, 3, 'published', '2026-11-23 15:57:09', '2026-11-23 17:15:03'),
(5, 'architectural-studies', 'Architectural Geometries', 'Structural Lines & Brutalist Textures', '/images/photography/architecture/architecture-001.jpg', 'Explorations in concrete, light falloff, and angular negative space across modern and brutalist structures.', 1, 4, 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:03'),
(6, 'portraiture', 'The Human Observation', 'Documentary Studies in Human Expression', '/images/photography/portraits/portrait-study-01.jpg', 'Candid portraits capturing quiet contemplation, honesty, and unfiltered human presence.', 1, 5, 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:03'),
(7, 'editorial-magazine', 'Editorial Dossier & Print Archive', 'Curated Magazine Spreads & Layout Studies', '/images/magazine/cover/magazine-cover-front.jpg', 'Published editorial compositions, typography pairings, and layout spreads from the monograph archive.', 1, 6, 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:03');
ALTER TABLE `photo_collections` AUTO_INCREMENT = 8;

-- ----------------------------------------------------------------------------
-- Table structure for `photographs`
-- ----------------------------------------------------------------------------
CREATE TABLE `photographs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `collection_id` bigint unsigned DEFAULT NULL,
  `collection_slug` varchar(255) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `category` varchar(255) DEFAULT NULL,
  `date` varchar(255) DEFAULT NULL,
  `camera` varchar(255) DEFAULT NULL,
  `lens` varchar(255) DEFAULT NULL,
  `focal_length` varchar(255) DEFAULT NULL,
  `aperture` varchar(255) DEFAULT NULL,
  `shutter_speed` varchar(255) DEFAULT NULL,
  `iso` varchar(255) DEFAULT NULL,
  `src` varchar(255) NOT NULL,
  `variants` json NULL,
  `width` int unsigned DEFAULT NULL,
  `height` int unsigned DEFAULT NULL,
  `aspect_ratio` varchar(255) DEFAULT NULL,
  `file_size` bigint unsigned DEFAULT NULL,
  `mime_type` varchar(255) DEFAULT NULL,
  `original_filename` varchar(255) DEFAULT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `color_palette` json NULL,
  `exif_raw` json NULL,
  `caption` text NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `is_published` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `tags` json NULL,
  `publish_status` varchar(20) NOT NULL DEFAULT 'published',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `photographs_collection_id_foreign` (`collection_id`),
  KEY `photographs_collection_slug_index` (`collection_slug`),
  KEY `photographs_published_featured_idx` (`is_published`,`is_featured`),
  KEY `photographs_collection_sort_idx` (`collection_id`,`sort_order`),
  KEY `photographs_date_idx` (`date`),
  KEY `photographs_file_size_idx` (`file_size`),
  KEY `photographs_title_idx` (`title`),
  KEY `photographs_src_idx` (`src`),
  KEY `photographs_original_filename_idx` (`original_filename`),
  KEY `photographs_publish_status_index` (`publish_status`),
  CONSTRAINT `photographs_collection_id_foreign` FOREIGN KEY (`collection_id`) REFERENCES `photo_collections` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `photographs` (39 rows)
INSERT INTO `photographs` (`id`, `collection_id`, `collection_slug`, `title`, `location`, `category`, `date`, `camera`, `lens`, `focal_length`, `aperture`, `shutter_speed`, `iso`, `src`, `variants`, `width`, `height`, `aspect_ratio`, `file_size`, `mime_type`, `original_filename`, `alt_text`, `color_palette`, `exif_raw`, `caption`, `is_featured`, `is_published`, `sort_order`, `tags`, `publish_status`, `created_at`, `updated_at`) VALUES
(55, 1, 'harbin', 'Harbin Frost Archive #001', 'Harbin, China', 'Architecture', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/500s', 'ISO 160', '/images/photography/harbin/harbin-001.jpg', NULL, 2048, 1365, '3:2 Landscape', 214968, 'image/jpeg', 'harbin-001.jpg', NULL, '[\"#c8c8dc\",\"#dcdcf0\",\"#c8dcf0\",\"#785050\",\"#643c3c\"]', NULL, 'Sub-zero architectural study of industrial concrete under heavy frost.', 1, 1, 1, '[\"documentary\",\"35mm\",\"architecture\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:15'),
(56, 1, 'harbin', 'Harbin Frost Archive #002', 'Harbin, China', 'Landscape', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/1000s', 'ISO 200', '/images/photography/harbin/harbin-002.jpg', NULL, 1440, 960, '3:2 Landscape', 99999, 'image/jpeg', 'harbin-002.jpg', NULL, '[\"#ffdc8c\",\"#f0c8a0\",\"#000000\",\"#001464\",\"#ffc878\"]', NULL, 'The frozen Songhua River beneath perpetual winter fog.', 0, 1, 2, '[\"documentary\",\"35mm\",\"landscape\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:15'),
(57, 1, 'harbin', 'Harbin Frost Archive #003', 'Harbin, China', 'Street', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/250s', 'ISO 400', '/images/photography/harbin/harbin-003.jpg', NULL, 1440, 1920, '3:4 Portrait', 205437, 'image/jpeg', 'harbin-003.jpg', NULL, '[\"#3c503c\",\"#506450\",\"#3c5014\",\"#507850\",\"#283c14\"]', NULL, 'A solitary commuter traversing the snowbound pedestrian bridge.', 0, 1, 3, '[\"documentary\",\"35mm\",\"street\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:15'),
(58, 1, 'harbin', 'Harbin Frost Archive #004', 'Harbin, China', 'Atmosphere', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/5.6', '1/800s', 'ISO 160', '/images/photography/harbin/harbin-004.jpg', NULL, 1920, 2880, '2:3 Portrait', 257086, 'image/jpeg', 'harbin-004.jpg', NULL, '[\"#142828\",\"#283c3c\",\"#141414\",\"#3c5050\",\"#506464\"]', NULL, 'Negative space composition against towering Soviet-influenced facades.', 0, 1, 4, '[\"documentary\",\"35mm\",\"atmosphere\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:15'),
(59, 1, 'harbin', 'Harbin Frost Archive #005', 'Harbin, China', 'Street', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/400s', 'ISO 320', '/images/photography/harbin/harbin-005.jpg', NULL, 1920, 2550, '3:4 Portrait', 313500, 'image/jpeg', 'harbin-005.jpg', NULL, '[\"#141414\",\"#000000\",\"#141428\",\"#140000\",\"#282828\"]', NULL, 'Steam from roadside street vendors condensing against sub-zero dusk.', 0, 1, 5, '[\"documentary\",\"35mm\",\"street\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:15'),
(60, 1, 'harbin', 'Harbin Frost Archive #006', 'Harbin, China', 'Still Life', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/60s', 'ISO 800', '/images/photography/harbin/harbin-006.jpg', NULL, 1920, 2550, '3:4 Portrait', 311413, 'image/jpeg', 'harbin-006.jpg', NULL, '[\"#000000\",\"#283c64\",\"#283c78\",\"#28283c\",\"#141414\"]', NULL, 'Bicycle abandoned overnight, engulfed in crystalline rime.', 1, 1, 6, '[\"documentary\",\"35mm\",\"still life\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(61, 1, 'harbin', 'Harbin Frost Archive #007', 'Harbin, China', 'Geometry', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/8.0', '1/250s', 'ISO 200', '/images/photography/harbin/harbin-007.jpg', NULL, 1440, 2160, '2:3 Portrait', 174173, 'image/jpeg', 'harbin-007.jpg', NULL, '[\"#505050\",\"#282828\",\"#3c3c3c\",\"#141414\",\"#646464\"]', NULL, 'Repetitive balconies cast in geometric northern shadows.', 0, 1, 7, '[\"documentary\",\"35mm\",\"geometry\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(62, 1, 'harbin', 'Harbin Frost Archive #008', 'Harbin, China', 'Night', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/125s', 'ISO 1600', '/images/photography/harbin/harbin-008.jpg', NULL, 1920, 2548, '3:4 Portrait', 674656, 'image/jpeg', 'harbin-008.jpg', NULL, '[\"#282828\",\"#b4b4b4\",\"#141414\",\"#3c3c3c\",\"#c8c8c8\"]', NULL, 'Sodium vapor glow cutting through a midnight blizzard.', 0, 1, 8, '[\"documentary\",\"35mm\",\"night\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(63, 2, 'cars', 'Automotive Monologue #001', 'Subterranean Parking', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/60s', 'ISO 640', '/images/photography/cars/car-001.jpg', NULL, 1280, 960, '4:3 Landscape', 137066, 'image/jpeg', 'car-001.jpg', NULL, '[\"#283c3c\",\"#001414\",\"#3c5050\",\"#000000\",\"#142828\"]', NULL, 'Sleek mechanical profile enveloped in stark overhead fluorescent spill.', 0, 1, 9, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(64, 2, 'cars', 'Automotive Monologue #002', 'Subterranean Parking', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/50s', 'ISO 800', '/images/photography/cars/car-002.jpg', NULL, 1439, 960, '3:2 Landscape', 66471, 'image/jpeg', 'car-002.jpg', NULL, '[\"#142828\",\"#282828\",\"#141414\",\"#141428\",\"#8c8c78\"]', NULL, 'Reflections across curved metallic bodywork in quiet isolation.', 0, 1, 10, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(65, 2, 'cars', 'Automotive Monologue #003', 'Alleyway', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/125s', 'ISO 400', '/images/photography/cars/car-003.jpg', NULL, 1440, 860, '72:43 Landscape', 130462, 'image/jpeg', 'car-003.jpg', NULL, '[\"#141414\",\"#000000\",\"#f0f0f0\",\"#141400\",\"#281464\"]', NULL, 'Vintage coupe resting quietly against weathered masonry.', 1, 1, 11, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(66, 2, 'cars', 'Automotive Monologue #004', 'Depot', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/250s', 'ISO 200', '/images/photography/cars/car-004.jpg', NULL, 1290, 860, '3:2 Landscape', 87650, 'image/jpeg', 'car-004.jpg', NULL, '[\"#14143c\",\"#28143c\",\"#28283c\",\"#000078\",\"#14003c\"]', NULL, 'Mechanical lines and geometric wheel spokes in soft natural diffuse light.', 0, 1, 12, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(67, 2, 'cars', 'Automotive Monologue #005', 'Depot', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/200s', 'ISO 200', '/images/photography/cars/car-005.jpg', NULL, 1439, 1084, '4:3 Landscape', 61658, 'image/jpeg', 'car-005.jpg', NULL, '[\"#b48c00\",\"#ffc864\",\"#f0dcb4\",\"#c88c00\",\"#dcdcc8\"]', NULL, 'Close-up texture of chrome trim and rain-spotted paint.', 0, 1, 13, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(68, 2, 'cars', 'Automotive Monologue #006', 'Suburban Street', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/80s', 'ISO 1250', '/images/photography/cars/car-006.jpg', NULL, 1290, 860, '3:2 Landscape', 135068, 'image/jpeg', 'car-006.jpg', NULL, '[\"#14143c\",\"#001478\",\"#b4c8dc\",\"#001464\",\"#000050\"]', NULL, 'Tail lamps casting deep crimson reflections onto wet asphalt.', 0, 1, 14, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:16'),
(69, 2, 'cars', 'Automotive Monologue #007', 'Industrial Bay', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/5.6', '1/160s', 'ISO 400', '/images/photography/cars/car-007.jpg', NULL, 1440, 1084, '4:3 Landscape', 97931, 'image/jpeg', 'car-007.jpg', NULL, '[\"#000000\",\"#dcdcf0\",\"#dca000\",\"#a07800\",\"#8c6400\"]', NULL, 'Symmetric front grille framing against textured concrete flooring.', 0, 1, 15, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(70, 2, 'cars', 'Automotive Monologue #008', 'Industrial Bay', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/250s', 'ISO 320', '/images/photography/cars/car-008.jpg', NULL, 1440, 1084, '4:3 Landscape', 143247, 'image/jpeg', 'car-008.jpg', NULL, '[\"#8c6400\",\"#000000\",\"#503c3c\",\"#3c3c28\",\"#141414\"]', NULL, 'Chiseled hood contours slicing through oblique late afternoon light.', 1, 1, 16, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(71, 2, 'cars', 'Automotive Monologue #009', 'Alleyway', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/100s', 'ISO 800', '/images/photography/cars/car-009.jpg', NULL, 1440, 1084, '4:3 Landscape', 140524, 'image/jpeg', 'car-009.jpg', NULL, '[\"#3c2828\",\"#503c28\",\"#64503c\",\"#b4c8dc\",\"#000000\"]', NULL, 'Silhouette of classic sedan receding into cinematic shadows.', 0, 1, 17, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(72, 2, 'cars', 'Automotive Monologue #010', 'Highway Overpass', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/500s', 'ISO 250', '/images/photography/cars/car-010.jpg', NULL, 1440, 1084, '4:3 Landscape', 162516, 'image/jpeg', 'car-010.jpg', NULL, '[\"#786464\",\"#505050\",\"#282828\",\"#645050\",\"#646464\"]', NULL, 'Modern aerodynamic lines catching crisp twilight highlights.', 0, 1, 18, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(73, 2, 'cars', 'Automotive Monologue #011', 'Loading Dock', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/125s', 'ISO 500', '/images/photography/cars/car-011.jpg', NULL, 1440, 960, '3:2 Landscape', 98846, 'image/jpeg', 'car-011.jpg', NULL, '[\"#000014\",\"#001414\",\"#141428\",\"#14283c\",\"#000000\"]', NULL, 'Shadow patterns cast through perimeter steel mesh onto hood.', 0, 1, 19, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(74, 2, 'cars', 'Automotive Monologue #012', 'Studio Garage', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.8', '1/200s', 'ISO 320', '/images/photography/cars/car-012.jpg', NULL, 1440, 960, '3:2 Landscape', 84228, 'image/jpeg', 'car-012.jpg', NULL, '[\"#000000\",\"#141428\",\"#3c5064\",\"#142828\",\"#3c5078\"]', NULL, 'Minimalist rear quarter panel detail with deep monochrome gradation.', 0, 1, 20, '[\"documentary\",\"35mm\",\"automotive\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(75, 4, 'street-and-life-in-jashore', 'Jashore Street Life #001', 'Jashore Bazaar', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/500s', 'ISO 250', '/images/photography/jashore/jashore-001.jpg', NULL, 1365, 2048, '2:3 Portrait', 63372, 'image/jpeg', 'jashore-001.jpg', NULL, '[\"#000000\",\"#282828\",\"#141414\",\"#3c3c28\",\"#503c28\"]', NULL, 'Tea stall conversation: hands weathered by decades of honest toil.', 1, 1, 21, '[\"documentary\",\"35mm\",\"documentary\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(76, 4, 'street-and-life-in-jashore', 'Jashore Street Life #002', 'Jashore Bazaar', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.0', '1/640s', 'ISO 200', '/images/photography/jashore/jashore-002.jpg', NULL, 2048, 1365, '3:2 Landscape', 212791, 'image/jpeg', 'jashore-002.jpg', NULL, '[\"#f0f0f0\",\"#505050\",\"#787878\",\"#b4b4b4\",\"#a0a0a0\"]', NULL, 'Bazaarmen arranging fresh morning produce as the sun pierces the awnings.', 0, 1, 22, '[\"documentary\",\"35mm\",\"documentary\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:17'),
(77, 4, 'street-and-life-in-jashore', 'Jashore Street Life #003', 'Rail Station', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/1000s', 'ISO 160', '/images/photography/jashore/jashore-003.jpg', NULL, 1365, 2048, '2:3 Portrait', 67668, 'image/jpeg', 'jashore-003.jpg', NULL, '[\"#dcc8a0\",\"#b4a078\",\"#c8b48c\",\"#a08c64\",\"#dcc8b4\"]', NULL, 'Passengers waiting on platform edge, bathed in morning haze.', 0, 1, 23, '[\"documentary\",\"35mm\",\"documentary\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:18'),
(78, 4, 'street-and-life-in-jashore', 'Jashore Street Life #004', 'Old Town Alley', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/4.0', '1/400s', 'ISO 320', '/images/photography/jashore/jashore-004.jpg', NULL, 1264, 842, '3:2 Landscape', 122516, 'image/jpeg', 'jashore-004.jpg', NULL, '[\"#3c3c14\",\"#283c14\",\"#282814\",\"#505028\",\"#3c5014\"]', NULL, 'Children playing under the shade of century-old banyan branches.', 0, 1, 24, '[\"documentary\",\"35mm\",\"documentary\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:18'),
(79, 4, 'street-and-life-in-jashore', 'Jashore Street Life #005', 'Old Town Alley', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/250s', 'ISO 400', '/images/photography/jashore/jashore-005.jpg', NULL, 1440, 1440, '1:1 Square', 59399, 'image/jpeg', 'jashore-005.jpg', NULL, '[\"#000000\",\"#141414\",\"#001414\",\"#000014\",\"#142828\"]', NULL, 'Rickshaw puller taking quiet shelter during a tropical monsoon downpour.', 0, 1, 25, '[\"documentary\",\"35mm\",\"documentary\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:18'),
(80, 4, 'street-and-life-in-jashore', 'Jashore Street Life #006', 'Cloth Market', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/320s', 'ISO 500', '/images/photography/jashore/jashore-006.jpg', NULL, 1440, 1440, '1:1 Square', 55996, 'image/jpeg', 'jashore-006.jpg', NULL, '[\"#141414\",\"#000000\",\"#001414\",\"#142828\",\"#000014\"]', NULL, 'Vibrant cotton textiles stacked ceiling-high in narrow corridors.', 1, 1, 26, '[\"documentary\",\"35mm\",\"documentary\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:18'),
(81, 4, 'street-and-life-in-jashore', 'Jashore Street Life #007', 'Bhairab River', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/5.6', '1/1250s', 'ISO 160', '/images/photography/jashore/jashore-007.jpg', NULL, 2048, 1365, '3:2 Landscape', 409569, 'image/jpeg', 'jashore-007.jpg', NULL, '[\"#282814\",\"#141400\",\"#3c2814\",\"#64503c\",\"#3c3c14\"]', NULL, 'Wooden boat cutting through calm mirror waters at sunrise.', 0, 1, 27, '[\"documentary\",\"35mm\",\"documentary\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:18'),
(82, 5, 'architectural-studies', 'Brutalist Massing #001', 'Architectural Pavilion', 'Architecture', '2024', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/8.0', '1/250s', 'ISO 160', '/images/photography/architecture/architecture-001.jpg', NULL, 1440, 1920, '3:4 Portrait', 223509, 'image/jpeg', 'architecture-001.jpg', NULL, '[\"#b4c8c8\",\"#3c2828\",\"#282828\",\"#a0c8c8\",\"#3c3c50\"]', NULL, 'Monolithic concrete forms defined by direct zenith illumination.', 0, 1, 28, '[\"documentary\",\"35mm\",\"architecture\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:18'),
(83, 5, 'architectural-studies', 'Brutalist Massing #002', 'Civic Center', 'Architecture', '2024', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/5.6', '1/400s', 'ISO 160', '/images/photography/architecture/architecture-002.jpg', NULL, 2048, 1365, '3:2 Landscape', 214968, 'image/jpeg', 'architecture-002.jpg', NULL, '[\"#c8c8dc\",\"#dcdcf0\",\"#c8dcf0\",\"#785050\",\"#643c3c\"]', NULL, 'Geometric concrete louvers and rhythmic shadows.', 0, 1, 29, '[\"documentary\",\"35mm\",\"architecture\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:18'),
(84, 6, 'portraiture', 'Portrait Study #001', 'Studio Daylight', 'Portrait', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/320s', 'ISO 160', '/images/photography/portraits/portrait-study-01.jpg', NULL, 1440, 1920, '3:4 Portrait', 263230, 'image/jpeg', 'portrait-study-01.jpg', NULL, '[\"#141414\",\"#142814\",\"#282828\",\"#50503c\",\"#000000\"]', NULL, 'Quiet window illumination and contemplative character study.', 0, 1, 30, '[\"documentary\",\"35mm\",\"portrait\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:19'),
(85, 6, 'portraiture', 'Portrait Study #002', 'Studio Daylight', 'Portrait', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.8', '1/250s', 'ISO 200', '/images/photography/portraits/portrait-study-02.jpg', NULL, 1440, 1920, '3:4 Portrait', 205437, 'image/jpeg', 'portrait-study-02.jpg', NULL, '[\"#3c503c\",\"#506450\",\"#3c5014\",\"#507850\",\"#283c14\"]', NULL, 'High-contrast monochrome portrait capturing subtle gaze shift.', 1, 1, 31, '[\"documentary\",\"35mm\",\"portrait\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:19'),
(86, 7, 'editorial-magazine', 'Dossier Front Cover', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', '/images/magazine/cover/magazine-cover-front.jpg', NULL, 3932, 2960, '4:3 Landscape', 3647781, 'image/jpeg', 'magazine-cover-front.jpg', NULL, '[\"#b4b4b4\",\"#a0a0a0\",\"#781428\",\"#8c8c8c\",\"#787878\"]', '{\"FILE\":{\"FileName\":\"magazine-cover-front.jpg\",\"FileDateTime\":1795123466,\"FileSize\":3647781,\"FileType\":2,\"MimeType\":\"image\\/jpeg\",\"SectionsFound\":\"ANY_TAG, IFD0, EXIF\"},\"COMPUTED\":{\"html\":\"width=\\\"3932\\\" height=\\\"2960\\\"\",\"Height\":2960,\"Width\":3932,\"IsColor\":1,\"ByteOrderMotorola\":0,\"ApertureFNumber\":\"f\\/1.7\",\"FocusDistance\":\"1.97m\"},\"IFD0\":{\"Make\":\"Google\",\"Model\":\"Pixel 8\",\"XResolution\":\"300\\/1\",\"YResolution\":\"300\\/1\",\"ResolutionUnit\":2,\"Software\":\"Adobe Lightroom 11.3.1 (Android)\",\"DateTime\":\"2026:10:08 14:23:25\",\"Exif_IFD_Pointer\":196},\"EXIF\":{\"ExposureTime\":\"1\\/25\",\"FNumber\":\"17\\/10\",\"ExposureProgram\":2,\"ISOSpeedRatings\":115,\"ExifVersion\":\"0232\",\"DateTimeOriginal\":\"2026:10:08 13:57:21\",\"DateTimeDigitized\":\"2026:10:08 13:57:21\",\"UndefinedTag:0x9010\":\"+08:00\",\"UndefinedTag:0x9011\":\"+08:00\",\"UndefinedTag:0x9012\":\"+08:00\",\"ShutterSpeedValue\":\"4643856\\/1000000\",\"ApertureValue\":\"1531069\\/1000000\",\"BrightnessValue\":\"87\\/100\",\"ExposureBiasValue\":\"0\\/6\",\"MaxApertureValue\":\"150\\/100\",\"SubjectDistance\":\"1967\\/1000\",\"MeteringMode\":2,\"Flash\":16,\"FocalLength\":\"6900\\/1000\",\"SubSecTimeOriginal\":\"697\",\"SubSecTimeDigitized\":\"697\",\"ColorSpace\":1,\"SensingMethod\":2,\"SceneType\":\"\",\"CustomRendered\":1,\"ExposureMode\":0,\"WhiteBalance\":0,\"DigitalZoomRatio\":\"0\\/1\",\"FocalLengthIn35mmFilm\":24,\"SceneCaptureType\":0,\"Contrast\":0,\"Saturation\":0,\"Sharpness\":0,\"SubjectDistanceRange\":2,\"UndefinedTag:0xA433\":\"Google\",\"UndefinedTag:0xA434\":\"Pixel 8 back camera 6.9mm f\\/1.68\"}}', 'Monograph front cover layout featuring typography and architectural study.', 0, 1, 32, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:19'),
(87, 7, 'editorial-magazine', 'Dossier Back Cover', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', '/images/magazine/cover/magazine-cover-back.jpg', NULL, 1920, 2548, '3:4 Portrait', 674656, 'image/jpeg', 'magazine-cover-back.jpg', NULL, '[\"#282828\",\"#b4b4b4\",\"#141414\",\"#3c3c3c\",\"#c8c8c8\"]', NULL, 'Monograph colophon and closing architectural plate.', 0, 1, 33, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:20'),
(88, 7, 'editorial-magazine', 'Editorial Spread: The Essay', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', '/images/magazine/pages/page-08-essay.jpg', NULL, 1440, 2160, '2:3 Portrait', 174173, 'image/jpeg', 'page-08-essay.jpg', NULL, '[\"#505050\",\"#282828\",\"#3c3c3c\",\"#141414\",\"#646464\"]', NULL, 'Magazine page 08: Critical essay on photographic observation and spatial design.', 0, 1, 34, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:20'),
(89, 7, 'editorial-magazine', 'Editorial Spread: Spatial Rhythms', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', '/images/magazine/pages/page-09-essay.jpg', NULL, 2048, 1365, '3:2 Landscape', 409569, 'image/jpeg', 'page-09-essay.jpg', NULL, '[\"#282814\",\"#141400\",\"#3c2814\",\"#64503c\",\"#3c3c14\"]', NULL, 'Magazine page 09: Continuation of architectural inquiry with grid typography.', 0, 1, 35, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:20'),
(90, 7, 'editorial-magazine', 'Editorial Spread: Portrait Plate', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', '/images/magazine/pages/page-10-portrait-study.jpg', NULL, 1440, 1920, '3:4 Portrait', 263230, 'image/jpeg', 'page-10-portrait-study.jpg', NULL, '[\"#141414\",\"#142814\",\"#282828\",\"#50503c\",\"#000000\"]', NULL, 'Magazine page 10: Full-page portrait study with generous matte margins.', 1, 1, 36, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:20'),
(91, 7, 'editorial-magazine', 'Editorial Spread: Candid Expression', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', '/images/magazine/pages/page-11-candid-expression.jpg', NULL, 1440, 1920, '3:4 Portrait', 205437, 'image/jpeg', 'page-11-candid-expression.jpg', NULL, '[\"#3c503c\",\"#506450\",\"#3c5014\",\"#507850\",\"#283c14\"]', NULL, 'Magazine page 11: Candid street observation paired with minimal running footer.', 0, 1, 37, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:20'),
(92, 7, 'editorial-magazine', 'Editorial Spread: Architectural Geometry', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/5.6', '1/250s', 'ISO 200', '/images/magazine/pages/page-12-architectural-geometry.jpg', NULL, 1440, 1920, '3:4 Portrait', 223509, 'image/jpeg', 'page-12-architectural-geometry.jpg', NULL, '[\"#b4c8c8\",\"#3c2828\",\"#282828\",\"#a0c8c8\",\"#3c3c50\"]', NULL, 'Magazine page 12: Diagonal brutalist geometry and column layout.', 0, 1, 38, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:20'),
(93, 7, 'editorial-magazine', 'Editorial Spread: Urban Lines', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', '/images/magazine/pages/page-13-urban-lines.jpg', NULL, 2048, 1365, '3:2 Landscape', 214968, 'image/jpeg', 'page-13-urban-lines.jpg', NULL, '[\"#c8c8dc\",\"#dcdcf0\",\"#c8dcf0\",\"#785050\",\"#643c3c\"]', NULL, 'Magazine page 13: High-contrast urban telephone lines cutting across winter sky.', 0, 1, 39, '[\"documentary\",\"35mm\",\"editorial\"]', 'published', '2026-11-23 17:15:03', '2026-11-23 17:15:21');
ALTER TABLE `photographs` AUTO_INCREMENT = 94;

-- ----------------------------------------------------------------------------
-- Table structure for `photograph_metadata`
-- ----------------------------------------------------------------------------
CREATE TABLE `photograph_metadata` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `photograph_id` bigint unsigned NOT NULL,
  `camera_make` varchar(255) DEFAULT NULL,
  `camera_model` varchar(255) DEFAULT NULL,
  `lens_model` varchar(255) DEFAULT NULL,
  `focal_length` varchar(50) DEFAULT NULL,
  `focal_length_35mm` varchar(50) DEFAULT NULL,
  `aperture` varchar(50) DEFAULT NULL,
  `shutter_speed` varchar(50) DEFAULT NULL,
  `iso` varchar(50) DEFAULT NULL,
  `exposure_bias` varchar(50) DEFAULT NULL,
  `metering_mode` varchar(80) DEFAULT NULL,
  `white_balance` varchar(50) DEFAULT NULL,
  `color_space` varchar(50) DEFAULT NULL,
  `flash` varchar(80) DEFAULT NULL,
  `captured_at` timestamp NULL DEFAULT NULL,
  `width` int unsigned DEFAULT NULL,
  `height` int unsigned DEFAULT NULL,
  `aspect_ratio` varchar(80) DEFAULT NULL,
  `orientation` varchar(30) DEFAULT NULL,
  `mime_type` varchar(80) DEFAULT NULL,
  `file_size` bigint unsigned DEFAULT NULL,
  `color_palette` json NULL,
  `technical_exif` json NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `photograph_metadata_photograph_id_unique` (`photograph_id`),
  CONSTRAINT `photograph_metadata_photograph_id_foreign` FOREIGN KEY (`photograph_id`) REFERENCES `photographs` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `photograph_metadata` (39 rows)
INSERT INTO `photograph_metadata` (`id`, `photograph_id`, `camera_make`, `camera_model`, `lens_model`, `focal_length`, `focal_length_35mm`, `aperture`, `shutter_speed`, `iso`, `exposure_bias`, `metering_mode`, `white_balance`, `color_space`, `flash`, `captured_at`, `width`, `height`, `aspect_ratio`, `orientation`, `mime_type`, `file_size`, `color_palette`, `technical_exif`, `created_at`, `updated_at`) VALUES
(1, 55, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.8', '1/500s', 'ISO 160', NULL, NULL, NULL, NULL, NULL, NULL, 2048, 1365, '3:2 Landscape', 'Landscape', 'image/jpeg', 214968, '[\"#c8c8dc\",\"#dcdcf0\",\"#c8dcf0\",\"#785050\",\"#643c3c\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(2, 56, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/1000s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 960, '3:2 Landscape', 'Landscape', 'image/jpeg', 99999, '[\"#ffdc8c\",\"#f0c8a0\",\"#000000\",\"#001464\",\"#ffc878\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(3, 57, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.0', '1/250s', 'ISO 400', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1920, '3:4 Portrait', 'Portrait', 'image/jpeg', 205437, '[\"#3c503c\",\"#506450\",\"#3c5014\",\"#507850\",\"#283c14\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(4, 58, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/5.6', '1/800s', 'ISO 160', NULL, NULL, NULL, NULL, NULL, NULL, 1920, 2880, '2:3 Portrait', 'Portrait', 'image/jpeg', 257086, '[\"#142828\",\"#283c3c\",\"#141414\",\"#3c5050\",\"#506464\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(5, 59, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.8', '1/400s', 'ISO 320', NULL, NULL, NULL, NULL, NULL, NULL, 1920, 2550, '3:4 Portrait', 'Portrait', 'image/jpeg', 313500, '[\"#141414\",\"#000000\",\"#141428\",\"#140000\",\"#282828\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(6, 60, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.0', '1/60s', 'ISO 800', NULL, NULL, NULL, NULL, NULL, NULL, 1920, 2550, '3:4 Portrait', 'Portrait', 'image/jpeg', 311413, '[\"#000000\",\"#283c64\",\"#283c78\",\"#28283c\",\"#141414\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(7, 61, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/8.0', '1/250s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 2160, '2:3 Portrait', 'Portrait', 'image/jpeg', 174173, '[\"#505050\",\"#282828\",\"#3c3c3c\",\"#141414\",\"#646464\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(8, 62, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/1.4', '1/125s', 'ISO 1600', NULL, NULL, NULL, NULL, NULL, NULL, 1920, 2548, '3:4 Portrait', 'Portrait', 'image/jpeg', 674656, '[\"#282828\",\"#b4b4b4\",\"#141414\",\"#3c3c3c\",\"#c8c8c8\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(9, 63, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/2.8', '1/60s', 'ISO 640', NULL, NULL, NULL, NULL, NULL, NULL, 1280, 960, '4:3 Landscape', 'Landscape', 'image/jpeg', 137066, '[\"#283c3c\",\"#001414\",\"#3c5050\",\"#000000\",\"#142828\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(10, 64, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/2.8', '1/50s', 'ISO 800', NULL, NULL, NULL, NULL, NULL, NULL, 1439, 960, '3:2 Landscape', 'Landscape', 'image/jpeg', 66471, '[\"#142828\",\"#282828\",\"#141414\",\"#141428\",\"#8c8c78\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(11, 65, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.0', '1/125s', 'ISO 400', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 860, '72:43 Landscape', 'Landscape', 'image/jpeg', 130462, '[\"#141414\",\"#000000\",\"#f0f0f0\",\"#141400\",\"#281464\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(12, 66, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/250s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1290, 860, '3:2 Landscape', 'Landscape', 'image/jpeg', 87650, '[\"#14143c\",\"#28143c\",\"#28283c\",\"#000078\",\"#14003c\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(13, 67, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.8', '1/200s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1439, 1084, '4:3 Landscape', 'Landscape', 'image/jpeg', 61658, '[\"#b48c00\",\"#ffc864\",\"#f0dcb4\",\"#c88c00\",\"#dcdcc8\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(14, 68, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/1.4', '1/80s', 'ISO 1250', NULL, NULL, NULL, NULL, NULL, NULL, 1290, 860, '3:2 Landscape', 'Landscape', 'image/jpeg', 135068, '[\"#14143c\",\"#001478\",\"#b4c8dc\",\"#001464\",\"#000050\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(15, 69, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/5.6', '1/160s', 'ISO 400', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1084, '4:3 Landscape', 'Landscape', 'image/jpeg', 97931, '[\"#000000\",\"#dcdcf0\",\"#dca000\",\"#a07800\",\"#8c6400\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(16, 70, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.0', '1/250s', 'ISO 320', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1084, '4:3 Landscape', 'Landscape', 'image/jpeg', 143247, '[\"#8c6400\",\"#000000\",\"#503c3c\",\"#3c3c28\",\"#141414\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(17, 71, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.8', '1/100s', 'ISO 800', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1084, '4:3 Landscape', 'Landscape', 'image/jpeg', 140524, '[\"#3c2828\",\"#503c28\",\"#64503c\",\"#b4c8dc\",\"#000000\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(18, 72, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/500s', 'ISO 250', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1084, '4:3 Landscape', 'Landscape', 'image/jpeg', 162516, '[\"#786464\",\"#505050\",\"#282828\",\"#645050\",\"#646464\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(19, 73, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/2.8', '1/125s', 'ISO 500', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 960, '3:2 Landscape', 'Landscape', 'image/jpeg', 98846, '[\"#000014\",\"#001414\",\"#141428\",\"#14283c\",\"#000000\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(20, 74, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/1.8', '1/200s', 'ISO 320', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 960, '3:2 Landscape', 'Landscape', 'image/jpeg', 84228, '[\"#000000\",\"#141428\",\"#3c5064\",\"#142828\",\"#3c5078\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(21, 75, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/2.8', '1/500s', 'ISO 250', NULL, NULL, NULL, NULL, NULL, NULL, 1365, 2048, '2:3 Portrait', 'Portrait', 'image/jpeg', 63372, '[\"#000000\",\"#282828\",\"#141414\",\"#3c3c28\",\"#503c28\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(22, 76, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/2.0', '1/640s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 2048, 1365, '3:2 Landscape', 'Landscape', 'image/jpeg', 212791, '[\"#f0f0f0\",\"#505050\",\"#787878\",\"#b4b4b4\",\"#a0a0a0\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(23, 77, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/2.0', '1/1000s', 'ISO 160', NULL, NULL, NULL, NULL, NULL, NULL, 1365, 2048, '2:3 Portrait', 'Portrait', 'image/jpeg', 67668, '[\"#dcc8a0\",\"#b4a078\",\"#c8b48c\",\"#a08c64\",\"#dcc8b4\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(24, 78, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/4.0', '1/400s', 'ISO 320', NULL, NULL, NULL, NULL, NULL, NULL, 1264, 842, '3:2 Landscape', 'Landscape', 'image/jpeg', 122516, '[\"#3c3c14\",\"#283c14\",\"#282814\",\"#505028\",\"#3c5014\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(25, 79, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/2.8', '1/250s', 'ISO 400', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1440, '1:1 Square', 'Square', 'image/jpeg', 59399, '[\"#000000\",\"#141414\",\"#001414\",\"#000014\",\"#142828\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(26, 80, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/1.4', '1/320s', 'ISO 500', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1440, '1:1 Square', 'Square', 'image/jpeg', 55996, '[\"#141414\",\"#000000\",\"#001414\",\"#142828\",\"#000014\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(27, 81, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/5.6', '1/1250s', 'ISO 160', NULL, NULL, NULL, NULL, NULL, NULL, 2048, 1365, '3:2 Landscape', 'Landscape', 'image/jpeg', 409569, '[\"#282814\",\"#141400\",\"#3c2814\",\"#64503c\",\"#3c3c14\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(28, 82, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/8.0', '1/250s', 'ISO 160', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1920, '3:4 Portrait', 'Portrait', 'image/jpeg', 223509, '[\"#b4c8c8\",\"#3c2828\",\"#282828\",\"#a0c8c8\",\"#3c3c50\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(29, 83, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/5.6', '1/400s', 'ISO 160', NULL, NULL, NULL, NULL, NULL, NULL, 2048, 1365, '3:2 Landscape', 'Landscape', 'image/jpeg', 214968, '[\"#c8c8dc\",\"#dcdcf0\",\"#c8dcf0\",\"#785050\",\"#643c3c\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(30, 84, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/1.4', '1/320s', 'ISO 160', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1920, '3:4 Portrait', 'Portrait', 'image/jpeg', 263230, '[\"#141414\",\"#142814\",\"#282828\",\"#50503c\",\"#000000\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(31, 85, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/1.8', '1/250s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1920, '3:4 Portrait', 'Portrait', 'image/jpeg', 205437, '[\"#3c503c\",\"#506450\",\"#3c5014\",\"#507850\",\"#283c14\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(32, 86, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/125s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 3932, 2960, '4:3 Landscape', 'Landscape', 'image/jpeg', 3647781, '[\"#b4b4b4\",\"#a0a0a0\",\"#781428\",\"#8c8c8c\",\"#787878\"]', '{\"FILE\":{\"FileName\":\"magazine-cover-front.jpg\",\"FileDateTime\":1795123466,\"FileSize\":3647781,\"FileType\":2,\"MimeType\":\"image\\/jpeg\",\"SectionsFound\":\"ANY_TAG, IFD0, EXIF\"},\"COMPUTED\":{\"html\":\"width=\\\"3932\\\" height=\\\"2960\\\"\",\"Height\":2960,\"Width\":3932,\"IsColor\":1,\"ByteOrderMotorola\":0,\"ApertureFNumber\":\"f\\/1.7\",\"FocusDistance\":\"1.97m\"},\"IFD0\":{\"Make\":\"Google\",\"Model\":\"Pixel 8\",\"XResolution\":\"300\\/1\",\"YResolution\":\"300\\/1\",\"ResolutionUnit\":2,\"Software\":\"Adobe Lightroom 11.3.1 (Android)\",\"DateTime\":\"2026:10:08 14:23:25\",\"Exif_IFD_Pointer\":196},\"EXIF\":{\"ExposureTime\":\"1\\/25\",\"FNumber\":\"17\\/10\",\"ExposureProgram\":2,\"ISOSpeedRatings\":115,\"ExifVersion\":\"0232\",\"DateTimeOriginal\":\"2026:10:08 13:57:21\",\"DateTimeDigitized\":\"2026:10:08 13:57:21\",\"UndefinedTag:0x9010\":\"+08:00\",\"UndefinedTag:0x9011\":\"+08:00\",\"UndefinedTag:0x9012\":\"+08:00\",\"ShutterSpeedValue\":\"4643856\\/1000000\",\"ApertureValue\":\"1531069\\/1000000\",\"BrightnessValue\":\"87\\/100\",\"ExposureBiasValue\":\"0\\/6\",\"MaxApertureValue\":\"150\\/100\",\"SubjectDistance\":\"1967\\/1000\",\"MeteringMode\":2,\"Flash\":16,\"FocalLength\":\"6900\\/1000\",\"SubSecTimeOriginal\":\"697\",\"SubSecTimeDigitized\":\"697\",\"ColorSpace\":1,\"SensingMethod\":2,\"SceneType\":\"\",\"CustomRendered\":1,\"ExposureMode\":0,\"WhiteBalance\":0,\"DigitalZoomRatio\":\"0\\/1\",\"FocalLengthIn35mmFilm\":24,\"SceneCaptureType\":0,\"Contrast\":0,\"Saturation\":0,\"Sharpness\":0,\"SubjectDistanceRange\":2,\"UndefinedTag:0xA433\":\"Google\",\"UndefinedTag:0xA434\":\"Pixel 8 back camera 6.9mm f\\/1.68\"}}', '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(33, 87, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/125s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1920, 2548, '3:4 Portrait', 'Portrait', 'image/jpeg', 674656, '[\"#282828\",\"#b4b4b4\",\"#141414\",\"#3c3c3c\",\"#c8c8c8\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(34, 88, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/125s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 2160, '2:3 Portrait', 'Portrait', 'image/jpeg', 174173, '[\"#505050\",\"#282828\",\"#3c3c3c\",\"#141414\",\"#646464\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(35, 89, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/125s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 2048, 1365, '3:2 Landscape', 'Landscape', 'image/jpeg', 409569, '[\"#282814\",\"#141400\",\"#3c2814\",\"#64503c\",\"#3c3c14\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(36, 90, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/125s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1920, '3:4 Portrait', 'Portrait', 'image/jpeg', 263230, '[\"#141414\",\"#142814\",\"#282828\",\"#50503c\",\"#000000\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(37, 91, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/125s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1920, '3:4 Portrait', 'Portrait', 'image/jpeg', 205437, '[\"#3c503c\",\"#506450\",\"#3c5014\",\"#507850\",\"#283c14\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(38, 92, NULL, 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', NULL, 'f/5.6', '1/250s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 1440, 1920, '3:4 Portrait', 'Portrait', 'image/jpeg', 223509, '[\"#b4c8c8\",\"#3c2828\",\"#282828\",\"#a0c8c8\",\"#3c3c50\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12'),
(39, 93, NULL, 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', NULL, 'f/4.0', '1/125s', 'ISO 200', NULL, NULL, NULL, NULL, NULL, NULL, 2048, 1365, '3:2 Landscape', 'Landscape', 'image/jpeg', 214968, '[\"#c8c8dc\",\"#dcdcf0\",\"#c8dcf0\",\"#785050\",\"#643c3c\"]', NULL, '2026-11-26 18:12:12', '2026-11-26 18:12:12');
ALTER TABLE `photograph_metadata` AUTO_INCREMENT = 40;

-- ----------------------------------------------------------------------------
-- Table structure for `contact_messages`
-- ----------------------------------------------------------------------------
CREATE TABLE `contact_messages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `discipline` varchar(255) DEFAULT NULL,
  `timeline` varchar(255) DEFAULT NULL,
  `message` text NOT NULL,
  `submission_fingerprint` varchar(64) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `is_archived` tinyint(1) NOT NULL DEFAULT '0',
  `whatsapp_status` varchar(32) NOT NULL DEFAULT 'pending',
  `whatsapp_message_id` varchar(191) DEFAULT NULL,
  `whatsapp_attempts` smallint unsigned NOT NULL DEFAULT '0',
  `whatsapp_error` varchar(500) DEFAULT NULL,
  `whatsapp_sent_at` timestamp NULL DEFAULT NULL,
  `whatsapp_last_attempt_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `contact_messages_submission_fingerprint_index` (`submission_fingerprint`),
  KEY `contact_messages_whatsapp_status_index` (`whatsapp_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `contact_messages` (2 rows)
INSERT INTO `contact_messages` (`id`, `name`, `email`, `discipline`, `timeline`, `message`, `submission_fingerprint`, `is_read`, `is_archived`, `whatsapp_status`, `whatsapp_message_id`, `whatsapp_attempts`, `whatsapp_error`, `whatsapp_sent_at`, `whatsapp_last_attempt_at`, `created_at`, `updated_at`) VALUES
(1, 'Julian Alvarez', 'client@studio-exhibition.org', 'Frontend & 3D Interactive Web', 'Q1 2027', 'We would love to discuss licensing your documentary photographs for an upcoming gallery exhibition and commissioning a tailored interactive 3D web showcase.', NULL, 0, 0, 'pending', NULL, 0, NULL, NULL, NULL, '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(3, 'saj', 'sajnushhossain.cse@gmail.com', 'Full-Stack Architecture & Engineering', 'Immediate / Within 1 Month', 'test mode on in this sequence', 'ad7589cc32a463efcc0fc37e7111f5e5f191c3abd3a2264f21fa4970e8b5bf64', 0, 0, 'unconfigured', NULL, 1, 'WhatsApp Cloud API credentials or approved template not configured.', NULL, '2026-12-01 02:37:33', '2026-12-01 02:37:24', '2026-12-01 02:37:33');
ALTER TABLE `contact_messages` AUTO_INCREMENT = 4;

-- ----------------------------------------------------------------------------
-- Table structure for `activity_logs`
-- ----------------------------------------------------------------------------
CREATE TABLE `activity_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned DEFAULT NULL,
  `user_name` varchar(255) DEFAULT NULL,
  `action` varchar(255) NOT NULL,
  `item_type` varchar(255) DEFAULT NULL,
  `item_title` varchar(255) DEFAULT NULL,
  `details` text NULL,
  `ip_address` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `activity_logs_user_id_foreign` (`user_id`),
  CONSTRAINT `activity_logs_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- Dumping data for table `activity_logs` (9 rows)
INSERT INTO `activity_logs` (`id`, `user_id`, `user_name`, `action`, `item_type`, `item_title`, `details`, `ip_address`, `created_at`, `updated_at`) VALUES
(1, NULL, 'System Provisioning Engine', 'Database Initialized', 'Migration', 'Control Room Seeding', 'Seeded 4 projects, 3 collections, 27 photographs, 21 skills, 4 services, 10 equipment items, and site settings from verified Phase 1 inventory.', '127.0.0.1', '2026-11-23 15:19:44', '2026-11-23 15:19:44'),
(2, NULL, 'System Provisioning Engine', 'Database Initialized', 'Migration & Seeding', 'Phase 4 Complete Portfolio CMS Seeding', 'Seeded all 14 database entities including profile, categories, projects, images, collections, photographs, skills, services, equipment, workflow, social links, and site settings.', '127.0.0.1', '2026-11-23 15:57:09', '2026-11-23 15:57:09'),
(3, NULL, 'System Provisioning Engine', 'Database Initialized', 'Migration & Seeding', 'Phase 4 Complete Portfolio CMS Seeding', 'Seeded all 14 database entities including profile, categories, projects, images, collections, photographs, skills, services, equipment, workflow, social links, and site settings.', '127.0.0.1', '2026-11-23 17:15:03', '2026-11-23 17:15:03'),
(4, NULL, 'System Administrator', 'Inbound Contact Inquiry', 'ContactMessage', 'Sajnush Hossain', 'Discipline: Full-Stack Architecture & Engineering', '127.0.0.1', '2026-11-27 16:47:34', '2026-11-27 16:47:34'),
(5, 1, 'Sajnush Hossain', 'Deleted Message', 'Message', 'Sajnush Hossain', 'Inquiry discarded', '127.0.0.1', '2026-11-27 16:48:36', '2026-11-27 16:48:36'),
(6, 1, 'Sajnush Hossain', 'Verification Changed', 'Testimonial', 'Elena Rostova', 'Verified & Eligible for Publishing', '127.0.0.1', '2026-11-27 17:58:57', '2026-11-27 17:58:57'),
(7, 1, 'Sajnush Hossain', 'Content Published', 'Testimonial', 'Elena Rostova', 'Status changed from draft to published', '127.0.0.1', '2026-11-27 17:59:04', '2026-11-27 17:59:04'),
(8, 1, 'Sajnush Hossain', 'Updated Testimonial', 'Testimonial', 'Ayesha babu', 'Content and verification updated in database', '127.0.0.1', '2026-11-27 17:59:19', '2026-11-27 17:59:19'),
(9, 1, 'Sajnush Hossain', 'Inbound Contact Inquiry', 'ContactMessage', 'saj', 'Discipline: Full-Stack Architecture & Engineering', '127.0.0.1', '2026-12-01 02:37:24', '2026-12-01 02:37:24');
ALTER TABLE `activity_logs` AUTO_INCREMENT = 10;

-- ----------------------------------------------------------------------------
-- Table structure for `content_revisions`
-- ----------------------------------------------------------------------------
CREATE TABLE `content_revisions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `content_type` varchar(60) NOT NULL,
  `content_id` bigint unsigned DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `action` varchar(60) NOT NULL DEFAULT 'updated',
  `snapshot` json NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `user_name` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `content_revisions_content_type_index` (`content_type`),
  KEY `content_revisions_content_id_index` (`content_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

-- ----------------------------------------------------------------------------
-- Table structure for `secret_archives`
-- ----------------------------------------------------------------------------
CREATE TABLE `secret_archives` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(80) NOT NULL DEFAULT 'Experimental 3D',
  `status` varchar(40) NOT NULL DEFAULT 'private_draft',
  `summary` text NULL,
  `notes` longtext NULL,
  `tags` json NULL,
  `private_asset_path` varchar(255) DEFAULT NULL,
  `external_url` varchar(255) DEFAULT NULL,
  `sort_order` int unsigned NOT NULL DEFAULT '0',
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `secret_archives_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
