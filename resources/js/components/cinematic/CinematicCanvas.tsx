import React, {
    Suspense,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FragmentSystem } from './FragmentSystem';
import { CameraController } from './CameraController';
import { LightingRig } from './LightingRig';
import { masterTimeline } from '../../animations/masterTimeline';
import {
    DEFAULT_LIVING_ARCHITECTURE_CONFIG,
    LivingArchitectureConfig,
    detectEffectiveQuality,
} from '../../animations/livingArchitectureConfig';

interface CinematicCanvasProps {
    className?: string;
    config?: LivingArchitectureConfig;
}

let cachedWebGLSupport: boolean | null = null;

/**
 * Probes WebGL availability once per browser session and immediately releases
 * the temporary probe context via WEBGL_lose_context to avoid leaking contexts
 * on iOS/mobile browsers or across Inertia route transitions.
 */
function detectWebGLSupport(): boolean {
    if (cachedWebGLSupport !== null) return cachedWebGLSupport;
    if (typeof document === 'undefined') return true;

    try {
        const probe = document.createElement('canvas');
        const ctx = (probe.getContext('webgl2') ||
            probe.getContext('webgl')) as
            | WebGL2RenderingContext
            | WebGLRenderingContext
            | null;

        if (!ctx) {
            cachedWebGLSupport = false;
            return false;
        }

        const loseExt = ctx.getExtension('WEBGL_lose_context');
        loseExt?.loseContext();
        cachedWebGLSupport = true;
        return true;
    } catch {
        cachedWebGLSupport = false;
        return false;
    }
}

/**
 * Manages WebGL context-loss recovery, unmount-only render list disposal,
 * and on-demand frame invalidation when reduced-motion or static float mode is active.
 */
const WebGLLifecycleGuard: React.FC<{
    demandMode: boolean;
    allowPointerParallax: boolean;
    onContextLost: () => void;
    onContextRestored: () => void;
}> = ({
    demandMode,
    allowPointerParallax,
    onContextLost,
    onContextRestored,
}) => {
    const { gl, invalidate, size } = useThree();

    useEffect(() => {
        const dom = gl.domElement;
        const handleLost = (e: Event) => {
            e.preventDefault();
            onContextLost();
        };
        const handleRestored = () => {
            onContextRestored();
            invalidate();
        };

        dom.addEventListener('webglcontextlost', handleLost, false);
        dom.addEventListener('webglcontextrestored', handleRestored, false);

        return () => {
            dom.removeEventListener('webglcontextlost', handleLost, false);
            dom.removeEventListener(
                'webglcontextrestored',
                handleRestored,
                false,
            );
        };
    }, [gl, invalidate, onContextLost, onContextRestored]);

    // Dispose renderer renderLists strictly on Canvas unmount (never on resize)
    useEffect(() => {
        return () => {
            gl.renderLists.dispose();
        };
    }, [gl]);

    // When frameloop="demand", render strictly on scroll, resize, or fine-pointer movement
    useEffect(() => {
        if (!demandMode) return;
        invalidate();

        const unsubscribeScroll = masterTimeline.subscribe(() => {
            invalidate();
        });

        let removePointerListener: (() => void) | null = null;
        if (
            allowPointerParallax &&
            typeof window !== 'undefined' &&
            window.matchMedia('(pointer: fine)').matches
        ) {
            const onPointerMove = () => invalidate();
            window.addEventListener('mousemove', onPointerMove, {
                passive: true,
            });
            removePointerListener = () =>
                window.removeEventListener('mousemove', onPointerMove);
        }

        return () => {
            unsubscribeScroll();
            removePointerListener?.();
        };
    }, [demandMode, allowPointerParallax, invalidate, size.width, size.height]);

    return null;
};

const ArchitecturalStoneFallback: React.FC<{ className?: string }> = ({
    className = '',
}) => (
    <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050505] ${className}`}
    >
        <div
            className="absolute inset-0 opacity-65"
            style={{
                background:
                    'radial-gradient(ellipse 68% 46% at 50% 18%, rgba(255,248,236,0.08) 0%, rgba(18,18,17,0.35) 45%, rgba(5,5,5,1) 100%)',
            }}
        />
        <div className="absolute inset-x-0 top-[14%] mx-auto h-[56vh] w-70 border border-[#1d1c1a] bg-linear-to-b from-[#0e0e0d]/70 via-[#080808]/60 to-transparent sm:w-95" />
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-linear-to-b from-transparent via-titanium/70 to-transparent" />
    </div>
);

export const CinematicCanvas: React.FC<CinematicCanvasProps> = ({
    className = '',
    config = DEFAULT_LIVING_ARCHITECTURE_CONFIG,
}) => {
    const [reducedMotion, setReducedMotion] = useState(() =>
        typeof window !== 'undefined'
            ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false,
    );
    const [viewportWidth, setViewportWidth] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth : 1280,
    );
    const [tabHidden, setTabHidden] = useState(() =>
        typeof document !== 'undefined' ? document.hidden : false,
    );
    const [contextLost, setContextLost] = useState(false);
    const [webglSupported, setWebglSupported] = useState(() =>
        detectWebGLSupport(),
    );

    const handleContextLost = useCallback(() => setContextLost(true), []);
    const handleContextRestored = useCallback(() => setContextLost(false), []);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReducedMotion(mq.matches);
        const onMotionChange = (e: MediaQueryListEvent) =>
            setReducedMotion(e.matches);
        mq.addEventListener('change', onMotionChange);

        let resizeRaf: number | null = null;
        const onResize = () => {
            if (resizeRaf !== null) return;
            resizeRaf = window.requestAnimationFrame(() => {
                resizeRaf = null;
                const nextWidth = window.innerWidth;
                setViewportWidth((prev) =>
                    prev === nextWidth ? prev : nextWidth,
                );
            });
        };
        window.addEventListener('resize', onResize, { passive: true });
        window.addEventListener('orientationchange', onResize, {
            passive: true,
        });

        const onVisibilityChange = () => setTabHidden(document.hidden);
        document.addEventListener('visibilitychange', onVisibilityChange);

        setWebglSupported(detectWebGLSupport());

        return () => {
            if (resizeRaf !== null) {
                window.cancelAnimationFrame(resizeRaf);
            }
            mq.removeEventListener('change', onMotionChange);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('orientationchange', onResize);
            document.removeEventListener(
                'visibilitychange',
                onVisibilityChange,
            );
        };
    }, []);

    const hardwareConcurrency = useMemo(() => {
        if (typeof navigator === 'undefined') return 4;
        return navigator.hardwareConcurrency || 4;
    }, []);

    const effectiveReducedMotion =
        config.reducedMotionMode === 'force_minimal_3d' ? true : reducedMotion;

    const effectiveQuality = useMemo(() => {
        if (config.reducedMotionMode === 'force_minimal_3d') {
            return 'minimal';
        }
        return detectEffectiveQuality(
            config.quality,
            viewportWidth,
            hardwareConcurrency,
            effectiveReducedMotion,
        );
    }, [
        config.quality,
        config.reducedMotionMode,
        viewportWidth,
        hardwareConcurrency,
        effectiveReducedMotion,
    ]);

    const shouldUseFallback =
        !config.enabled ||
        config.reducedMotionMode === 'force_static' ||
        !webglSupported ||
        contextLost ||
        (config.mobileFallback &&
            viewportWidth < 640 &&
            (effectiveReducedMotion || hardwareConcurrency <= 2));

    const dpr = useMemo<[number, number]>(() => {
        if (effectiveQuality === 'minimal') return [1, 1.15];
        if (effectiveQuality === 'balanced') return [1, 1.45];
        return [1, 1.75];
    }, [effectiveQuality]);

    if (shouldUseFallback) {
        return <ArchitecturalStoneFallback className={className} />;
    }

    // Pause idle GPU when tab is hidden; use on-demand rendering when reduced-motion
    // or static (non-floating) presentation is active so idle GPU usage drops to zero.
    const demandMode = effectiveReducedMotion || !config.ambientFloat;
    const frameloopMode: 'always' | 'demand' | 'never' = tabHidden
        ? 'never'
        : demandMode
          ? 'demand'
          : 'always';

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-0 ${className}`}
        >
            <Canvas
                frameloop={frameloopMode}
                shadows={effectiveQuality !== 'minimal'}
                dpr={dpr}
                camera={{
                    position: [0, 0.85, 11.4],
                    fov: 46,
                    near: 0.1,
                    far: 60,
                }}
                gl={{
                    antialias: effectiveQuality !== 'minimal',
                    alpha: true,
                    powerPreference: 'high-performance',
                    depth: true,
                    stencil: false,
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.08,
                }}
            >
                <fog attach="fog" args={['#050505', 14, 38]} />
                <WebGLLifecycleGuard
                    demandMode={demandMode}
                    allowPointerParallax={
                        !effectiveReducedMotion && config.parallaxStrength > 0
                    }
                    onContextLost={handleContextLost}
                    onContextRestored={handleContextRestored}
                />
                <Suspense fallback={null}>
                    <LightingRig
                        quality={effectiveQuality}
                        mood={config.lightingMood}
                    />
                    <CameraController
                        parallaxStrength={config.parallaxStrength}
                        reducedMotion={effectiveReducedMotion}
                        demandMode={demandMode}
                    />
                    <FragmentSystem
                        quality={effectiveQuality}
                        density={config.fragmentDensity}
                        reducedMotion={effectiveReducedMotion}
                        ambientFloat={config.ambientFloat}
                        demandMode={demandMode}
                    />
                </Suspense>
            </Canvas>
        </div>
    );
};

export default CinematicCanvas;
