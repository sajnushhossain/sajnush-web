import React, { useState, useEffect } from 'react';

export const LoadingScreen: React.FC = () => {
    const [hidden, setHidden] = useState(false);
    const [removed, setRemoved] = useState(false);

    useEffect(() => {
        // Fast, smooth fade so the website is immediately accessible
        const hideTimer = setTimeout(() => {
            setHidden(true);
        }, 350);

        const removeTimer = setTimeout(() => {
            setRemoved(true);
        }, 750);

        return () => {
            clearTimeout(hideTimer);
            clearTimeout(removeTimer);
        };
    }, []);

    if (removed) return null;

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#050505] p-12 transition-opacity duration-500 ${
                hidden ? 'opacity-0' : 'opacity-100'
            }`}
        >
            <div className="flex w-full justify-between font-mono text-[10px] tracking-[0.25em] text-[#5e5b55] uppercase">
                <span>Vol. 2026</span>
                <span>Spatial Experience</span>
            </div>

            <div className="flex flex-col items-center text-center">
                <span className="mb-3 font-serif text-2xl font-normal tracking-[0.35em] text-bone md:text-3xl">
                    SAJNUSH
                </span>
                <span className="font-mono text-[11px] tracking-[0.3em] text-muted-stone uppercase">
                    The Art of Becoming
                </span>
            </div>

            <div className="flex w-full justify-between font-mono text-[10px] tracking-[0.2em] text-[#5e5b55]">
                <span>BASALT & OBSIDIAN</span>
                <span>INITIALIZED</span>
            </div>
        </div>
    );
};
