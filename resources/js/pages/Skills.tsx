import React from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { ExhibitionHeader, MuseumButton } from '../components/museum';

interface SkillsProps {
    profile?: any;
    categories?: any[];
    skills?: any[];
    services?: any[];
    meta?: {
        title?: string;
        description?: string;
        keywords?: string;
        og_image?: string | null;
        canonical_url?: string | null;
    };
}

export default function Skills({
    profile,
    categories = [],
    skills = [],
    services = [],
    meta,
}: SkillsProps) {
    // Strictly build display categories from CMS database records (zero hardcoded fallback data)
    const displayCategories =
        categories.length > 0
            ? categories.map((cat, idx) => ({
                  id: cat.slug || String(cat.id),
                  romanNumeral: idx + 1 < 10 ? `0${idx + 1}` : String(idx + 1),
                  title: cat.name,
                  philosophy:
                      cat.description ||
                      'Core engineering competencies and production architectures.',
                  skills: (cat.skills || []).map((s: any) => ({
                      id: s.id,
                      name: s.name,
                      focus:
                          s.proficiency_text ||
                          (s.proficiency
                              ? `${s.proficiency}%`
                              : 'Production Standard'),
                  })),
              }))
            : skills.length > 0
              ? [
                    {
                        id: 'core-stack',
                        romanNumeral: '01',
                        title: 'Engineering Stack',
                        philosophy:
                            'Active technical competencies registered in the portfolio system.',
                        skills: skills.map((s: any) => ({
                            id: s.id,
                            name: s.name,
                            focus:
                                s.proficiency_text ||
                                (s.proficiency
                                    ? `${s.proficiency}%`
                                    : 'Production Standard'),
                        })),
                    },
                ]
              : [];

    return (
        <EditorialLayout
            title={meta?.title || 'Technical Arsenal'}
            description={
                meta?.description ||
                profile?.developer_intro ||
                'Framework matrix, programming languages, 3D graphics tools, and engineering services.'
            }
            keywords={meta?.keywords}
            ogImage={meta?.og_image || null}
            canonicalUrl={meta?.canonical_url || null}
            chapter="Dossier Section 03 · Technical Arsenal"
        >
            <div className="space-y-16 sm:space-y-24">
                {/* Header */}
                <ExhibitionHeader
                    as="h1"
                    eyebrow="Developer Stack Matrix"
                    title="Frameworks & Computational Toolsets"
                    description={
                        profile?.developer_intro ||
                        'A rigorous architectural stack balanced between strict server-side logic and fluid client-side rendering. Every tool is selected for stability, type safety, and uncompromising user experience.'
                    }
                />

                {/* Categories Grid */}
                {displayCategories.length > 0 ? (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                        {displayCategories.map((category) => (
                            <div
                                key={category.id}
                                className="museum-surface-obsidian flex flex-col justify-between space-y-6 p-6 shadow-xl sm:p-8"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b border-[#1d1c1a] pb-3 font-mono text-xs">
                                        <span className="text-[#5e5b55]">
                                            SYSTEM // {category.romanNumeral}
                                        </span>
                                        <span className="tracking-wider text-[#7c7972] uppercase">
                                            {category.id}
                                        </span>
                                    </div>

                                    <h2 className="font-serif text-2xl text-bone">
                                        {category.title}
                                    </h2>

                                    <p className="text-xs leading-relaxed font-light text-muted-stone">
                                        {category.philosophy}
                                    </p>
                                </div>

                                {/* Skills List within Category */}
                                {category.skills.length > 0 ? (
                                    <div className="space-y-2.5 border-t border-[#1d1c1a] pt-4">
                                        {category.skills.map(
                                            (skill: any, i: number) => (
                                                <div
                                                    key={skill.id || i}
                                                    className="flex items-center justify-between border border-[#22211e] bg-basalt p-2.5 font-mono text-xs"
                                                >
                                                    <span className="text-bone">
                                                        {skill.name}
                                                    </span>
                                                    <span className="text-[10px] text-[#7c7972]">
                                                        {skill.focus}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                ) : (
                                    <div className="border-t border-[#1d1c1a] pt-4 font-mono text-[11px] text-[#5e5b55]">
                                        No skills assigned to this category yet.
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="museum-surface-obsidian space-y-2 p-10 text-center">
                        <p className="font-serif text-xl text-[#dcd8d0]">
                            Technical Arsenal Pending Publication
                        </p>
                        <p className="font-mono text-xs text-[#7c7972]">
                            Skill categories and proficiencies configured in the
                            Control Room will appear here automatically.
                        </p>
                    </div>
                )}

                {/* Active Development Services */}
                {services.length > 0 && (
                    <div className="space-y-8 border-t border-[#1d1c1a] pt-16">
                        <ExhibitionHeader
                            as="h2"
                            eyebrow="Engineering Capabilities"
                            title="Development Services & Deliverables"
                            bordered={false}
                        />

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {services.map((service: any) => (
                                <div
                                    key={service.id}
                                    className="museum-surface-obsidian flex flex-col justify-between space-y-4 p-6"
                                >
                                    <div className="space-y-2">
                                        <span className="font-mono text-[10px] tracking-widest text-[#5e5b55] uppercase">
                                            {service.category || 'Engineering'}
                                        </span>
                                        <h3 className="font-serif text-xl text-bone">
                                            {service.title}
                                        </h3>
                                        <p className="font-mono text-xs leading-relaxed text-muted-stone">
                                            {service.description}
                                        </p>
                                    </div>

                                    {Array.isArray(service.deliverables) &&
                                        service.deliverables.length > 0 && (
                                            <ul className="space-y-1.5 border-t border-[#1d1c1a] pt-4 font-mono text-[11px] text-[#a39f97]">
                                                {service.deliverables.map(
                                                    (
                                                        item: string,
                                                        idx: number,
                                                    ) => (
                                                        <li
                                                            key={idx}
                                                            className="flex items-start gap-2"
                                                        >
                                                            <span className="text-[#d4d0c8]">
                                                                —
                                                            </span>
                                                            <span>{item}</span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Footer Call to Action */}
                <div className="museum-surface-stone flex flex-col items-center justify-between gap-6 p-8 sm:flex-row sm:p-12">
                    <div className="space-y-2 text-center sm:text-left">
                        <h3 className="font-serif text-xl text-bone sm:text-2xl">
                            Review Engineering Architecture
                        </h3>
                        <p className="font-mono text-xs text-muted-stone">
                            View production projects implementing this technical
                            stack.
                        </p>
                    </div>
                    <div>
                        <MuseumButton href="/projects" variant="primary">
                            View Projects →
                        </MuseumButton>
                    </div>
                </div>
            </div>
        </EditorialLayout>
    );
}
