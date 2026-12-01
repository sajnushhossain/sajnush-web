import React, { useState } from 'react';
import { EditorialLayout } from '../../layouts/EditorialLayout';
import {
    ExhibitionHeader,
    MuseumButton,
    ProjectExhibitCard,
} from '../../components/museum';

interface ProjectsIndexProps {
    profile?: any;
    projects?: any[];
    skillCategories?: any[];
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

export default function ProjectsIndex({
    profile,
    projects = [],
    skillCategories = [],
    skills = [],
    services = [],
    meta,
}: ProjectsIndexProps) {
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
    const [selectedTech, setSelectedTech] = useState<string>('ALL');

    const categories = [
        'ALL',
        ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean))),
    ];
    const allTechs = Array.from(
        new Set(
            projects.flatMap((p) =>
                Array.isArray(p.technologies) ? p.technologies : [],
            ),
        ),
    ).slice(0, 14);

    const filteredProjects = projects.filter((p) => {
        const matchesCat =
            selectedCategory === 'ALL' || p.category === selectedCategory;
        const matchesTech =
            selectedTech === 'ALL' ||
            (Array.isArray(p.technologies) &&
                p.technologies.includes(selectedTech));
        return matchesCat && matchesTech;
    });

    const visibleSkillCategories = skillCategories.filter(
        (cat) => (cat.skills || []).length > 0,
    );

    return (
        <EditorialLayout
            title={meta?.title || 'Developer Laboratory'}
            description={
                meta?.description ||
                profile?.developer_intro ||
                'Curated software engineering exhibits, Laravel full-stack systems, and interactive 3D web projects.'
            }
            keywords={meta?.keywords}
            ogImage={meta?.og_image || null}
            canonicalUrl={meta?.canonical_url || null}
            chapter="Exhibition Wing 03 · Developer Laboratory"
        >
            <div className="space-y-16">
                {/* Header */}
                <ExhibitionHeader
                    as="h1"
                    eyebrow="SAJNUSH — DEVELOPER · Curated Engineering Exhibits"
                    title="The Developer Laboratory"
                    description={
                        profile?.developer_intro ||
                        'Full-stack Laravel applications, React & TypeScript architectures, and interactive 3D web experiences.'
                    }
                    actions={
                        <MuseumButton href="/skills" variant="ghost">
                            Full Technical Arsenal →
                        </MuseumButton>
                    }
                />

                {/* Category Filter Tabs */}
                {categories.length > 1 && (
                    <div className="flex flex-wrap gap-2 border-b border-[#1f1e1c] pb-4">
                        {categories.map((cat) => {
                            const isCurrent = selectedCategory === cat;
                            const label =
                                cat === 'ALL'
                                    ? 'ALL EXHIBITS'
                                    : String(cat)
                                          .split('/')[0]
                                          .trim()
                                          .toUpperCase();
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`border px-4 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                                        isCurrent
                                            ? 'border-bone bg-bone font-semibold text-[#050505]'
                                            : 'border-[#22211e] bg-[#0a0a0a] text-muted-stone hover:border-[#4a4742] hover:text-bone'
                                    }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Technology Stack Filter */}
                {allTechs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                        <span className="mr-1 text-[#6b6862] uppercase">
                            Stack:
                        </span>
                        <button
                            type="button"
                            onClick={() => setSelectedTech('ALL')}
                            className={`border px-2.5 py-1 uppercase ${
                                selectedTech === 'ALL'
                                    ? 'border-[#5e5b55] bg-[#171615] text-bone'
                                    : 'border-[#22211e] text-muted-stone hover:text-white'
                            }`}
                        >
                            All Tech
                        </button>
                        {allTechs.map((tech) => (
                            <button
                                key={tech}
                                type="button"
                                onClick={() => setSelectedTech(tech)}
                                className={`border px-2.5 py-1 ${
                                    selectedTech === tech
                                        ? 'border-[#5e5b55] bg-[#171615] text-bone'
                                        : 'border-[#22211e] text-muted-stone hover:text-white'
                                }`}
                            >
                                {tech}
                            </button>
                        ))}
                    </div>
                )}

                {/* Published Project Exhibits Grid */}
                {filteredProjects.length > 0 ? (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                        {filteredProjects.map((proj, idx) => (
                            <ProjectExhibitCard
                                key={proj.id}
                                project={proj}
                                index={idx}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="museum-surface-obsidian p-12 text-center font-mono text-xs text-[#7c7972]">
                        No published development exhibits match the selected
                        filter.
                    </div>
                )}

                {/* Technology & Skill Presentation (Real CMS Categories & Skills) */}
                {(visibleSkillCategories.length > 0 || skills.length > 0) && (
                    <div className="space-y-8 border-t border-[#1d1c1a] pt-12">
                        <ExhibitionHeader
                            as="h2"
                            eyebrow="Technical Stack · Verified Subsystems"
                            title="Technologies & Engineering Competencies"
                            bordered={false}
                            actions={
                                <MuseumButton
                                    href="/skills"
                                    variant="secondary"
                                >
                                    Inspect Full Matrix →
                                </MuseumButton>
                            }
                        />
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {visibleSkillCategories.map(
                                (cat: any, idx: number) => (
                                    <div
                                        key={cat.id}
                                        className="museum-surface-obsidian space-y-4 p-6"
                                    >
                                        <div className="flex items-center justify-between border-b border-[#191816] pb-2.5 font-mono text-[10px] tracking-widest text-[#7c7972] uppercase">
                                            <span>SUBSYSTEM // 0{idx + 1}</span>
                                            <span>
                                                {(cat.skills || []).length}{' '}
                                                TOOLS
                                            </span>
                                        </div>
                                        <h3 className="font-serif text-xl text-bone">
                                            {cat.name}
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5">
                                            {(cat.skills || []).map(
                                                (skill: any) => (
                                                    <span
                                                        key={skill.id}
                                                        className="border border-titanium bg-charcoal px-2.5 py-1 font-mono text-[10px] text-[#d4d0c8]"
                                                    >
                                                        {skill.name}
                                                    </span>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>
                )}

                {/* Active Development Services */}
                {services.length > 0 && (
                    <div className="space-y-6 border-t border-[#1d1c1a] pt-12">
                        <ExhibitionHeader
                            as="h2"
                            eyebrow="Engineering Offerings"
                            title="Development & Architecture Services"
                            bordered={false}
                        />
                        <div
                            className={`grid grid-cols-1 gap-6 ${
                                services.length === 4
                                    ? 'md:grid-cols-2'
                                    : 'md:grid-cols-3'
                            }`}
                        >
                            {services.map((svc: any) => (
                                <div
                                    key={svc.id}
                                    className="museum-surface-obsidian space-y-3 p-6"
                                >
                                    <h3 className="font-serif text-xl text-bone">
                                        {svc.title}
                                    </h3>
                                    <p className="font-mono text-xs leading-relaxed text-[#96928a]">
                                        {svc.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </EditorialLayout>
    );
}
