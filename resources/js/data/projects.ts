export interface Project {
    id: string;
    slug?: string;
    number: string;
    title: string;
    subtitle: string;
    category: string;
    role: string;
    year: string;
    image: string;
    summary: string;
    description: string;
    objectives?: string;
    technologies: string[];
    features: string[];
    architecture: string;
    deliverables: string[];
    liveUrl?: string | null;
    githubUrl?: string | null;
    gallery?: Array<{
        id?: number;
        image_path: string;
        caption?: string | null;
    }>;
}

export const projectsData: Project[] = [
    {
        id: 'e-commerce-platform',
        number: '01',
        title: 'E-Commerce Platform',
        subtitle: 'High-Performance Commerce & Reactive Cart Engine',
        category: 'Full-Stack Web Application',
        role: 'Lead Frontend & API Engineer',
        year: '2025–2026',
        image: '/images/projects/ecommerce-platform.jpg',
        summary:
            'A headless digital storefront architected for zero-latency cart interactions, instant catalog filtering, and PCI-compliant checkout flows.',
        description:
            'Built with React and integrated with Stripe, this enterprise storefront prioritizes instantaneous optimistic state synchronization. Catalog rendering accommodates extensive inventory collections without frame drops, backed by a resilient checkout pipeline.',
        technologies: [
            'React',
            'Stripe API',
            'Tailwind CSS',
            'TypeScript',
            'RESTful API',
            'Optimistic State',
        ],
        features: [
            'Instant client-side cart synchronization with offline fallback',
            'Faceted multi-parameter catalog exploration with zero layout shift',
            'Secure Stripe checkout workflow with idempotent payment processing',
            'Strict responsive viewports designed for extreme mobile conversion',
        ],
        architecture:
            'Decoupled state machine utilizing event-driven action dispatching, coupled with optimistic UI reconciliation to eliminate checkout friction.',
        deliverables: [
            'Core Storefront Architecture',
            'Stripe Payment Gateway Integration',
            'Responsive Design System',
            'Performance Benchmark Suite',
        ],
    },
    {
        id: 'enterprise-admin-dashboard',
        number: '02',
        title: 'Enterprise Admin Dashboard',
        subtitle: 'Mission-Critical Telemetry & Access Control System',
        category: 'Operational Infrastructure / SaaS',
        role: 'Full-Stack Software Architect',
        year: '2025',
        image: '/images/projects/enterprise-admin-dashboard.jpg',
        summary:
            'A unified control plane delivering real-time telemetry analytics, granular role-based authorization, and comprehensive database management.',
        description:
            'Engineered using React and Laravel, this administrative powerhouse replaces disparate operational tools with one cohesive cockpit. Features dynamic chart rendering, comprehensive database inspection, activity audit trails, and multi-tenant permission hierarchies.',
        technologies: [
            'React',
            'Laravel',
            'Inertia.js',
            'Tailwind CSS',
            'Chart Telemetry',
            'RBAC',
        ],
        features: [
            'Real-time operational metrics and throughput telemetry charts',
            'Fine-grained role-based access control (RBAC) matrix',
            'Direct relational database table inspection and transactional management',
            'Session security monitoring and real-time security audit trails',
        ],
        architecture:
            'Server-driven Inertia architecture providing single-page application responsiveness with native Laravel backend security and transactional integrity.',
        deliverables: [
            'Full-Stack Administrative Control Plane',
            'Telemetry & Charting Pipeline',
            'RBAC Security Middleware',
            'Database Inspector Module',
        ],
    },
    {
        id: 'dynamic-editorial-cms',
        number: '03',
        title: 'Dynamic Editorial CMS',
        subtitle: 'Publication Engine for Modern Cultural Media',
        category: 'Publication Platform / Content Management',
        role: 'Backend & Systems Architect',
        year: '2024–2025',
        image: '/images/projects/dynamic-editorial-cms.jpg',
        summary:
            'A modern publication engine crafted for editorial publications demanding typography-first layouts, rich Markdown parsing, and rapid SSR delivery.',
        description:
            'Crafted on PHP 8.4 and Tailwind CSS, this publishing engine treats typography and editorial pacing as core technical concerns. It features sophisticated Markdown parsing, hierarchical volume and taxonomy groupings, and server-side rendering for optimal indexability.',
        technologies: [
            'PHP 8.4',
            'Laravel',
            'Tailwind CSS',
            'Markdown Parser',
            'SSR',
            'Edge Caching',
        ],
        features: [
            'High-fidelity Markdown and custom editorial block compilation',
            'Hierarchical taxonomy supporting volumes, issues, and thematic series',
            'High-speed server-side caching with instant revalidation',
            'Typographically calibrated editorial reading modes',
        ],
        architecture:
            'Clean layered domain model isolating the Markdown AST compiler from presentation controllers, ensuring sub-50ms server response times.',
        deliverables: [
            'Publication Core Engine',
            'Markdown Compiler & Schema',
            'Editorial Design System',
            'Automated Feed & SEO Engine',
        ],
    },
    {
        id: 'visual-dossier-ayesha',
        number: '04',
        title: 'Visual Dossier & Portfolio Archive',
        subtitle: 'The Digital Magazine of Sajnush Hossain',
        category: 'Creative Technology / Digital Publication',
        role: 'Designer & Creative Technologist',
        year: '2026',
        image: '/images/magazine/cover/magazine-cover-front.jpg',
        summary:
            'An avant-garde digital magazine exploring the frontier where architectural logic intersects with documentary photography.',
        description:
            'The live ecosystem of sajnushhossain.info under the moniker AYESHA.SH. Constructed with magazine editorial pacing, digital volume archiving, and uncompressed 16-bit photography viewing rooms.',
        technologies: [
            'React',
            'Laravel',
            'Inertia.js',
            'Tailwind CSS',
            'High-Res Asset Pipeline',
        ],
        features: [
            'Cover-to-cover digital magazine pacing and chapter navigation',
            'RAW photograph gallery viewing with full metadata inspection',
            'Monolithic dark architectural aesthetic with editorial typography',
            'Zero-latency page transitions through Inertia',
        ],
        architecture:
            'Hybrid architectural pattern uniting static publication design with dynamic SPA interactions and optimized media streaming.',
        deliverables: [
            'Digital Magazine Interface',
            'Archival Asset Management',
            'Editorial Identity System',
            'Custom Gallery Engine',
        ],
    },
];
