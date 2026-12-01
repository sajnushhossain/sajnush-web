import { ScrollTrigger } from './gsap';

export type SceneKey =
    | 'awakening'
    | 'identity'
    | 'laboratory'
    | 'museum'
    | 'connection';

export interface SceneMeta {
    key: SceneKey;
    index: number;
    roman: string;
    elementId: string;
    title: string;
    shortTitle: string;
    subtitle: string;
}

export interface TransitionState {
    /** Canonical 3D sculpture state index (0: void, 1..5: room formations) */
    fromState: number;
    /** Target 3D sculpture state index (0..5) */
    toState: number;
    /** Normalized transition progress [0..1] inside the room gap (0 when holding a formed shape) */
    t: number;
}

export const SCENE_SHAPE_STATE: Record<SceneKey, number> = {
    awakening: 1,
    identity: 2,
    laboratory: 3,
    museum: 4,
    connection: 5,
};

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'] as const;

export const SCENES: SceneMeta[] = [
    {
        key: 'awakening',
        index: 1,
        roman: 'I',
        elementId: 'scene-awakening',
        title: 'THE AWAKENING',
        shortTitle: 'Awakening',
        subtitle: 'Form Emerges from the Void',
    },
    {
        key: 'identity',
        index: 2,
        roman: 'II',
        elementId: 'scene-identity',
        title: 'THE HUMAN BEHIND THE WORK',
        shortTitle: 'Identity',
        subtitle: 'Portrait, Philosophy & Biography',
    },
    {
        key: 'laboratory',
        index: 3,
        roman: 'III',
        elementId: 'scene-laboratory',
        title: 'THE DEVELOPER LABORATORY',
        shortTitle: 'Developer Lab',
        subtitle: 'Systems, Case Studies & Engineering Matrix',
    },
    {
        key: 'museum',
        index: 4,
        roman: 'IV',
        elementId: 'scene-museum',
        title: 'THE PHOTOGRAPHY MUSEUM',
        shortTitle: 'Photo Museum',
        subtitle: 'Curated Exhibitions & Optical Archive',
    },
    {
        key: 'connection',
        index: 5,
        roman: 'V',
        elementId: 'scene-connection',
        title: 'THE CONNECTION',
        shortTitle: 'Connection',
        subtitle: 'Logic Meets The Shutter · Contact Portal',
    },
];

export const TOTAL_SCENES = SCENES.length; // 5 connected museum rooms

/**
 * Resolves the active ordered homepage exhibition scenes from persisted CMS settings.
 * Always preserves at least one visible scene and re-indexes chapters cleanly (01..0N).
 */
export function resolveActiveScenes(
    order?: string[] | null,
    visibility?: Record<string, boolean> | null,
): SceneMeta[] {
    const byKey = new Map<SceneKey, SceneMeta>(
        SCENES.map((scene) => [scene.key, scene]),
    );
    const orderedKeys: SceneKey[] = [];

    if (Array.isArray(order)) {
        for (const rawKey of order) {
            if (
                byKey.has(rawKey as SceneKey) &&
                !orderedKeys.includes(rawKey as SceneKey)
            ) {
                orderedKeys.push(rawKey as SceneKey);
            }
        }
    }

    for (const scene of SCENES) {
        if (!orderedKeys.includes(scene.key)) {
            orderedKeys.push(scene.key);
        }
    }

    const visibleScenes = orderedKeys
        .filter((key) => (visibility ? visibility[key] !== false : true))
        .map((key) => byKey.get(key)!)
        .filter(Boolean);

    const effective = visibleScenes.length > 0 ? visibleScenes : [SCENES[0]];

    return effective.map((scene, idx) => ({
        ...scene,
        index: idx + 1,
        roman: ROMAN_NUMERALS[idx] ?? String(idx + 1),
    }));
}

export type TimelineListener = (progress: number, activeScene: number) => void;

interface MeasuredRoom {
    scene: SceneMeta;
    shapeState: number;
    top: number;
    height: number;
}

function clamp01(v: number): number {
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

class MasterTimelineManager {
    private listeners: Set<TimelineListener> = new Set();
    private scrollTriggerInstance: ScrollTrigger | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private measuredRooms: MeasuredRoom[] = [];
    private reducedMotion: boolean = false;
    public activeScenes: SceneMeta[] = SCENES;
    public currentProgress: number = 0.0; // 0.0: Void -> 5.0: Final Room
    public activeScene: number = 1;
    public direction: 1 | -1 = 1;
    public velocity: number = 0;
    public transitionState: TransitionState = {
        fromState: 0,
        toState: 1,
        t: 0,
    };

    public setScenes(scenes: SceneMeta[]): void {
        this.activeScenes = scenes.length > 0 ? scenes : SCENES;
        if (this.activeScene > this.activeScenes.length) {
            this.activeScene = this.activeScenes.length;
        }
        this.measureRooms();
    }

    public subscribe(listener: TimelineListener): () => void {
        this.listeners.add(listener);
        listener(this.currentProgress, this.activeScene);
        return () => {
            this.listeners.delete(listener);
        };
    }

    private measureRooms(): void {
        if (typeof window === 'undefined' || typeof document === 'undefined') {
            this.measuredRooms = [];
            return;
        }

        const scrollY = window.scrollY || window.pageYOffset || 0;
        const rooms: MeasuredRoom[] = [];

        for (const scene of this.activeScenes) {
            const el = document.getElementById(scene.elementId);
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            rooms.push({
                scene,
                shapeState: SCENE_SHAPE_STATE[scene.key] ?? scene.index,
                top: rect.top + scrollY,
                height: Math.max(1, el.offsetHeight),
            });
        }

        this.measuredRooms = rooms;
    }

    /**
     * Maps actual scrollY piecewise against measured DOM room positions:
     * - Room 1 (Awakening): smoothly assembles 0 -> Room 1 shape across its sticky entrance.
     * - Inside every room body: HOLDS the room's architectural stone shape cleanly assembled.
     * - Inside the boundary gap between Room k-1 and Room k: smoothly disintegrates & reforms
     *   from Room k-1's shape into Room k's shape.
     */
    private syncFromDomScroll(
        overallRatio: number,
        direction: 1 | -1 = 1,
        velocity: number = 0,
    ): void {
        if (typeof window === 'undefined' || typeof document === 'undefined') {
            this.updateProgress(
                overallRatio * TOTAL_SCENES,
                direction,
                velocity,
            );
            return;
        }

        if (this.measuredRooms.length === 0) {
            this.measureRooms();
        }

        const rooms = this.measuredRooms;
        if (rooms.length === 0) {
            this.updateProgress(
                overallRatio * TOTAL_SCENES,
                direction,
                velocity,
            );
            return;
        }

        const scrollY = window.scrollY || window.pageYOffset || 0;
        const vh = Math.max(1, window.innerHeight);

        // Compute each room's transition window and resolved shape state
        const first = rooms[0];
        const firstScrollSpan =
            first.scene.key === 'awakening'
                ? Math.max(vh * 0.42, first.height - vh * 1.05)
                : vh * 0.45;
        const firstAssembleStart = first.top;
        const firstAssembleEnd = first.top + firstScrollSpan;

        let fromState = 0;
        let toState = first.shapeState;
        let t = 0;
        let activeSceneIdx = first.scene.index;
        let normalizedProgress = 0;

        if (scrollY <= firstAssembleEnd) {
            // Room 01 entrance: Void (0) -> First Room architectural monolith
            t = clamp01(
                (scrollY - firstAssembleStart) /
                    Math.max(1, firstAssembleEnd - firstAssembleStart),
            );
            fromState = 0;
            toState = first.shapeState;
            activeSceneIdx = first.scene.index;
            normalizedProgress = t;
        } else {
            // Default: holding first room shape until next room's transition gap begins
            fromState = first.shapeState;
            toState = first.shapeState;
            t = 0;
            activeSceneIdx = first.scene.index;
            normalizedProgress = 1;

            let prevEnd = firstAssembleEnd;

            for (let i = 1; i < rooms.length; i++) {
                const prev = rooms[i - 1];
                const curr = rooms[i];

                // Transition band centered cleanly in the gap as the next room enters the viewport
                const rawTransStart = curr.top - vh * 0.72;
                const transStart = Math.max(prevEnd, rawTransStart);
                const transEnd = Math.max(
                    transStart + vh * 0.28,
                    curr.top + vh * 0.06,
                );

                if (scrollY < transStart) {
                    // Holding previous room shape cleanly assembled
                    fromState = prev.shapeState;
                    toState = prev.shapeState;
                    t = 0;
                    activeSceneIdx = prev.scene.index;
                    normalizedProgress =
                        i === 1
                            ? 1
                            : 1 +
                              ((i - 1) / Math.max(1, rooms.length - 1)) *
                                  (TOTAL_SCENES - 1);
                    break;
                }

                if (scrollY <= transEnd) {
                    // Actively morphing inside the architectural gap between rooms
                    const localT = clamp01(
                        (scrollY - transStart) /
                            Math.max(1, transEnd - transStart),
                    );
                    fromState = prev.shapeState;
                    toState = curr.shapeState;
                    t = localT;
                    activeSceneIdx =
                        localT >= 0.55 ? curr.scene.index : prev.scene.index;
                    const stepPrev =
                        1 +
                        ((i - 1) / Math.max(1, rooms.length - 1)) *
                            (TOTAL_SCENES - 1);
                    const stepCurr =
                        1 +
                        (i / Math.max(1, rooms.length - 1)) *
                            (TOTAL_SCENES - 1);
                    normalizedProgress =
                        stepPrev + (stepCurr - stepPrev) * localT;
                    break;
                }

                // Past this room's transition end -> holding this room's assembled sculpture
                fromState = curr.shapeState;
                toState = curr.shapeState;
                t = 0;
                activeSceneIdx = curr.scene.index;
                normalizedProgress =
                    1 +
                    (i / Math.max(1, rooms.length - 1)) * (TOTAL_SCENES - 1);
                prevEnd = transEnd;
            }
        }

        // Preserve smooth hairline elevation gauge progression across full document
        const clampedGauge = Math.max(
            0,
            Math.min(
                TOTAL_SCENES,
                scrollY <= firstAssembleEnd
                    ? normalizedProgress
                    : Math.max(1, overallRatio * TOTAL_SCENES),
            ),
        );

        this.transitionState = { fromState, toState, t };
        this.currentProgress = clampedGauge;
        this.direction = direction;
        this.velocity = velocity;
        this.activeScene = activeSceneIdx;

        this.notifyListeners();
    }

    private notifyListeners(): void {
        this.listeners.forEach((listener) => {
            try {
                listener(this.currentProgress, this.activeScene);
            } catch (err) {
                console.error('Timeline listener error:', err);
            }
        });
    }

    public updateProgress(
        progress: number,
        direction: 1 | -1 = 1,
        velocity: number = 0,
    ) {
        const clamped = Math.max(0, Math.min(TOTAL_SCENES, progress));
        this.currentProgress = clamped;
        this.direction = direction;
        this.velocity = velocity;

        const lower = Math.floor(clamped);
        const upper = Math.min(TOTAL_SCENES, lower + 1);
        this.transitionState = {
            fromState: lower,
            toState: upper,
            t: clamped - lower,
        };
        this.activeScene =
            clamped <= 1.0
                ? 1
                : Math.min(this.activeScenes.length, Math.ceil(clamped));

        this.notifyListeners();
    }

    public init(
        containerElement: HTMLElement,
        options?: { scrubInertia?: number; reducedMotion?: boolean },
    ): () => void {
        if (typeof window === 'undefined') return () => {};

        if (this.scrollTriggerInstance) {
            this.scrollTriggerInstance.kill();
            this.scrollTriggerInstance = null;
        }

        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
        }

        this.measureRooms();
        this.reducedMotion = Boolean(options?.reducedMotion);

        const isMobile = window.innerWidth < 768;
        const scrub =
            this.reducedMotion || isMobile
                ? 0.15
                : (options?.scrubInertia ?? 0.85);

        this.scrollTriggerInstance = ScrollTrigger.create({
            trigger: containerElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub,
            invalidateOnRefresh: true,
            onRefresh: () => {
                this.measureRooms();
            },
            onUpdate: (self) => {
                const dir: 1 | -1 = self.direction >= 0 ? 1 : -1;
                this.syncFromDomScroll(self.progress, dir, self.getVelocity());
            },
        });

        let rafId: number | null = null;
        const handleLayoutChange = () => {
            if (rafId !== null) return;
            rafId = window.requestAnimationFrame(() => {
                rafId = null;
                this.measureRooms();
                ScrollTrigger.refresh();
                const maxScroll = Math.max(
                    1,
                    document.documentElement.scrollHeight - window.innerHeight,
                );
                const ratio = clamp01(window.scrollY / maxScroll);
                this.syncFromDomScroll(ratio, this.direction, 0);
            });
        };

        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(handleLayoutChange);
            this.resizeObserver.observe(containerElement);
        }
        window.addEventListener('resize', handleLayoutChange, {
            passive: true,
        });
        window.addEventListener('orientationchange', handleLayoutChange, {
            passive: true,
        });

        ScrollTrigger.refresh();
        const initialMax = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight,
        );
        this.syncFromDomScroll(clamp01(window.scrollY / initialMax), 1, 0);

        return () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
            window.removeEventListener('resize', handleLayoutChange);
            window.removeEventListener('orientationchange', handleLayoutChange);
            if (this.resizeObserver) {
                this.resizeObserver.disconnect();
                this.resizeObserver = null;
            }
            if (this.scrollTriggerInstance) {
                this.scrollTriggerInstance.kill();
                this.scrollTriggerInstance = null;
            }
        };
    }

    public scrollToScene(targetScene: number) {
        if (typeof window === 'undefined' || typeof document === 'undefined')
            return;

        const scrollBehavior: ScrollBehavior = this.reducedMotion
            ? 'auto'
            : 'smooth';
        const scenes = this.activeScenes;
        const count = Math.max(1, scenes.length);
        const clampedScene = Math.max(1, Math.min(count, targetScene));
        const meta = scenes.find((s) => s.index === clampedScene);
        const targetEl = meta ? document.getElementById(meta.elementId) : null;

        if (targetEl) {
            targetEl.scrollIntoView({
                behavior: scrollBehavior,
                block: 'start',
            });
            return;
        }

        const maxScroll = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight,
        );
        const ratio =
            clampedScene === 1
                ? 0.12
                : (clampedScene - 1) / Math.max(1, count - 1);
        window.scrollTo({ top: ratio * maxScroll, behavior: scrollBehavior });
    }

    public scrollToSceneByKey(key: SceneKey) {
        const meta = this.activeScenes.find((s) => s.key === key);
        if (!meta) return;
        this.scrollToScene(meta.index);
    }

    public scrollToVoid() {
        if (typeof window === 'undefined') return;
        window.scrollTo({
            top: 0,
            behavior: this.reducedMotion ? 'auto' : 'smooth',
        });
    }
}

export const masterTimeline = new MasterTimelineManager();
