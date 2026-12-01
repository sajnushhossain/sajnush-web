import React from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { ExhibitionHeader, MuseumButton } from '../components/museum';

interface WorkflowProps {
    steps?: any[];
    meta?: {
        title?: string;
        description?: string;
        keywords?: string;
        og_image?: string | null;
        canonical_url?: string | null;
    };
}

export default function Workflow({ steps = [], meta }: WorkflowProps) {
    // Strictly render workflow stages from CMS database (zero hardcoded fallbacks)
    const displayStages = steps.map((s) => ({
        id: s.id,
        num: s.step_number < 10 ? `0${s.step_number}` : String(s.step_number),
        title: s.title,
        category:
            s.subtitle ||
            `Phase ${s.step_number < 10 ? `0${s.step_number}` : s.step_number}`,
        summary: s.description,
        details: Array.isArray(s.deliverables) ? s.deliverables : [],
    }));

    return (
        <EditorialLayout
            title={meta?.title || 'Production Methodology'}
            description={
                meta?.description ||
                'Structured engineering and photographic production methodology: Discovery, Prototyping, Execution, and Master Verification.'
            }
            keywords={meta?.keywords}
            ogImage={meta?.og_image || null}
            canonicalUrl={meta?.canonical_url || null}
            chapter="Dossier Section 05 · Methodology"
        >
            <div className="space-y-16 sm:space-y-24">
                {/* Header */}
                <ExhibitionHeader
                    as="h1"
                    eyebrow="Engineering & Photographic Methodology"
                    title="Creative & Engineering Protocol"
                    description="A disciplined, repeatable methodology applying architectural precision to both software codebases and optical visual storytelling. Nothing is arbitrary; every detail is intentional."
                />

                {/* Stages Vertical Flow */}
                {displayStages.length > 0 ? (
                    <div className="space-y-12">
                        {displayStages.map((stage) => (
                            <div
                                key={stage.id || stage.num}
                                className="museum-surface-obsidian relative space-y-6 overflow-hidden p-6 shadow-2xl sm:p-10"
                            >
                                <div className="pointer-events-none absolute top-0 right-0 p-8 font-serif text-7xl font-bold text-concrete select-none sm:text-8xl">
                                    {stage.num}
                                </div>

                                <div className="relative z-10 space-y-2">
                                    <div className="flex items-center gap-3 font-mono text-xs text-[#5e5b55] uppercase">
                                        <span>PHASE // {stage.num}</span>
                                        <span>·</span>
                                        <span className="text-[#a39f97]">
                                            {stage.category}
                                        </span>
                                    </div>
                                    <h2 className="font-serif text-2xl text-bone sm:text-3xl">
                                        {stage.title}
                                    </h2>
                                    <p className="max-w-2xl font-mono text-xs leading-relaxed text-muted-stone sm:text-sm">
                                        {stage.summary}
                                    </p>
                                </div>

                                {stage.details.length > 0 && (
                                    <div className="relative z-10 grid grid-cols-1 gap-4 border-t border-[#1d1c1a] pt-6 sm:grid-cols-2">
                                        {stage.details.map(
                                            (detail: string, i: number) => (
                                                <div
                                                    key={i}
                                                    className="flex items-start gap-3 border border-[#22211e] bg-basalt p-3"
                                                >
                                                    <span className="font-mono text-xs text-bone">
                                                        —
                                                    </span>
                                                    <span className="font-mono text-xs leading-relaxed text-[#dcd8d0]">
                                                        {detail}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="museum-surface-obsidian space-y-2 p-10 text-center">
                        <p className="font-serif text-xl text-[#dcd8d0]">
                            Workflow Stages Pending Configuration
                        </p>
                        <p className="font-mono text-xs text-[#7c7972]">
                            Production phases authored in the Control Room will
                            appear here automatically.
                        </p>
                    </div>
                )}

                {/* Footer CTA */}
                <div className="museum-surface-stone flex flex-col items-center justify-between gap-6 p-8 sm:flex-row sm:p-12">
                    <div className="space-y-2 text-center sm:text-left">
                        <h3 className="font-serif text-xl text-bone sm:text-2xl">
                            Initiate a Production Engagement
                        </h3>
                        <p className="font-mono text-xs text-muted-stone">
                            Open a communication channel to discuss development
                            architectures or photographic essays.
                        </p>
                    </div>
                    <div>
                        <MuseumButton href="/contact" variant="primary">
                            Open Contact →
                        </MuseumButton>
                    </div>
                </div>
            </div>
        </EditorialLayout>
    );
}
