export interface ProfileData {
    name: string;
    romanizedTitle: string;
    concept: string;
    brand: string;
    location: string;
    portraitUrl: string;
    roles: string[];
    experienceYears: number;
    tagline: string;
    philosophies: {
        short: string;
        quote: string;
        attribution: string;
    };
    bio: string[];
    manifesto: string[];
}

export const profileData: ProfileData = {
    name: 'Sajnush Hossain',
    romanizedTitle: 'SAJNUSH',
    concept: 'The Art of Becoming',
    brand: 'AYESHA.SH',
    location: 'Jashore, Bangladesh',
    portraitUrl: '/images/profile/sajnush-portrait.jpg',
    roles: [
        'Frontend Software Architect',
        'Documentary Photographer',
        'Full-Stack Engineer',
    ],
    experienceYears: 5,
    tagline: 'Where Logic Meets The Shutter',
    philosophies: {
        short: 'Where Logic Meets The Shutter',
        quote: 'A codebase is an architecture of logic; a photograph is an architecture of light. Both demand uncompromising focus on detail, composition, and human resonance.',
        attribution: 'Sajnush Hossain, Visual Dossier',
    },
    bio: [
        'Based in Jashore, Bangladesh, Sajnush Hossain works at the convergence of disciplined software engineering and visceral visual storytelling.',
        'Over five years of crafting production applications—spanning high-throughput e-commerce systems, enterprise telemetry dashboards, and modern publication engines—he approaches every interface with architectural restraint and typographic precision.',
        "Through the lens of his Sony Alpha kit, he documents the unvarnished poetry of human life across Bangladesh's delta quarters and the cold geometry of architectural monuments.",
    ],
    manifesto: [
        'Structure over decoration.',
        'Performance as an aesthetic obligation.',
        'Every fragment has intent; every line of code has consequence.',
    ],
};
