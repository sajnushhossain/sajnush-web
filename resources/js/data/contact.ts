export interface ContactChannel {
    id: string;
    label: string;
    value: string;
    href: string;
    actionText: string;
    isPrimary?: boolean;
}

export interface WorkflowStage {
    step: string;
    romanNumeral: string;
    title: string;
    description: string;
    deliverables: string[];
}

export const contactDetails = {
    name: 'Sajnush Hossain',
    brand: 'AYESHA.SH',
    location: 'Jashore, Bangladesh',
    timezone: 'UTC+06:00 (BST)',
    availability:
        'Accepting select architectural commissions, full-stack contracts, and documentary visual assignments.',
    email: 'sajnushhossain.cse@gmail.com',
    whatsapp: '+8801949387422',
    whatsappHref: 'https://wa.me/8801949387422',
    website: 'https://sajnushhossain.info/',
    channels: [
        {
            id: 'email',
            label: 'Direct Email',
            value: 'sajnushhossain.cse@gmail.com',
            href: 'mailto:sajnushhossain.cse@gmail.com',
            actionText: 'Send Inquiries',
            isPrimary: true,
        },
        {
            id: 'whatsapp',
            label: 'WhatsApp / Direct Signal',
            value: '+880 1949 387422',
            href: 'https://wa.me/8801949387422',
            actionText: 'Direct Message',
            isPrimary: true,
        },
        {
            id: 'location',
            label: 'Base Studio',
            value: 'Jashore, Bangladesh',
            href: 'https://maps.google.com/?q=Jashore,Bangladesh',
            actionText: 'Delta Coordinates',
            isPrimary: false,
        },
        {
            id: 'domain',
            label: 'Production Archive',
            value: 'sajnushhossain.info',
            href: 'https://sajnushhossain.info/',
            actionText: 'Visit Live Site',
            isPrimary: false,
        },
    ] as ContactChannel[],
    workflow: [
        {
            step: '01',
            romanNumeral: 'I',
            title: 'Discovery & System Architecture',
            description:
                'Deep requirement decomposition, user journey mapping, API contracts, database schema models, and architectural moodboarding.',
            deliverables: [
                'Technical Specification',
                'Data Flow Blueprint',
                'Visual Direction',
            ],
        },
        {
            step: '02',
            romanNumeral: 'II',
            title: 'Interactive Prototyping & Framing',
            description:
                'High-fidelity Figma interfaces, spatial layout calibration, typography pairing, and optical location scouting.',
            deliverables: [
                'Interactive Component Specs',
                'Responsive Design System',
                'Optic Plan',
            ],
        },
        {
            step: '03',
            romanNumeral: 'III',
            title: 'Engineering & Shutter Execution',
            description:
                'Strict-typed TypeScript and PHP 8.4 implementations, WebGL canvas shaders, and uncompressed 16-bit RAW capture.',
            deliverables: [
                'Production-Grade Codebase',
                'Zero-Bloat Bundle',
                'Archival Master Assets',
            ],
        },
        {
            step: '04',
            romanNumeral: 'IV',
            title: 'Polished Delivery & Archival Deployment',
            description:
                'Zero-downtime deployment, automated CI/CD pipeline verification, performance tuning, and post-delivery SLA assurance.',
            deliverables: [
                'Full Git Repository Access',
                'CI/CD Deployment',
                'Warranty Support',
            ],
        },
    ] as WorkflowStage[],
};
