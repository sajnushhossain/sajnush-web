import React, { useMemo } from 'react';

interface ProjectArchitectureDiagramProps {
    title: string;
    category?: string | null;
    technologies?: string[];
    problem?: string | null;
    solution?: string | null;
    compact?: boolean;
}

interface ArchLayer {
    id: string;
    code: string;
    label: string;
    nodes: string[];
}

function classifyTechnologies(technologies: string[]): ArchLayer[] {
    const presentation: string[] = [];
    const application: string[] = [];
    const dataInfra: string[] = [];

    const presentationRe =
        /react|typescript|javascript|three\.?js|webgl|r3f|fiber|gsap|tailwind|css|scss|vite|next|vue|inertia|blade|figma|html|canvas|shader/i;
    const dataRe =
        /mysql|sqlite|postgres|postgresql|redis|mongo|database|sql|s3|storage|docker|ci\/cd|github actions|aws|cloudflare|nginx/i;

    technologies.forEach((raw) => {
        const tech = String(raw).trim();
        if (!tech) return;

        if (dataRe.test(tech)) {
            dataInfra.push(tech);
        } else if (presentationRe.test(tech)) {
            presentation.push(tech);
        } else {
            application.push(tech);
        }
    });

    const layers: ArchLayer[] = [];
    if (presentation.length > 0) {
        layers.push({
            id: 'interface',
            code: 'L01',
            label: 'Interface & Spatial Layer',
            nodes: presentation,
        });
    }
    if (application.length > 0) {
        layers.push({
            id: 'application',
            code: 'L02',
            label: 'Application & API Core',
            nodes: application,
        });
    }
    if (dataInfra.length > 0) {
        layers.push({
            id: 'persistence',
            code: 'L03',
            label: 'Persistence & Delivery',
            nodes: dataInfra,
        });
    }

    return layers;
}

export const ProjectArchitectureDiagram: React.FC<
    ProjectArchitectureDiagramProps
> = ({
    title,
    category,
    technologies = [],
    problem,
    solution,
    compact = false,
}) => {
    const layers = useMemo(
        () => classifyTechnologies(technologies),
        [technologies],
    );

    // Never fabricate a diagram if the project has no genuine technology or architecture metadata
    if (layers.length === 0 && !problem && !solution) {
        return null;
    }

    return (
        <div className="space-y-5 border border-[#22211e] bg-[#080808] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#191816] pb-3 font-mono text-[10px] tracking-[0.25em] uppercase">
                <span className="text-[#e6e1d7]">
                    System Architecture Blueprint
                </span>
                <span className="text-[#7c7972]">
                    {category ? `${category} · ` : ''}
                    {technologies.length} Verified Stack Nodes
                </span>
            </div>

            {/* Layered SVG-connected Topology derived strictly from genuine CMS technologies */}
            {layers.length > 0 && (
                <div className="space-y-3">
                    <div
                        className={`grid grid-cols-1 ${
                            layers.length === 3
                                ? 'lg:grid-cols-3'
                                : layers.length === 2
                                  ? 'md:grid-cols-2'
                                  : 'grid-cols-1'
                        } relative gap-4`}
                    >
                        {layers.map((layer, idx) => (
                            <div
                                key={layer.id}
                                className="relative space-y-3 border border-[#262522] bg-[#0e0e0d] p-4"
                            >
                                <div className="flex items-center justify-between border-b border-[#1c1b19] pb-2 font-mono text-[10px] tracking-widest uppercase">
                                    <span className="text-[#d4d0c8]">
                                        {layer.code}
                                    </span>
                                    <span className="text-muted-stone">
                                        {layer.label}
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {layer.nodes.map((node) => (
                                        <span
                                            key={node}
                                            className="border border-[#2f2e2a] bg-[#151513] px-2.5 py-1 font-mono text-[11px] text-[#ece8e1]"
                                        >
                                            {node}
                                        </span>
                                    ))}
                                </div>

                                {/* Architectural directional flow connector between tiers on desktop */}
                                {idx < layers.length - 1 && (
                                    <div
                                        aria-hidden="true"
                                        className="absolute top-1/2 -right-4 z-10 hidden w-4 -translate-y-1/2 items-center justify-center font-mono text-xs text-[#6b6862] lg:flex"
                                    >
                                        →
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Minimal SVG schematic flow line */}
                    <svg
                        viewBox="0 0 600 22"
                        className="h-5 w-full text-[#2e2d29]"
                        aria-hidden="true"
                        preserveAspectRatio="none"
                    >
                        <line
                            x1="0"
                            y1="11"
                            x2="600"
                            y2="11"
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                        />
                        <circle cx="12" cy="11" r="3" fill="#b4b0a8" />
                        <circle cx="300" cy="11" r="3" fill="#e6e1d7" />
                        <circle cx="588" cy="11" r="3" fill="#b4b0a8" />
                    </svg>
                </div>
            )}

            {/* Genuine Challenge -> Engineering Solution mapping */}
            {!compact && (problem || solution) && (
                <div className="grid grid-cols-1 gap-4 border-t border-[#191816] pt-2 md:grid-cols-2">
                    {problem && (
                        <div className="space-y-1.5 border border-[#1f1e1c] bg-[#0c0c0b] p-3.5">
                            <span className="block font-mono text-[9px] tracking-[0.25em] text-muted-stone uppercase">
                                Constraint // Observed Bottleneck
                            </span>
                            <p className="font-mono text-xs leading-relaxed text-[#a39f97]">
                                {problem}
                            </p>
                        </div>
                    )}
                    {solution && (
                        <div className="space-y-1.5 border border-[#2a2926] bg-[#0c0c0b] p-3.5">
                            <span className="block font-mono text-[9px] tracking-[0.25em] text-[#e6e1d7] uppercase">
                                Architecture // Implemented Resolution
                            </span>
                            <p className="font-mono text-xs leading-relaxed text-[#d4d0c8]">
                                {solution}
                            </p>
                        </div>
                    )}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#6b6862]">
                <span>TOPOLOGY // {title.toUpperCase()}</span>
                <span>DERIVED FROM VERIFIED CMS METADATA</span>
            </div>
        </div>
    );
};
