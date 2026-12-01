import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Project } from '../../data/projects';
import { LazyGalleryImage } from '../interface/LazyGalleryImage';
import { ProjectArchitectureDiagram } from '../interface/ProjectArchitectureDiagram';
import { getSafeExternalUrl } from '../../lib/safeUrl';
import { ExhibitionHeader, MuseumButton, ProjectExhibitCard } from '../museum';

interface CreationProps {
    roomIndex?: number;
    onSelectProject: (project: Project) => void;
    profile?: any;
    projects?: any[];
    heroProject?: any;
    skillCategories?: any[];
    skills?: any[];
    services?: any[];
}

export const Creation: React.FC<CreationProps> = ({
    roomIndex = 3,
    onSelectProject,
    profile,
    projects = [],
    heroProject,
    skillCategories = [],
    skills = [],
    services = [],
}) => {
    const roomLabel = String(roomIndex).padStart(2, '0');
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
    const [inspectedId, setInspectedId] = useState<number | null>(
        heroProject?.id ?? projects[0]?.id ?? null,
    );

    // Build CMS-driven Technical Arsenal subsystems inside the Developer Laboratory
    const techSubsystems = useMemo(() => {
        if (skillCategories.length > 0) {
            return skillCategories
                .filter((cat) => (cat.skills || []).length > 0)
                .map((cat, idx) => ({
                    id: cat.slug || String(cat.id),
                    code: String(idx + 1).padStart(2, '0'),
                    name: cat.name,
                    description: cat.description || '',
                    skills: (cat.skills || []).map((s: any) => ({
                        id: s.id,
                        name: s.name,
                        level: s.is_featured ? 'Core Mastery' : 'Production',
                        detail: s.proficiency_text || s.category || '',
                    })),
                }));
        }
        if (skills.length > 0) {
            const grouped = new Map<string, any[]>();
            skills.forEach((s) => {
                const key =
                    s.skill_category?.name || s.category || 'Engineering';
                if (!grouped.has(key)) grouped.set(key, []);
                grouped.get(key)!.push(s);
            });
            return Array.from(grouped.entries()).map(([name, list], idx) => ({
                id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                code: String(idx + 1).padStart(2, '0'),
                name,
                description: '',
                skills: list.map((s) => ({
                    id: s.id,
                    name: s.name,
                    level: s.is_featured ? 'Core Mastery' : 'Production',
                    detail: s.proficiency_text || name,
                })),
            }));
        }
        return [];
    }, [skillCategories, skills]);

    const [activeSkillTab, setActiveSkillTab] = useState<string>(
        techSubsystems[0]?.id || '',
    );
    const currentSubsystem =
        techSubsystems.find((sub) => sub.id === activeSkillTab) ||
        techSubsystems[0] ||
        null;

    const developerIntro =
        profile?.developer_intro ||
        'Laravel full-stack developer building scalable web applications, REST APIs, and custom CMS platforms — alongside interactive 3D websites powered by Three.js, React Three Fiber, and WebGL.';

    const categories = useMemo(
        () => [
            'ALL',
            ...Array.from(
                new Set(projects.map((p) => p.category).filter(Boolean)),
            ),
        ],
        [projects],
    );

    const filteredProjects = useMemo(
        () =>
            selectedCategory === 'ALL'
                ? projects
                : projects.filter((p) => p.category === selectedCategory),
        [projects, selectedCategory],
    );

    const activeProject =
        filteredProjects.find((p) => p.id === inspectedId) ||
        filteredProjects[0] ||
        null;

    const normalizeForViewer = (proj: any): Project => ({
        id: proj.slug || String(proj.id),
        slug: proj.slug || String(proj.id),
        number: proj.sort_order
            ? String(proj.sort_order).padStart(2, '0')
            : '01',
        title: proj.title,
        subtitle: proj.role || proj.category || '',
        category: proj.category || '',
        role: proj.role || '',
        year: proj.created_at ? String(proj.created_at).slice(0, 4) : '',
        summary: proj.description,
        description: proj.case_study || proj.description,
        objectives: proj.objectives || '',
        architecture: proj.solution || proj.description,
        features: [
            proj.problem ? `Challenge: ${proj.problem}` : null,
            proj.solution ? `Architecture: ${proj.solution}` : null,
            proj.client ? `Client: ${proj.client}` : null,
        ].filter(Boolean) as string[],
        deliverables: Array.isArray(proj.technologies) ? proj.technologies : [],
        technologies: Array.isArray(proj.technologies) ? proj.technologies : [],
        image: proj.image || '',
        liveUrl: proj.url || null,
        githubUrl: proj.github_url || null,
        gallery: Array.isArray(proj.images) ? proj.images : [],
    });

    return (
        <section
            id="scene-laboratory"
            aria-label={`Room ${roomLabel}: The Developer Laboratory`}
            className="relative flex min-h-screen w-full flex-col justify-center border-t border-[#161514] px-5 py-20 sm:min-h-[155vh] sm:px-8 sm:py-28 md:px-16"
        >
            <div className="mx-auto w-full max-w-7xl space-y-14 sm:space-y-16">
                {/* Developer Laboratory Header */}
                <ExhibitionHeader
                    eyebrow={`${roomLabel} // The Developer Laboratory · SAJNUSH — DEVELOPER`}
                    title="Laravel Full-Stack Developer & 3D Web Creator"
                    description={developerIntro}
                    actions={
                        <>
                            <MuseumButton href="/projects" variant="primary">
                                All Case Studies ({projects.length}) →
                            </MuseumButton>
                            <MuseumButton href="/skills" variant="ghost">
                                Technical Arsenal
                            </MuseumButton>
                        </>
                    }
                />

                {/* Core Engineering Pillars (Pure Obsidian & Bone Palette) */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="museum-surface-obsidian museum-interactive space-y-3 p-6">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.25em] uppercase">
                            <span className="text-[#e6e1d7]">
                                01 // LARAVEL FULL-STACK
                            </span>
                            <span className="text-[#7c7972]">
                                END-TO-END SYSTEMS
                            </span>
                        </div>
                        <h3 className="font-serif text-xl text-bone sm:text-2xl">
                            Scalable Laravel &amp; React Applications
                        </h3>
                        <p className="font-mono text-xs leading-relaxed text-[#9c9890]">
                            Production backends and full-stack platforms
                            engineered with Laravel 13, PHP 8.4, Inertia.js,
                            React, TypeScript, MySQL/SQLite, role-based admin
                            dashboards, REST APIs, and automated Pest tests.
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {[
                                'Laravel 13',
                                'PHP 8.4',
                                'Inertia.js',
                                'React & TypeScript',
                                'REST APIs',
                                'MySQL / SQLite',
                            ].map((tag) => (
                                <span
                                    key={tag}
                                    className="border border-[#2a2926] bg-[#121211] px-2 py-0.5 font-mono text-[10px] text-[#d4d0c8]"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="museum-surface-obsidian museum-interactive space-y-3 p-6">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.25em] uppercase">
                            <span className="text-[#e6e1d7]">
                                02 // 3D WEBSITES &amp; WEBGL
                            </span>
                            <span className="text-[#7c7972]">
                                SPATIAL EXPERIENCES
                            </span>
                        </div>
                        <h3 className="font-serif text-xl text-bone sm:text-2xl">
                            Interactive 3D Websites &amp; Motion
                        </h3>
                        <p className="font-mono text-xs leading-relaxed text-[#9c9890]">
                            Immersive 3D websites, interactive product
                            showcases, and scroll-driven WebGL worlds built with
                            Three.js, React Three Fiber, custom studio lighting,
                            and GSAP — tuned for smooth 60fps desktop and mobile
                            playback.
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {[
                                'Three.js',
                                'React Three Fiber',
                                'WebGL',
                                'GSAP ScrollTrigger',
                                '3D Showcases',
                                '60fps Tuning',
                            ].map((tag) => (
                                <span
                                    key={tag}
                                    className="border border-[#2a2926] bg-[#121211] px-2 py-0.5 font-mono text-[10px] text-[#d4d0c8]"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Interactive Project Laboratory & Architecture Inspector */}
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1e1c] pb-4">
                        <div className="font-mono text-[10px] tracking-[0.3em] text-muted-stone uppercase">
                            Interactive Project Laboratory · Select Any Build to
                            Inspect Architecture
                        </div>
                        {categories.length > 1 && (
                            <div className="flex flex-wrap gap-1.5">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`border px-3 py-1 font-mono text-[10px] tracking-wider uppercase transition-colors ${
                                            selectedCategory === cat
                                                ? 'border-bone bg-bone font-semibold text-[#050505]'
                                                : 'border-[#242320] bg-[#0a0a0a]/90 text-muted-stone hover:border-[#4b4944] hover:text-white'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Active Project Architecture Blueprint Workbench */}
                    {activeProject && (
                        <div className="museum-surface-stone space-y-6 p-5 shadow-2xl sm:p-8">
                            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                                <div className="space-y-4 lg:col-span-5">
                                    {activeProject.image && (
                                        <div className="relative aspect-16/10 w-full overflow-hidden border border-[#201f1d] bg-[#0c0c0b]">
                                            <LazyGalleryImage
                                                src={activeProject.image}
                                                alt={activeProject.title}
                                                className="h-full w-full object-cover object-center contrast-[1.06] filter"
                                            />
                                        </div>
                                    )}
                                    <div className="flex flex-wrap gap-2">
                                        <Link
                                            href={`/projects/${activeProject.slug}`}
                                            className="bg-bone px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#050505] uppercase transition-colors hover:bg-white"
                                        >
                                            Full Case Study →
                                        </Link>
                                        {getSafeExternalUrl(
                                            activeProject.url,
                                        ) && (
                                            <a
                                                href={getSafeExternalUrl(
                                                    activeProject.url,
                                                )!}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="border border-[#3a3834] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#e6e1d7] uppercase transition-colors hover:border-white hover:text-white"
                                            >
                                                Live Build ↗
                                            </a>
                                        )}
                                        {getSafeExternalUrl(
                                            activeProject.github_url,
                                        ) && (
                                            <a
                                                href={getSafeExternalUrl(
                                                    activeProject.github_url,
                                                )!}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="border border-[#2a2926] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#b4b0a8] uppercase transition-colors hover:border-[#5e5b55] hover:text-white"
                                            >
                                                GitHub ↗
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-4 lg:col-span-7">
                                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-widest text-muted-stone uppercase">
                                        <span className="text-[#e6e1d7]">
                                            ACTIVE SPECIMEN
                                        </span>
                                        <span>·</span>
                                        <span>{activeProject.category}</span>
                                        {activeProject.role && (
                                            <>
                                                <span>·</span>
                                                <span>
                                                    {activeProject.role}
                                                </span>
                                            </>
                                        )}
                                    </div>

                                    <h3 className="font-serif text-2xl text-bone sm:text-3xl">
                                        {activeProject.title}
                                    </h3>

                                    <p className="font-mono text-xs leading-relaxed text-[#a39f97] sm:text-sm">
                                        {activeProject.case_study ||
                                            activeProject.description}
                                    </p>

                                    {activeProject.objectives && (
                                        <div className="space-y-1 border-l-2 border-[#4a4742] bg-[#0d0d0c] p-3.5">
                                            <span className="block font-mono text-[9px] tracking-[0.25em] text-muted-stone uppercase">
                                                Project Objectives
                                            </span>
                                            <p className="font-mono text-xs leading-relaxed whitespace-pre-line text-[#d4d0c8]">
                                                {activeProject.objectives}
                                            </p>
                                        </div>
                                    )}

                                    <ProjectArchitectureDiagram
                                        title={activeProject.title}
                                        category={activeProject.category}
                                        technologies={
                                            Array.isArray(
                                                activeProject.technologies,
                                            )
                                                ? activeProject.technologies
                                                : []
                                        }
                                        problem={activeProject.problem}
                                        solution={activeProject.solution}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Project Cards Grid (Reusable Museum Exhibit Cards) */}
                    {filteredProjects.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredProjects
                                .slice(0, 6)
                                .map((proj: any, idx: number) => (
                                    <ProjectExhibitCard
                                        key={proj.id}
                                        project={proj}
                                        index={idx}
                                        active={activeProject?.id === proj.id}
                                        onSelect={() => setInspectedId(proj.id)}
                                        onQuickView={() =>
                                            onSelectProject(
                                                normalizeForViewer(proj),
                                            )
                                        }
                                    />
                                ))}
                        </div>
                    ) : (
                        <div className="border border-[#201f1d] bg-[#0a0a0a]/90 p-10 text-center font-mono text-xs text-[#7c7972]">
                            No published development projects are currently
                            active in this category.
                        </div>
                    )}
                </div>

                {/* Integrated Technical Arsenal Matrix (Real CMS Skills & Categories) */}
                {techSubsystems.length > 0 && currentSubsystem && (
                    <div className="space-y-5 border-t border-[#1f1e1c] pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-1">
                                <span className="museum-eyebrow block">
                                    Engineering Matrix · CMS Technical Stack
                                </span>
                                <h3 className="font-serif text-2xl text-bone sm:text-3xl">
                                    Verified Technologies &amp; Subsystems
                                </h3>
                            </div>
                            <MuseumButton href="/skills" variant="ghost">
                                Full Technical Arsenal →
                            </MuseumButton>
                        </div>

                        <div className="flex flex-wrap gap-2 border-b border-[#1f1e1c] pb-4">
                            {techSubsystems.map((sub) => {
                                const isCurrent =
                                    sub.id === currentSubsystem.id;
                                return (
                                    <button
                                        key={sub.id}
                                        type="button"
                                        onClick={() =>
                                            setActiveSkillTab(sub.id)
                                        }
                                        className={`border px-3.5 py-2 font-mono text-[11px] tracking-wider uppercase transition-colors ${
                                            isCurrent
                                                ? 'border-bone bg-bone font-semibold text-[#050505]'
                                                : 'border-[#22211e] bg-[#0a0a0a] text-muted-stone hover:border-[#4a4742] hover:text-bone'
                                        }`}
                                    >
                                        <span className="mr-1.5 opacity-60">
                                            {sub.code}.
                                        </span>
                                        {sub.name}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="museum-surface-obsidian space-y-5 p-5 sm:p-7">
                            <div className="flex flex-col justify-between gap-2 border-b border-[#191816] pb-3.5 sm:flex-row sm:items-baseline">
                                <h4 className="font-serif text-xl text-bone">
                                    {currentSubsystem.name}
                                </h4>
                                {currentSubsystem.description && (
                                    <p className="max-w-xl font-mono text-xs text-muted-stone">
                                        {currentSubsystem.description}
                                    </p>
                                )}
                            </div>
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                                {currentSubsystem.skills.map((skill: any) => (
                                    <div
                                        key={skill.id}
                                        className="space-y-1.5 border border-[#22211e] bg-[#10100f] p-3.5 transition-colors hover:border-[#44413c]"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-serif text-base text-bone">
                                                {skill.name}
                                            </span>
                                            <span className="shrink-0 border border-[#2b2a27] bg-[#171615] px-2 py-0.5 font-mono text-[9px] tracking-widest text-silver uppercase">
                                                {skill.level}
                                            </span>
                                        </div>
                                        {skill.detail && (
                                            <p className="font-mono text-[11px] text-muted-stone">
                                                {skill.detail}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Development Services Showcase (Active CMS Services) */}
                {services.length > 0 && (
                    <div className="space-y-4 border-t border-[#1f1e1c] pt-4">
                        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.3em] text-[#827e76] uppercase">
                            <span>
                                Development &amp; Architectural Services
                            </span>
                            <span>{services.length} Active Capabilities</span>
                        </div>
                        <div
                            className={`grid grid-cols-1 gap-5 ${
                                services.length === 4
                                    ? 'md:grid-cols-2'
                                    : 'md:grid-cols-3'
                            }`}
                        >
                            {services.map((svc: any, idx: number) => (
                                <div
                                    key={svc.id}
                                    className="museum-surface-obsidian museum-interactive space-y-3 p-6"
                                >
                                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#6b6862]">
                                        <span>CAPABILITY // 0{idx + 1}</span>
                                        {svc.subtitle && (
                                            <span className="truncate text-[#9c9890]">
                                                {svc.subtitle}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="font-serif text-xl text-bone">
                                        {svc.title}
                                    </h3>
                                    <p className="font-mono text-xs leading-relaxed text-[#96928a]">
                                        {svc.description}
                                    </p>
                                    {Array.isArray(svc.deliverables) &&
                                        svc.deliverables.length > 0 && (
                                            <ul className="space-y-1.5 border-t border-[#191816] pt-3 font-mono text-[11px] text-[#b4b0a8]">
                                                {svc.deliverables
                                                    .slice(0, 4)
                                                    .map(
                                                        (
                                                            del: string,
                                                            i: number,
                                                        ) => (
                                                            <li
                                                                key={i}
                                                                className="flex items-start gap-2"
                                                            >
                                                                <span className="text-[#5e5b55]">
                                                                    —
                                                                </span>
                                                                <span>
                                                                    {del}
                                                                </span>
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
            </div>
        </section>
    );
};
