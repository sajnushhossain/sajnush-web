import React, { useState, useMemo } from 'react';
import { ExhibitionHeader, MuseumButton } from '../museum';

interface StructureProps {
    skillCategories?: any[];
    skills?: any[];
}

export const Structure: React.FC<StructureProps> = ({
    skillCategories = [],
    skills = [],
}) => {
    const categories = useMemo(() => {
        if (skillCategories.length > 0) {
            return skillCategories
                .filter((cat) => (cat.skills || []).length > 0)
                .map((cat, idx) => ({
                    id: cat.slug || String(cat.id),
                    romanNumeral:
                        ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][
                            idx
                        ] || `0${idx + 1}`,
                    name: cat.name,
                    description:
                        cat.description ||
                        'Core engineering systems, production patterns, and technical standards.',
                    skills: (cat.skills || []).map((s: any) => ({
                        id: s.id,
                        name: s.name,
                        level: s.is_featured ? 'Core Mastery' : 'Production',
                        detail:
                            s.proficiency_text ||
                            s.category ||
                            'Verified Production Stack',
                    })),
                }));
        }

        // Group flat skills by category name if SkillCategory rows haven't been attached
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
                romanNumeral:
                    ['I', 'II', 'III', 'IV', 'V', 'VI'][idx] || `0${idx + 1}`,
                name,
                description:
                    'Disciplined technical competencies and architectural toolsets.',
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

    const [selectedCategory, setSelectedCategory] = useState<string>(
        categories[0]?.id || '',
    );

    const activeCat =
        categories.find((c) => c.id === selectedCategory) || categories[0];

    return (
        <section
            id="scene-structure"
            aria-label="Scene IV: Technical Arsenal"
            className="relative flex min-h-[140vh] w-full flex-col justify-center px-6 py-24 md:px-16"
        >
            <div className="mx-auto w-full max-w-6xl space-y-10">
                <ExhibitionHeader
                    as="h2"
                    eyebrow="Chapter IV · Technical Arsenal"
                    title="The Engineering Matrix"
                    description="Live CMS-synced computational stack, languages, backend architectures, and frontend tooling."
                    actions={
                        <MuseumButton href="/skills" variant="ghost">
                            Full Stack Matrix →
                        </MuseumButton>
                    }
                />

                {categories.length > 0 && activeCat ? (
                    <>
                        {/* Category Navigation Tabs */}
                        <div className="flex flex-wrap gap-2 border-b border-[#1d1c1a] pb-4">
                            {categories.map((cat) => {
                                const isCurrent = cat.id === activeCat.id;
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedCategory(cat.id)
                                        }
                                        className={`border px-4 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                                            isCurrent
                                                ? 'border-[#4a4742] bg-concrete text-bone'
                                                : 'border-[#22211e] bg-obsidian text-[#7c7972] hover:border-[#3a3834] hover:text-silver'
                                        }`}
                                    >
                                        <span className="mr-2 text-[#5e5b55]">
                                            {cat.romanNumeral}.
                                        </span>
                                        <span>{cat.name}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Active Category Display Grid */}
                        <div className="museum-surface-obsidian space-y-8 p-6 shadow-2xl sm:p-10">
                            <div className="flex flex-col justify-between gap-3 border-b border-[#1d1c1a] pb-4 sm:flex-row sm:items-baseline">
                                <div>
                                    <span className="font-mono text-[10px] text-[#7c7972] uppercase">
                                        Subsystem // {activeCat.romanNumeral}
                                    </span>
                                    <h3 className="mt-0.5 font-serif text-2xl text-bone">
                                        {activeCat.name}
                                    </h3>
                                </div>
                                <p className="max-w-md font-mono text-xs leading-relaxed text-muted-stone">
                                    {activeCat.description}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                                {activeCat.skills.map((skill: any) => (
                                    <div
                                        key={skill.id}
                                        className="flex flex-col justify-between gap-2.5 border border-[#22211e] bg-charcoal p-4 transition-colors hover:border-[#3a3834]"
                                    >
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-serif text-base text-bone">
                                                {skill.name}
                                            </h4>
                                            <span className="border border-titanium bg-concrete px-2 py-0.5 font-mono text-[10px] tracking-widest text-[#d4d0c8] uppercase">
                                                {skill.level}
                                            </span>
                                        </div>
                                        <p className="font-mono text-xs leading-relaxed text-muted-stone">
                                            {skill.detail}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="museum-surface-obsidian p-10 text-center font-mono text-xs text-[#7c7972]">
                        Technical skills matrix is managed via the Control Room.
                    </div>
                )}
            </div>
        </section>
    );
};
