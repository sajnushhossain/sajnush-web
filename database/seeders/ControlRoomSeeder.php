<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\ContactMessage;
use App\Models\Equipment;
use App\Models\PhotoCollection;
use App\Models\Photograph;
use App\Models\PortfolioProfile;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Skill;
use App\Models\SkillCategory;
use App\Models\SocialLink;
use App\Models\Testimonial;
use App\Models\WorkflowStep;
use Illuminate\Database\Seeder;

class ControlRoomSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Portfolio Profile
        PortfolioProfile::updateOrCreate(
            ['id' => 1],
            [
                'full_name' => 'Sajnush Hossain',
                'headline' => 'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer',
                'bio' => 'Laravel Full-Stack Developer, Interactive 3D Web Creator, and Documentary Photographer based in Jashore, Bangladesh. Building scalable Laravel & React platforms, immersive Three.js 3D websites, and authentic visual narratives.',
                'developer_intro' => 'Full-stack web engineer specializing in Laravel 13, PHP 8.4, React, and TypeScript — architecting custom SaaS platforms, CMS engines, REST APIs, and interactive 3D websites powered by Three.js, React Three Fiber, and WebGL.',
                'photography_intro' => 'Documenting the raw atmospheric reality of northern borderlands, street life, and negative space through 35mm optical framing.',
                'creative_philosophy' => 'A codebase is an architecture of logic; a photograph is an architecture of light. Both demand uncompromising focus on detail, composition, and human resonance.',
                'portrait_image' => '/images/profile/sajnush-portrait.jpg',
                'resume_url' => '/resume.pdf',
                'location' => 'Jashore, Bangladesh',
                'email' => 'sajnushhossain.cse@gmail.com',
                'phone' => '+8801949387422',
                'is_available_for_hire' => true,
            ]
        );

        // 2. Skill Categories
        $categories = [
            ['name' => 'Frontend Architecture', 'slug' => 'frontend', 'description' => 'Modern reactive user interfaces, component systems, state management, and design engineering.', 'sort_order' => 1],
            ['name' => 'Backend Engineering', 'slug' => 'backend', 'description' => 'Scalable APIs, database architectures, queuing, background jobs, and microservices.', 'sort_order' => 2],
            ['name' => 'Databases & In-Memory', 'slug' => 'database', 'description' => 'Relational database design, query optimization, caching strategies, and data persistence.', 'sort_order' => 3],
            ['name' => 'DevOps & Quality Assurance', 'slug' => 'devops-qa', 'description' => 'Automated testing suites, static analysis, linting, continuous integration, and deployments.', 'sort_order' => 4],
            ['name' => 'Design & Interface Systems', 'slug' => 'design-interface', 'description' => 'Design systems, wireframing, high-fidelity prototyping, and responsive usability standards.', 'sort_order' => 5],
        ];

        $categoryMap = [];
        foreach ($categories as $cat) {
            $created = SkillCategory::updateOrCreate(['slug' => $cat['slug']], $cat);
            $categoryMap[$cat['slug']] = $created->id;
        }

        // 3. Projects & Project Images
        $projects = [
            [
                'slug' => 'e-commerce-platform',
                'title' => 'E-Commerce Platform',
                'category' => 'Web Development',
                'role' => 'Lead Frontend & API Engineer',
                'description' => 'A scalable, modern e-commerce storefront engineered with React, Stripe API, and Tailwind CSS. Features client-side state caching, optimistic cart management, and seamless PCI-compliant checkout flows.',
                'case_study' => 'An end-to-end modernization of commerce infrastructure designed for ultra-low latency catalog browsing, instantaneous cart mutations, and resilient multi-currency checkout reconciliation.',
                'problem' => 'Traditional storefronts suffered from sluggish page transitions, desynchronized cart states, and dropped checkouts during peak sales events.',
                'solution' => 'Engineered zero-latency optimistic cart state machines, instant client-side faceted filtering, and integrated Stripe Checkout webhooks with idempotent server verification.',
                'technologies' => ['React 19', 'TypeScript', 'Tailwind CSS', 'Stripe API', 'RESTful API', 'Vite'],
                'client' => 'Commercial Enterprise',
                'url' => 'https://sajnushhossain.info/projects/e-commerce-platform',
                'github_url' => 'https://github.com/sajnushhossain/ecommerce-platform',
                'image' => '/images/projects/ecommerce-platform.png',
                'status' => 'completed',
                'is_featured' => true,
                'is_published' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'enterprise-admin-dashboard',
                'title' => 'Enterprise Admin Dashboard',
                'category' => 'Full-Stack Architecture',
                'role' => 'Full-Stack Software Architect',
                'description' => 'Comprehensive administration cockpit engineered for high-velocity operations, featuring real-time telemetry graphs, role-based access control (RBAC), and interactive database inspection tools.',
                'case_study' => 'Designed a mission-critical control hub consolidating multi-region telemetry, employee access governance, and real-time operational auditing.',
                'problem' => 'Operations teams navigated fragmented third-party utilities with disjointed access credentials, lacking unified throughput visibility.',
                'solution' => 'Constructed a unified single-pane operational plane with fine-grained policy gates, live telemetry charts, and automated background audit logging.',
                'technologies' => ['Laravel 13', 'PHP 8.4', 'Inertia.js', 'React', 'Tailwind CSS', 'MySQL'],
                'client' => 'Internal Enterprise Infrastructure',
                'url' => 'https://sajnushhossain.info/projects/enterprise-admin-dashboard',
                'github_url' => 'https://github.com/sajnushhossain/enterprise-admin-dashboard',
                'image' => '/images/projects/enterprise-admin-dashboard.png',
                'status' => 'completed',
                'is_featured' => true,
                'is_published' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'dynamic-editorial-cms',
                'title' => 'Dynamic Editorial CMS',
                'category' => 'Content Management',
                'role' => 'Full-Stack Engineer & UX Designer',
                'description' => 'A bespoke editorial publishing engine supporting dynamic block rendering, real-time draft previews, granular asset tagging, and high-performance WebP media pipelines.',
                'case_study' => 'Engineered a high-throughput editorial suite tailored for photojournalists and documentary writers requiring instant previews and rich metadata preservation.',
                'problem' => 'Editorial teams struggled with rigid WYSIWYG editors that bloated HTML and destroyed optical metadata on photographic uploads.',
                'solution' => 'Built an extensible block-based markdown editor with atomic asset pipelines preserving EXIF shutter metadata and rendering responsive AVIF/WebP srcset arrays.',
                'technologies' => ['Laravel 13', 'React', 'Tailwind CSS', 'SQLite', 'Inertia.js'],
                'client' => 'Creative & Publishing Studio',
                'url' => 'https://sajnushhossain.info/projects/dynamic-editorial-cms',
                'github_url' => 'https://github.com/sajnushhossain/dynamic-editorial-cms',
                'image' => '/images/projects/dynamic-editorial-cms.png',
                'status' => 'completed',
                'is_featured' => true,
                'is_published' => true,
                'sort_order' => 3,
            ],
            [
                'slug' => 'the-art-of-becoming',
                'title' => 'The Art of Becoming — 3D Cinematic Portfolio',
                'category' => 'Creative Technology',
                'role' => 'Creative Technologist & Lead Architect',
                'description' => 'A continuous, dark architectural 3D portfolio powered by Three.js, React Three Fiber, GSAP ScrollTrigger, and Laravel. An exploration where software logic meets the documentary shutter.',
                'case_study' => 'Synthesizes WebGL spatial scenes with seamless DOM scroll timelines, creating an immersive journey across dual identities: engineering and photography.',
                'problem' => 'Standard portfolio sites are flat, static, and fail to evoke the depth and tactile reality of documentary artistry.',
                'solution' => 'Choreographed a multi-stage WebGL world synced directly to browser scroll velocity with zero layout shifts and strict 60fps frame budgeting.',
                'technologies' => ['Three.js', 'React Three Fiber', 'GSAP', 'React 19', 'Laravel 13', 'Tailwind CSS 4'],
                'client' => 'Personal Flagship Project',
                'url' => 'https://sajnushhossain.info',
                'github_url' => 'https://github.com/sajnushhossain/sajnush-portfolio-web',
                'image' => '/images/hero/hero-photographer.webp',
                'status' => 'active',
                'is_featured' => true,
                'is_published' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($projects as $proj) {
            $createdProject = Project::updateOrCreate(['slug' => $proj['slug']], $proj);

            // Populate sample Project Images (Screenshots)
            ProjectImage::updateOrCreate(
                ['project_id' => $createdProject->id, 'sort_order' => 1],
                [
                    'image_path' => $proj['image'],
                    'caption' => "{$proj['title']} - Main Architectural Interface",
                    'is_cover' => true,
                ]
            );
        }

        // 4. Photo Collections
        $collections = [
            [
                'slug' => 'harbin',
                'title' => 'Harbin: Frozen Negative Space',
                'subtitle' => 'Heilongjiang Province, China (2024)',
                'cover_image' => '/images/photography/harbin/cover-harbin.jpg',
                'description' => 'Studies in silence, ice, and human perseverance across the northern frontier. 35mm optical framing capturing temperatures down to -25°C.',
                'is_published' => true,
                'sort_order' => 1,
            ],
            [
                'slug' => 'cars',
                'title' => 'Automotive Monologues',
                'subtitle' => 'Form, Shadow & Mechanical Solitude',
                'cover_image' => '/images/photography/cars/cover-cars.jpg',
                'description' => 'Static portraits of mechanical forms resting in industrial darkness, parking structures, and suburban alleys.',
                'is_published' => true,
                'sort_order' => 2,
            ],
            [
                'slug' => 'street-and-life-in-jashore',
                'title' => 'Street & Life in Jashore',
                'subtitle' => 'Bengal Homeland Documentary Series',
                'cover_image' => '/images/photography/jashore/cover-jashore.jpg',
                'description' => 'Unscripted rhythms of commerce, labor, and fleeting human connection across the alleys and bazaars of Jashore.',
                'is_published' => true,
                'sort_order' => 3,
            ],
            [
                'slug' => 'architectural-studies',
                'title' => 'Architectural Geometries',
                'subtitle' => 'Structural Lines & Brutalist Textures',
                'cover_image' => '/images/photography/architecture/architecture-001.jpg',
                'description' => 'Explorations in concrete, light falloff, and angular negative space across modern and brutalist structures.',
                'is_published' => true,
                'sort_order' => 4,
            ],
            [
                'slug' => 'portraiture',
                'title' => 'The Human Observation',
                'subtitle' => 'Documentary Studies in Human Expression',
                'cover_image' => '/images/photography/portraits/portrait-study-01.jpg',
                'description' => 'Candid portraits capturing quiet contemplation, honesty, and unfiltered human presence.',
                'is_published' => true,
                'sort_order' => 5,
            ],
            [
                'slug' => 'editorial-magazine',
                'title' => 'Editorial Dossier & Print Archive',
                'subtitle' => 'Curated Magazine Spreads & Layout Studies',
                'cover_image' => '/images/magazine/cover/magazine-cover-front.jpg',
                'description' => 'Published editorial compositions, typography pairings, and layout spreads from the monograph archive.',
                'is_published' => true,
                'sort_order' => 6,
            ],
        ];

        $collectionIdMap = [];
        foreach ($collections as $col) {
            $created = PhotoCollection::updateOrCreate(['slug' => $col['slug']], $col);
            $collectionIdMap[$col['slug']] = $created->id;
        }

        // 5. Photographs
        $photos = [
            // Harbin Series
            ['Harbin Frost Archive #001', 'harbin', '/images/photography/harbin/harbin-001.jpg', 'Harbin, China', 'Architecture', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/500s', 'ISO 160', 'Sub-zero architectural study of industrial concrete under heavy frost.'],
            ['Harbin Frost Archive #002', 'harbin', '/images/photography/harbin/harbin-002.jpg', 'Harbin, China', 'Landscape', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/1000s', 'ISO 200', 'The frozen Songhua River beneath perpetual winter fog.'],
            ['Harbin Frost Archive #003', 'harbin', '/images/photography/harbin/harbin-003.jpg', 'Harbin, China', 'Street', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/250s', 'ISO 400', 'A solitary commuter traversing the snowbound pedestrian bridge.'],
            ['Harbin Frost Archive #004', 'harbin', '/images/photography/harbin/harbin-004.jpg', 'Harbin, China', 'Atmosphere', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/5.6', '1/800s', 'ISO 160', 'Negative space composition against towering Soviet-influenced facades.'],
            ['Harbin Frost Archive #005', 'harbin', '/images/photography/harbin/harbin-005.jpg', 'Harbin, China', 'Street', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/400s', 'ISO 320', 'Steam from roadside street vendors condensing against sub-zero dusk.'],
            ['Harbin Frost Archive #006', 'harbin', '/images/photography/harbin/harbin-006.jpg', 'Harbin, China', 'Still Life', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/60s', 'ISO 800', 'Bicycle abandoned overnight, engulfed in crystalline rime.'],
            ['Harbin Frost Archive #007', 'harbin', '/images/photography/harbin/harbin-007.jpg', 'Harbin, China', 'Geometry', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/8.0', '1/250s', 'ISO 200', 'Repetitive balconies cast in geometric northern shadows.'],
            ['Harbin Frost Archive #008', 'harbin', '/images/photography/harbin/harbin-008.jpg', 'Harbin, China', 'Night', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/125s', 'ISO 1600', 'Sodium vapor glow cutting through a midnight blizzard.'],

            // Cars Series
            ['Automotive Monologue #001', 'cars', '/images/photography/cars/car-001.jpg', 'Subterranean Parking', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/60s', 'ISO 640', 'Sleek mechanical profile enveloped in stark overhead fluorescent spill.'],
            ['Automotive Monologue #002', 'cars', '/images/photography/cars/car-002.jpg', 'Subterranean Parking', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/50s', 'ISO 800', 'Reflections across curved metallic bodywork in quiet isolation.'],
            ['Automotive Monologue #003', 'cars', '/images/photography/cars/car-003.jpg', 'Alleyway', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/125s', 'ISO 400', 'Vintage coupe resting quietly against weathered masonry.'],
            ['Automotive Monologue #004', 'cars', '/images/photography/cars/car-004.jpg', 'Depot', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/250s', 'ISO 200', 'Mechanical lines and geometric wheel spokes in soft natural diffuse light.'],
            ['Automotive Monologue #005', 'cars', '/images/photography/cars/car-005.jpg', 'Depot', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/200s', 'ISO 200', 'Close-up texture of chrome trim and rain-spotted paint.'],
            ['Automotive Monologue #006', 'cars', '/images/photography/cars/car-006.jpg', 'Suburban Street', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/80s', 'ISO 1250', 'Tail lamps casting deep crimson reflections onto wet asphalt.'],
            ['Automotive Monologue #007', 'cars', '/images/photography/cars/car-007.jpg', 'Industrial Bay', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/5.6', '1/160s', 'ISO 400', 'Symmetric front grille framing against textured concrete flooring.'],
            ['Automotive Monologue #008', 'cars', '/images/photography/cars/car-008.jpg', 'Industrial Bay', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/250s', 'ISO 320', 'Chiseled hood contours slicing through oblique late afternoon light.'],
            ['Automotive Monologue #009', 'cars', '/images/photography/cars/car-009.jpg', 'Alleyway', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.8', '1/100s', 'ISO 800', 'Silhouette of classic sedan receding into cinematic shadows.'],
            ['Automotive Monologue #010', 'cars', '/images/photography/cars/car-010.jpg', 'Highway Overpass', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/500s', 'ISO 250', 'Modern aerodynamic lines catching crisp twilight highlights.'],
            ['Automotive Monologue #011', 'cars', '/images/photography/cars/car-011.jpg', 'Loading Dock', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/125s', 'ISO 500', 'Shadow patterns cast through perimeter steel mesh onto hood.'],
            ['Automotive Monologue #012', 'cars', '/images/photography/cars/car-012.jpg', 'Studio Garage', 'Automotive', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.8', '1/200s', 'ISO 320', 'Minimalist rear quarter panel detail with deep monochrome gradation.'],

            // Street & Life in Jashore Series
            ['Jashore Street Life #001', 'street-and-life-in-jashore', '/images/photography/jashore/jashore-001.jpg', 'Jashore Bazaar', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/500s', 'ISO 250', 'Tea stall conversation: hands weathered by decades of honest toil.'],
            ['Jashore Street Life #002', 'street-and-life-in-jashore', '/images/photography/jashore/jashore-002.jpg', 'Jashore Bazaar', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.0', '1/640s', 'ISO 200', 'Bazaarmen arranging fresh morning produce as the sun pierces the awnings.'],
            ['Jashore Street Life #003', 'street-and-life-in-jashore', '/images/photography/jashore/jashore-003.jpg', 'Rail Station', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/2.0', '1/1000s', 'ISO 160', 'Passengers waiting on platform edge, bathed in morning haze.'],
            ['Jashore Street Life #004', 'street-and-life-in-jashore', '/images/photography/jashore/jashore-004.jpg', 'Old Town Alley', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/4.0', '1/400s', 'ISO 320', 'Children playing under the shade of century-old banyan branches.'],
            ['Jashore Street Life #005', 'street-and-life-in-jashore', '/images/photography/jashore/jashore-005.jpg', 'Old Town Alley', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/2.8', '1/250s', 'ISO 400', 'Rickshaw puller taking quiet shelter during a tropical monsoon downpour.'],
            ['Jashore Street Life #006', 'street-and-life-in-jashore', '/images/photography/jashore/jashore-006.jpg', 'Cloth Market', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/320s', 'ISO 500', 'Vibrant cotton textiles stacked ceiling-high in narrow corridors.'],
            ['Jashore Street Life #007', 'street-and-life-in-jashore', '/images/photography/jashore/jashore-007.jpg', 'Bhairab River', 'Documentary', '2023', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/5.6', '1/1250s', 'ISO 160', 'Wooden boat cutting through calm mirror waters at sunrise.'],

            // Architecture Series
            ['Brutalist Massing #001', 'architectural-studies', '/images/photography/architecture/architecture-001.jpg', 'Architectural Pavilion', 'Architecture', '2024', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/8.0', '1/250s', 'ISO 160', 'Monolithic concrete forms defined by direct zenith illumination.'],
            ['Brutalist Massing #002', 'architectural-studies', '/images/photography/architecture/architecture-002.jpg', 'Civic Center', 'Architecture', '2024', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/5.6', '1/400s', 'ISO 160', 'Geometric concrete louvers and rhythmic shadows.'],

            // Portraiture Series
            ['Portrait Study #001', 'portraiture', '/images/photography/portraits/portrait-study-01.jpg', 'Studio Daylight', 'Portrait', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.4', '1/320s', 'ISO 160', 'Quiet window illumination and contemplative character study.'],
            ['Portrait Study #002', 'portraiture', '/images/photography/portraits/portrait-study-02.jpg', 'Studio Daylight', 'Portrait', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/1.8', '1/250s', 'ISO 200', 'High-contrast monochrome portrait capturing subtle gaze shift.'],

            // Magazine Archive Series
            ['Dossier Front Cover', 'editorial-magazine', '/images/magazine/cover/magazine-cover-front.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', 'Monograph front cover layout featuring typography and architectural study.'],
            ['Dossier Back Cover', 'editorial-magazine', '/images/magazine/cover/magazine-cover-back.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', 'Monograph colophon and closing architectural plate.'],
            ['Editorial Spread: The Essay', 'editorial-magazine', '/images/magazine/pages/page-08-essay.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', 'Magazine page 08: Critical essay on photographic observation and spatial design.'],
            ['Editorial Spread: Spatial Rhythms', 'editorial-magazine', '/images/magazine/pages/page-09-essay.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', 'Magazine page 09: Continuation of architectural inquiry with grid typography.'],
            ['Editorial Spread: Portrait Plate', 'editorial-magazine', '/images/magazine/pages/page-10-portrait-study.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', 'Magazine page 10: Full-page portrait study with generous matte margins.'],
            ['Editorial Spread: Candid Expression', 'editorial-magazine', '/images/magazine/pages/page-11-candid-expression.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', 'Magazine page 11: Candid street observation paired with minimal running footer.'],
            ['Editorial Spread: Architectural Geometry', 'editorial-magazine', '/images/magazine/pages/page-12-architectural-geometry.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 23mm f/2 R WR', '23mm', 'f/5.6', '1/250s', 'ISO 200', 'Magazine page 12: Diagonal brutalist geometry and column layout.'],
            ['Editorial Spread: Urban Lines', 'editorial-magazine', '/images/magazine/pages/page-13-urban-lines.jpg', 'Print Archive', 'Editorial', '2024', 'Fujifilm X-T5', 'XF 35mm f/1.4 R', '35mm', 'f/4.0', '1/125s', 'ISO 200', 'Magazine page 13: High-contrast urban telephone lines cutting across winter sky.'],
        ];

        foreach ($photos as $idx => $p) {
            Photograph::updateOrCreate(
                ['src' => $p[2]],
                [
                    'title' => $p[0],
                    'collection_slug' => $p[1],
                    'collection_id' => $collectionIdMap[$p[1]],
                    'location' => $p[3],
                    'category' => $p[4],
                    'date' => $p[5],
                    'camera' => $p[6],
                    'lens' => $p[7],
                    'focal_length' => $p[8],
                    'aperture' => $p[9],
                    'shutter_speed' => $p[10],
                    'iso' => $p[11],
                    'caption' => $p[12],
                    'tags' => ['documentary', '35mm', strtolower($p[4])],
                    'is_featured' => ($idx % 5 === 0),
                    'is_published' => true,
                    'sort_order' => $idx + 1,
                ]
            );
        }

        // 6. Skills
        $skills = [
            // Frontend
            ['name' => 'React 19 & Next.js', 'category' => 'Frontend', 'slug' => 'frontend', 'proficiency_text' => 'Production Architect', 'icon' => 'Atom', 'is_featured' => true, 'sort_order' => 1],
            ['name' => 'TypeScript', 'category' => 'Frontend', 'slug' => 'frontend', 'proficiency_text' => 'Strict Typing & Generics', 'icon' => 'Code2', 'is_featured' => true, 'sort_order' => 2],
            ['name' => 'Tailwind CSS 4', 'category' => 'Frontend', 'slug' => 'frontend', 'proficiency_text' => 'Design Token Architecture', 'icon' => 'Palette', 'is_featured' => true, 'sort_order' => 3],
            ['name' => 'Three.js & R3F', 'category' => 'Frontend', 'slug' => 'frontend', 'proficiency_text' => 'WebGL Shader Pipelines', 'icon' => 'Box', 'is_featured' => true, 'sort_order' => 4],
            ['name' => 'GSAP & ScrollTrigger', 'category' => 'Frontend', 'slug' => 'frontend', 'proficiency_text' => 'Hardware-Accelerated Timelines', 'icon' => 'Sparkles', 'is_featured' => true, 'sort_order' => 5],
            ['name' => 'SCSS & Modern CSS', 'category' => 'Frontend', 'slug' => 'frontend', 'proficiency_text' => 'Modular Styling', 'icon' => 'Layers', 'is_featured' => false, 'sort_order' => 6],
            ['name' => 'Blade Templating', 'category' => 'Frontend', 'slug' => 'frontend', 'proficiency_text' => 'Server Component Architecture', 'icon' => 'FileCode', 'is_featured' => false, 'sort_order' => 7],

            // Backend
            ['name' => 'Laravel 13 & PHP 8.4', 'category' => 'Backend', 'slug' => 'backend', 'proficiency_text' => 'Core Architecture', 'icon' => 'Server', 'is_featured' => true, 'sort_order' => 8],
            ['name' => 'REST APIs & Webhooks', 'category' => 'Backend', 'slug' => 'backend', 'proficiency_text' => 'Contract-First OpenAPI', 'icon' => 'Network', 'is_featured' => true, 'sort_order' => 9],
            ['name' => 'Eloquent ORM', 'category' => 'Backend', 'slug' => 'backend', 'proficiency_text' => 'Eager Loading & Aggregates', 'icon' => 'Database', 'is_featured' => true, 'sort_order' => 10],
            ['name' => 'Inertia.js Protocol', 'category' => 'Backend', 'slug' => 'backend', 'proficiency_text' => 'Monolithic SPA Hybrid', 'icon' => 'Zap', 'is_featured' => true, 'sort_order' => 11],
            ['name' => 'Queue Workers & Background Jobs', 'category' => 'Backend', 'slug' => 'backend', 'proficiency_text' => 'Asynchronous Processing', 'icon' => 'Cpu', 'is_featured' => false, 'sort_order' => 12],

            // Database
            ['name' => 'MySQL 8', 'category' => 'Database', 'slug' => 'database', 'proficiency_text' => 'Indexing & Schema Design', 'icon' => 'Database', 'is_featured' => true, 'sort_order' => 13],
            ['name' => 'SQLite', 'category' => 'Database', 'slug' => 'database', 'proficiency_text' => 'Local Persistence & Testing', 'icon' => 'HardDrive', 'is_featured' => true, 'sort_order' => 14],
            ['name' => 'Redis', 'category' => 'Database', 'slug' => 'database', 'proficiency_text' => 'Session Caching & Atomic Locks', 'icon' => 'Zap', 'is_featured' => false, 'sort_order' => 15],

            // DevOps & QA
            ['name' => 'Git & GitHub Actions', 'category' => 'DevOps & QA', 'slug' => 'devops-qa', 'proficiency_text' => 'Automated CI/CD Pipelines', 'icon' => 'GitBranch', 'is_featured' => true, 'sort_order' => 16],
            ['name' => 'Vite Bundler', 'category' => 'DevOps & QA', 'slug' => 'devops-qa', 'proficiency_text' => 'HMR & Tree-Shaking Optimization', 'icon' => 'Flame', 'is_featured' => true, 'sort_order' => 17],
            ['name' => 'Pest & PHPUnit Testing', 'category' => 'DevOps & QA', 'slug' => 'devops-qa', 'proficiency_text' => 'TDD & Feature Verification', 'icon' => 'CheckCircle2', 'is_featured' => true, 'sort_order' => 18],
            ['name' => 'Laravel Pint', 'category' => 'DevOps & QA', 'slug' => 'devops-qa', 'proficiency_text' => 'Automated Code Standard Grooming', 'icon' => 'Brush', 'is_featured' => false, 'sort_order' => 19],

            // Design & Interface
            ['name' => 'Figma Systems', 'category' => 'Design & Interface', 'slug' => 'design-interface', 'proficiency_text' => 'Component Libraries & Autolayout', 'icon' => 'Figma', 'is_featured' => true, 'sort_order' => 20],
            ['name' => 'Responsive Architecture', 'category' => 'Design & Interface', 'slug' => 'design-interface', 'proficiency_text' => 'Mobile-First Viewports & Ergonomics', 'icon' => 'Smartphone', 'is_featured' => true, 'sort_order' => 21],
        ];

        foreach ($skills as $s) {
            Skill::updateOrCreate(
                ['name' => $s['name']],
                [
                    'category' => $s['category'],
                    'skill_category_id' => $categoryMap[$s['slug']],
                    'proficiency_text' => $s['proficiency_text'],
                    'icon' => $s['icon'],
                    'is_featured' => $s['is_featured'],
                    'sort_order' => $s['sort_order'],
                ]
            );
        }

        // 7. Services
        $services = [
            [
                'title' => 'Laravel Full-Stack Web Development',
                'subtitle' => 'Laravel 13, PHP 8.4, Inertia.js, React & Scalable APIs',
                'description' => 'End-to-end full-stack web engineering with Laravel 13, PHP 8.4, React, and TypeScript. From relational database design and secure authentication to custom CMS dashboards, REST APIs, and automated test suites.',
                'deliverables' => [
                    'Custom Laravel 13 + Inertia.js & React Full-Stack Applications',
                    'RESTful APIs, Payment Integrations & Webhook Pipelines',
                    'Relational Database Architecture & Query Optimization',
                    'Role-Based Access Control (RBAC) & Admin Control Rooms',
                    'Automated Pest / PHPUnit Test Suites & CI/CD',
                ],
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'title' => 'Interactive 3D Websites & WebGL Experiences',
                'subtitle' => 'Three.js, React Three Fiber, Shaders & GSAP Motion',
                'description' => 'Designing and engineering bespoke interactive 3D websites that run smoothly at 60fps. Combining Three.js, React Three Fiber, custom GLSL lighting, and scroll-driven storytelling without sacrificing SEO or performance.',
                'deliverables' => [
                    'Bespoke Interactive 3D Websites & Product Showcases',
                    'Three.js & React Three Fiber Spatial Scene Pipelines',
                    'Scroll-Choreographed GSAP Camera & Model Timelines',
                    'Responsive Mobile-Safe WebGL Fallbacks & Asset Optimization',
                    'High-Contrast Editorial UI Paired with Real-Time 3D',
                ],
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'title' => 'Documentary Photography & Visual Storytelling',
                'subtitle' => 'Atmospheric 35mm Street, Architecture & Human Truth',
                'description' => 'Capturing unvarnished human moments, negative architectural space, and honest street rhythms. Available for documentary projects, editorial assignments, and fine art prints.',
                'deliverables' => [
                    'Documentary Street & Cultural Series',
                    'Architectural & Spatial Studies',
                    'Automotive & Industrial Fine Art Imagery',
                    'High-Resolution Curated RAW Masters',
                    'Exhibition & Editorial Licensing Rights',
                ],
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'title' => 'Design Systems & UI/UX Engineering',
                'subtitle' => 'From Figma Component Tokens to Production Code',
                'description' => 'Translating conceptual brand design into robust, reusable design systems. Bridging the gap between Figma design files and production Tailwind CSS architectures.',
                'deliverables' => [
                    'Atomic Design Component Systems in Figma',
                    'Tailwind CSS Theme Token Architectures',
                    'Dark-Mode First Cinematic Aesthetic Design',
                    'Interactive Prototypes & Micro-Interaction Testing',
                ],
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        foreach ($services as $srv) {
            Service::updateOrCreate(['title' => $srv['title']], $srv);
        }

        // 8. Equipment (3 Curated Field Setups)
        $equipment = [
            [
                'name' => 'Fujifilm X-T5 + XF 35mm f/1.4 R',
                'category' => 'Primary Street Setup',
                'specs' => '40.2MP X-Trans CMOS 5 HR body paired with classic 53mm-equivalent prime glass and a K&F Black Mist 1/4 diffusion filter for intimate street narratives and dusk halation.',
                'focal_aperture' => '35mm · f/1.4 · 40.2MP',
                'condition' => 'Everyday Street Carry',
                'in_kit' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Fujifilm X-T5 + XF 23mm f/2 R WR',
                'category' => 'Environmental Setup',
                'specs' => 'Weather-sealed 35mm-equivalent wide prime mounted on a Manfrotto Befree Carbon tripod with dual UHS-II V90 redundancy — built for brutalist geometry, Harbin sub-zero winters, and monsoon rain.',
                'focal_aperture' => '23mm · f/2.0 · WR',
                'condition' => 'Sub-Zero & Monsoon Field',
                'in_kit' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Sony Alpha 7 IV + FE 50mm f/1.2 GM + Godox V1',
                'category' => 'Portrait & Lighting Setup',
                'specs' => '33MP full-frame sensor paired with flagship f/1.2 portrait optics and wireless magnetic strobe shaping for crisp editorial portraiture, automotive detail, and controlled studio shadow falloff.',
                'focal_aperture' => '50mm · f/1.2 · 76Ws',
                'condition' => 'Editorial & Low-Light Studio',
                'in_kit' => true,
                'sort_order' => 3,
            ],
        ];

        foreach ($equipment as $eq) {
            Equipment::updateOrCreate(['name' => $eq['name']], $eq);
        }

        // 9. Workflow Steps
        $workflowSteps = [
            [
                'step_number' => 1,
                'title' => 'Discovery, Conceptual Architecture & Visual Identity',
                'subtitle' => 'Phase 01',
                'description' => 'Uncovering core objectives, user personas, brand voice, and technical constraints. Mapping system architecture, data models, and aesthetic style tiles before writing a line of code.',
                'deliverables' => [
                    'Project Scope & Technical Architecture Specification',
                    'Entity-Relationship Diagrams (ERD) & Route Manifests',
                    'Interactive Figma Wireframes & Design System Tokens',
                    'Visual Direction Moodboard & Photographic Style Guidelines',
                ],
            ],
            [
                'step_number' => 2,
                'title' => 'System Design, Prototyping & Visual Asset Preparation',
                'subtitle' => 'Phase 02',
                'description' => 'Building high-fidelity interactive component mockups and curating authentic photography assets. Fine-tuning typography hierarchies, color schemes, and responsive touch targets.',
                'deliverables' => [
                    'Full High-Fidelity Interactive Figma Prototype',
                    'Curated & Color-Graded RAW Image Assets',
                    'Design Token Schemas (Spacing, Typography, Contrast)',
                    'Component Library Documentation',
                ],
            ],
            [
                'step_number' => 3,
                'title' => 'Frontend Engineering, Backend APIs & Interactive Motion',
                'subtitle' => 'Phase 03',
                'description' => 'Developing resilient, modular codebase using Laravel 13, React 19, TypeScript, and Three.js. Connecting reactive state machines to clean REST endpoints with atomic transaction handling.',
                'deliverables' => [
                    'Clean, Strictly Typed TypeScript Component Hierarchy',
                    'Optimized Three.js / WebGL Spatial Scene Pipeline',
                    'Pest Feature Test Suites with 90%+ Assertion Coverage',
                    'Secure Laravel Authentication & Rate-Limited API Routes',
                ],
            ],
            [
                'step_number' => 4,
                'title' => 'Performance Optimization, Automated Testing & Deployment',
                'subtitle' => 'Phase 04',
                'description' => 'Rigorous multi-browser cross-device verification, lighthouse performance audits, asset tree-shaking, automated CI/CD pipeline configuration, and production launch.',
                'deliverables' => [
                    '95+ Lighthouse Score Verification Report',
                    'Production Asset Bundle Optimization (< 250ms Initial Paint)',
                    'Automated GitHub Actions CI/CD Pipeline',
                    'Post-Launch Monitoring & Runtime Error Telemetry',
                ],
            ],
        ];

        foreach ($workflowSteps as $ws) {
            WorkflowStep::updateOrCreate(['step_number' => $ws['step_number']], $ws);
        }

        // 10. Testimonials
        $testimonials = [
            [
                'author' => 'Ayesha Rahman',
                'designation' => 'Lead Product Designer',
                'organization' => 'Aura Studio',
                'content' => 'Sajnush combines rare frontend precision with an architectural eye for composition. His ability to deliver complex Three.js experiences without compromising page speed or accessibility is extraordinary.',
                'is_verified' => true,
                'is_featured' => true,
                'is_published' => true,
            ],
            [
                'author' => 'Marcus Vance',
                'designation' => 'Editorial Director',
                'organization' => 'Northern Monologue Journal',
                'content' => 'The photographic eye in the Harbin and Bengal series captures a rare emotional stillness. Working with Sajnush on our digital publication was an inspiring, meticulous experience.',
                'is_verified' => true,
                'is_featured' => true,
                'is_published' => true,
            ],
        ];

        foreach ($testimonials as $t) {
            Testimonial::updateOrCreate(['author' => $t['author']], $t);
        }

        // 11. Social Links
        $socialLinks = [
            ['platform' => 'GitHub', 'label' => 'github.com/sajnushhossain', 'url' => 'https://github.com/sajnushhossain', 'icon' => 'GitBranch', 'sort_order' => 1, 'is_active' => true],
            ['platform' => 'LinkedIn', 'label' => 'linkedin.com/in/sajnushhossain', 'url' => 'https://linkedin.com/in/sajnushhossain', 'icon' => 'Linkedin', 'sort_order' => 2, 'is_active' => true],
            ['platform' => 'Instagram', 'label' => '@sajnush.raw', 'url' => 'https://instagram.com/sajnush.raw', 'icon' => 'Instagram', 'sort_order' => 3, 'is_active' => true],
            ['platform' => 'Unsplash', 'label' => 'unsplash.com/@sajnush', 'url' => 'https://unsplash.com/@sajnush', 'icon' => 'Camera', 'sort_order' => 4, 'is_active' => true],
            ['platform' => 'X / Twitter', 'label' => '@sajnush', 'url' => 'https://x.com/sajnush', 'icon' => 'Twitter', 'sort_order' => 5, 'is_active' => true],
        ];

        foreach ($socialLinks as $sl) {
            SocialLink::updateOrCreate(['platform' => $sl['platform']], $sl);
        }

        // 12. Site Settings
        $settings = [
            ['site_name', 'SAJNUSH — The Art of Becoming', 'general'],
            ['site_tagline', 'Where Logic Meets The Shutter', 'general'],
            ['author_name', 'Sajnush Hossain', 'general'],
            ['brand_moniker', 'AYESHA.SH', 'general'],
            ['location_city', 'Jashore, Bangladesh', 'general'],
            ['contact_email', 'sajnushhossain.cse@gmail.com', 'contact'],
            ['contact_phone', '+8801949387422', 'contact'],
            ['biography_excerpt', 'Laravel Full-Stack Developer, Interactive 3D Web Creator, and Documentary Photographer based in Jashore, Bangladesh. Building scalable Laravel & React platforms, immersive Three.js 3D websites, and authentic visual narratives.', 'biography'],
            ['creative_philosophy', 'A codebase is an architecture of logic; a photograph is an architecture of light. Both demand uncompromising focus on detail, composition, and human resonance.', 'biography'],
            ['published_experience', 'Over 5 years crafting resilient web applications and documentary photography.', 'biography'],
            ['github_url', 'https://github.com/sajnushhossain', 'social'],
            ['linkedin_url', 'https://linkedin.com/in/sajnushhossain', 'social'],
            ['theme_background', '#080808', 'theme'],
            ['theme_card_surface', '#171717', 'theme'],
            ['footer_copy', '© 2026 Sajnush Hossain. All rights reserved. Built with Laravel 13, React, and Three.js.', 'general'],
            ['seo_keywords', 'Sajnush Hossain, Laravel Full-Stack Developer, 3D Website Developer, Three.js, WebGL, React, TypeScript, PHP 8.4, Documentary Photography, Jashore', 'seo'],
        ];

        foreach ($settings as $s) {
            SiteSetting::updateOrCreate(
                ['key' => $s[0]],
                ['value' => $s[1], 'group' => $s[2]]
            );
        }

        // 13. Sample Contact Message
        ContactMessage::updateOrCreate(
            ['email' => 'client@studio-exhibition.org'],
            [
                'name' => 'Julian Alvarez',
                'discipline' => 'Frontend & 3D Interactive Web',
                'timeline' => 'Q1 2027',
                'message' => 'We would love to discuss licensing your documentary photographs for an upcoming gallery exhibition and commissioning a tailored interactive 3D web showcase.',
                'is_read' => false,
                'is_archived' => false,
            ]
        );

        // 14. Activity Log Entry
        ActivityLog::create([
            'user_id' => null,
            'user_name' => 'System Provisioning Engine',
            'action' => 'Database Initialized',
            'item_type' => 'Migration & Seeding',
            'item_title' => 'Phase 4 Complete Portfolio CMS Seeding',
            'details' => 'Seeded all 14 database entities including profile, categories, projects, images, collections, photographs, skills, services, equipment, workflow, social links, and site settings.',
            'ip_address' => '127.0.0.1',
        ]);
    }
}
