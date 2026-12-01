import React, { useState, useEffect } from 'react';
import {
    masterTimeline,
    SCENES,
    SceneMeta,
} from '../../animations/masterTimeline';

interface AwakeningProps {
    scenes?: SceneMeta[];
    roomIndex?: number;
    profile?: any;
    settings?: any;
}

export const Awakening: React.FC<AwakeningProps> = ({
    scenes = SCENES,
    roomIndex = 1,
    profile,
    settings,
}) => {
    const [progress, setProgress] = useState(0.0);

    useEffect(() => {
        return masterTimeline.subscribe((prog) => {
            setProgress(prog);
        });
    }, []);

    const p = Math.max(0, Math.min(1, progress));
    const assemblyPercent = Math.round(p * 100);
    const titleTracking = 0.22 - p * 0.04;

    const fullName =
        profile?.full_name || settings?.author_name || 'Sajnush Hossain';
    const monogram = (settings?.site_name || 'SAJNUSH')
        .split('—')[0]
        .trim()
        .toUpperCase();
    const tagline = settings?.site_tagline || 'The Art of Becoming';
    const headline =
        profile?.headline ||
        'Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer';

    const roomLabel = String(roomIndex).padStart(2, '0');
    const labScene = scenes.find((s) => s.key === 'laboratory');
    const museumScene = scenes.find((s) => s.key === 'museum');
    const nextScene = scenes.find((s) => s.index === roomIndex + 1);

    return (
        <section
            id="scene-awakening"
            aria-label={`Room ${roomLabel}: The Awakening`}
            className="relative min-h-[125vh] w-full select-none sm:min-h-[185vh]"
        >
            {/* Sticky 100vh Exhibition Entrance */}
            <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-between overflow-hidden px-5 py-20 text-center sm:px-8">
                {/* Top Room Index & Assembly Progress */}
                <div className="flex flex-col items-center gap-2 pt-6">
                    <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-muted-stone uppercase">
                        <span>{roomLabel}</span>
                        <span>·</span>
                        <span>The Awakening</span>
                        <span>·</span>
                        <span className="font-semibold text-[#e6e1d7]">
                            {assemblyPercent}% ASSEMBLED
                        </span>
                    </div>
                    <div className="relative h-px w-24 overflow-hidden bg-[#242320]">
                        <div
                            className="absolute top-0 bottom-0 left-0 bg-bone transition-all duration-75"
                            style={{ width: `${assemblyPercent}%` }}
                        />
                    </div>
                </div>

                {/* Central Museum Monogram & Equal Dual-Identity Presentation */}
                <div className="mx-auto my-auto max-w-4xl space-y-5 sm:space-y-6">
                    <p className="font-mono text-xs tracking-[0.36em] text-[#b4b0a8] uppercase sm:text-sm">
                        {fullName}
                    </p>

                    <h1
                        className="museum-display text-5xl leading-none transition-all duration-150 sm:text-7xl md:text-8xl lg:text-9xl"
                        style={{ letterSpacing: `${titleTracking}em` }}
                    >
                        {monogram}
                    </h1>

                    <p className="mx-auto max-w-xl font-serif text-lg font-light tracking-[0.14em] text-[#dcd8d0] italic sm:text-2xl md:text-3xl">
                        {tagline}
                    </p>

                    <p className="pt-1 font-mono text-[11px] tracking-[0.2em] text-[#9c9890] uppercase sm:text-xs">
                        {headline}
                    </p>

                    {/* Equal-Weight Dual Identity Plaques */}
                    {(labScene || museumScene) && (
                        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-2.5 pt-2 text-left sm:grid-cols-2">
                            {labScene && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        masterTimeline.scrollToSceneByKey(
                                            'laboratory',
                                        )
                                    }
                                    className="group museum-surface-obsidian museum-interactive flex items-center justify-between gap-3 px-4 py-3"
                                >
                                    <div>
                                        <span className="block font-mono text-[9px] tracking-[0.26em] text-[#7c7972] uppercase">
                                            Room{' '}
                                            {String(labScene.index).padStart(
                                                2,
                                                '0',
                                            )}{' '}
                                            · Engineering
                                        </span>
                                        <span className="font-serif text-sm tracking-wider text-bone sm:text-base">
                                            SAJNUSH — DEVELOPER
                                        </span>
                                    </div>
                                    <span className="font-mono text-xs text-muted-stone group-hover:text-bone">
                                        ↓
                                    </span>
                                </button>
                            )}

                            {museumScene && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        masterTimeline.scrollToSceneByKey(
                                            'museum',
                                        )
                                    }
                                    className="group museum-surface-obsidian museum-interactive flex items-center justify-between gap-3 px-4 py-3"
                                >
                                    <div>
                                        <span className="block font-mono text-[9px] tracking-[0.26em] text-[#7c7972] uppercase">
                                            Room{' '}
                                            {String(museumScene.index).padStart(
                                                2,
                                                '0',
                                            )}{' '}
                                            · Visual Archive
                                        </span>
                                        <span className="font-serif text-sm tracking-wider text-bone sm:text-base">
                                            SAJNUSH — PHOTOGRAPHER
                                        </span>
                                    </div>
                                    <span className="font-mono text-xs text-muted-stone group-hover:text-bone">
                                        ↓
                                    </span>
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Bottom Natural Scroll Guidance */}
                <div className="flex flex-col items-center gap-3 pb-4 sm:pb-6">
                    {p < 0.85 ? (
                        <div className="flex flex-col items-center gap-2 font-mono text-[10px] tracking-[0.28em] text-[#a39f97] uppercase">
                            <span>Scroll to Assemble Monolith</span>
                            <div className="h-7 w-px bg-linear-to-b from-silver to-transparent" />
                        </div>
                    ) : nextScene ? (
                        <button
                            type="button"
                            onClick={() =>
                                masterTimeline.scrollToScene(nextScene.index)
                            }
                            className="museum-surface-obsidian museum-interactive flex flex-col items-center gap-1.5 px-5 py-2.5 font-mono text-[10px] tracking-[0.24em] text-[#d4d0c8] uppercase"
                        >
                            <span className="text-bone">
                                Sculpture Assembled
                            </span>
                            <span className="text-[9px] text-muted-stone">
                                Continue ↓ Room{' '}
                                {String(nextScene.index).padStart(2, '0')} —{' '}
                                {nextScene.title}
                            </span>
                        </button>
                    ) : (
                        <div className="font-mono text-[10px] tracking-[0.24em] text-bone uppercase">
                            Sculpture Assembled
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
