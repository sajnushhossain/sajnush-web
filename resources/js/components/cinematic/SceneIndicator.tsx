import React, { useState, useEffect } from 'react';
import {
    masterTimeline,
    SCENES,
    SceneMeta,
    TOTAL_SCENES,
} from '../../animations/masterTimeline';

interface SceneIndicatorProps {
    scenes?: SceneMeta[];
}

export const SceneIndicator: React.FC<SceneIndicatorProps> = ({
    scenes = SCENES,
}) => {
    const [activeScene, setActiveScene] = useState(1);
    const [progress, setProgress] = useState(0.0);

    useEffect(() => {
        return masterTimeline.subscribe((prog, scene) => {
            setProgress(prog);
            setActiveScene(scene);
        });
    }, []);

    const activeMeta = scenes.find((s) => s.index === activeScene) || scenes[0];
    const progressPercent = Math.min(
        100,
        Math.max(0, (progress / TOTAL_SCENES) * 100),
    );

    return (
        <>
            {/* Simplified Mobile Top Hairline Progress & Room Readout */}
            <div
                aria-label="Mobile exhibition progress"
                className="pointer-events-none fixed top-15.25 right-0 left-0 z-40 sm:hidden"
            >
                <div className="h-px w-full bg-[#1d1c1a]">
                    <div
                        className="h-full bg-bone transition-all duration-150 ease-out"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
                {activeMeta && (
                    <div className="flex justify-end px-4 pt-1.5">
                        <span className="border border-[#1d1c1a] bg-[#050505]/90 px-2 py-0.5 font-mono text-[9px] tracking-[0.22em] text-muted-stone uppercase">
                            <span className="text-bone">
                                {String(activeMeta.index).padStart(2, '0')}
                            </span>{' '}
                            / {String(scenes.length).padStart(2, '0')} ·{' '}
                            {activeMeta.shortTitle}
                        </span>
                    </div>
                )}
            </div>

            {/* Desktop Vertical Elevation Plaque Rail */}
            <aside
                aria-label="Exhibition chapter elevation indicator"
                className="pointer-events-auto fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-center gap-5 sm:flex md:right-8"
            >
                {/* Architectural Hairline Elevation Gauge */}
                <div className="relative h-32 w-px bg-[#21201d]">
                    <div
                        className="absolute top-0 w-full bg-bone transition-all duration-150 ease-out"
                        style={{ height: `${progressPercent}%` }}
                    />
                </div>

                {/* Chapter Index Plaques */}
                <nav className="flex flex-col items-center gap-3 font-mono text-[10px] tracking-widest text-[#6b6862]">
                    {scenes.map((scene) => {
                        const isActive = activeScene === scene.index;
                        return (
                            <button
                                key={scene.key}
                                type="button"
                                onClick={() =>
                                    masterTimeline.scrollToScene(scene.index)
                                }
                                title={`${String(scene.index).padStart(2, '0')} — ${scene.title}`}
                                aria-current={isActive ? 'step' : undefined}
                                className={`group relative flex items-center gap-1.5 px-1.5 py-1 transition-colors duration-200 focus-visible:ring-1 focus-visible:ring-bone focus-visible:outline-none ${
                                    isActive ? 'text-bone' : 'hover:text-silver'
                                }`}
                            >
                                <span
                                    className={`h-px transition-all duration-200 ${
                                        isActive
                                            ? 'w-3 bg-bone'
                                            : 'w-1.5 bg-[#383632] group-hover:bg-[#7c7972]'
                                    }`}
                                />
                                <span>
                                    {String(scene.index).padStart(2, '0')}
                                </span>
                                <span className="pointer-events-none absolute top-1/2 right-10 -translate-y-1/2 border border-[#272623] bg-[#0a0a0a] px-2.5 py-1 font-mono text-[9px] tracking-[0.22em] whitespace-nowrap text-[#e6e1d7] uppercase opacity-0 transition-opacity group-hover:opacity-100">
                                    {scene.title}
                                </span>
                            </button>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
};
