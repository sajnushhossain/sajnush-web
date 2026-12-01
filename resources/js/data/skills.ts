export interface SkillCategory {
    id: string;
    romanNumeral: string;
    name: string;
    description: string;
    skills: {
        name: string;
        level: string;
        detail: string;
    }[];
}

export const skillsData: SkillCategory[] = [
    {
        id: 'frontend',
        romanNumeral: 'I',
        name: 'Frontend Architecture',
        description:
            'Rigorous interface engineering combining component modularity, state precision, and micro-interactions.',
        skills: [
            {
                name: 'React 19 & Next.js',
                level: 'Expert',
                detail: 'Server components, concurrent rendering, custom hooks, atomic structure',
            },
            {
                name: 'TypeScript',
                level: 'Advanced',
                detail: 'Strict typing, generic constraints, discriminated unions, AST contracts',
            },
            {
                name: 'Tailwind CSS v4',
                level: 'Expert',
                detail: 'Modern CSS cascade layers, container queries, design tokens, zero-runtime bloat',
            },
            {
                name: 'Inertia.js',
                level: 'Advanced',
                detail: 'Monolithic SPA architecture, protocol state, hydration, smooth transitions',
            },
            {
                name: 'HTML5 & Web Standards',
                level: 'Expert',
                detail: 'Semantic accessibility (WCAG), ARIA authoring practices, microformats',
            },
        ],
    },
    {
        id: 'spatial-3d',
        romanNumeral: 'II',
        name: 'Spatial & Creative 3D',
        description:
            'Deterministic WebGL rendering, architectural fragment simulations, and cinematic scroll choreography.',
        skills: [
            {
                name: 'Three.js',
                level: 'Advanced',
                detail: 'PBR materials, custom geometry manipulation, buffer attributes, lighting rigs',
            },
            {
                name: 'React Three Fiber (R3F 9)',
                level: 'Advanced',
                detail: 'Declarative scene graph, frame loops, canvas lifecycle, memory safety',
            },
            {
                name: 'Drei Ecosystem',
                level: 'Advanced',
                detail: 'Float physics, procedural camera rigs, shader materials, post-processing',
            },
            {
                name: 'GSAP & ScrollTrigger',
                level: 'Expert',
                detail: 'Master timeline synchronization, scrubbed physics, pinning, reverse interpolation',
            },
            {
                name: 'Performance Capping',
                level: 'Advanced',
                detail: 'Adaptive DPR scaling, geometry instancing, frustum culling, draw-call minimization',
            },
        ],
    },
    {
        id: 'backend-systems',
        romanNumeral: 'III',
        name: 'Backend & Systems',
        description:
            'Resilient server-side architecture prioritizing data integrity, security, and low-latency execution.',
        skills: [
            {
                name: 'PHP 8.4',
                level: 'Advanced',
                detail: 'Property hooks, asymmetric visibility, JIT optimizations, typed systems',
            },
            {
                name: 'Laravel 13',
                level: 'Advanced',
                detail: 'Service providers, Eloquent relationships, Fortify auth, Wayfinder routes',
            },
            {
                name: 'Database Engineering',
                level: 'Intermediate',
                detail: 'SQLite, MySQL, PostgreSQL, schema design, index tuning, foreign key constraints',
            },
            {
                name: 'API & Protocol Design',
                level: 'Advanced',
                detail: 'RESTful architecture, JSON:API specifications, stateless session handling',
            },
        ],
    },
    {
        id: 'tooling-workflow',
        romanNumeral: 'IV',
        name: 'Tooling & Methodology',
        description:
            'Professional developer operations and visual design foundations.',
        skills: [
            {
                name: 'Vite & Vite-Plus',
                level: 'Advanced',
                detail: 'Sub-second HMR, tree-shaking, Rollup bundling, SSR builds',
            },
            {
                name: 'Git & GitHub Actions',
                level: 'Advanced',
                detail: 'Trunk-based development, automated CI/CD pipelines, semantic versioning',
            },
            {
                name: 'Figma & UI Prototyping',
                level: 'Advanced',
                detail: 'Design systems, auto-layout, typographic grids, tokens',
            },
            {
                name: 'Laravel Herd & Windows 11',
                level: 'Advanced',
                detail: 'High-performance local development, isolated PHP versions, SSL certificates',
            },
        ],
    },
    {
        id: 'visual-arts',
        romanNumeral: 'V',
        name: 'Documentary & Visual Arts',
        description:
            'Mastery of natural lighting, optic physics, composition, and archival color grading.',
        skills: [
            {
                name: 'Documentary Framing',
                level: 'Expert',
                detail: 'Street narratives, architectural symmetry, negative space, chiaroscuro',
            },
            {
                name: 'Optics & Exposure',
                level: 'Expert',
                detail: 'Sony Alpha full-frame systems, prime glass, delta natural lighting',
            },
            {
                name: 'RAW Color Science',
                level: 'Advanced',
                detail: 'Capture One Pro RAW development, Adobe Lightroom Classic archival curves',
            },
        ],
    },
];
