import * as THREE from 'three';

export interface FragmentTransform {
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
}

export interface FragmentDef {
    id: number;
    baseScale: [number, number, number];
    /** Unit outward vector used for subtle architectural separation arc during room-gap transitions */
    burstDir: [number, number, number];
    /**
     * Deterministic state across 6 architectural configurations:
     * 0: Suspended Entry Constellation (Hero top)
     * 1: 01 — The Awakening (14-course tapered basalt monolith)
     * 2: 02 — The Human Behind the Work (Monumental rectangular portrait aperture)
     * 3: 03 — The Developer Laboratory (7x4x3 precision orthogonal architectural lattice)
     * 4: 04 — The Photography Museum (Dual angled rectangular exhibition walls)
     * 5: 05 — The Connection (Monumental trilithon stone gateway portal)
     */
    scenes: FragmentTransform[];
}

function createSeededRandom(seed: number) {
    let s = seed >>> 0;
    return function () {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Normalize any angle cleanly into [-PI, PI] to prevent multi-turn chaotic spinning. */
function normalizeAngle(rad: number): number {
    let a = (rad + Math.PI) % (Math.PI * 2);
    if (a < 0) a += Math.PI * 2;
    return a - Math.PI;
}

/** Shortest signed angular delta from a to b in [-PI, PI]. */
export function shortestAngleDelta(a: number, b: number): number {
    return normalizeAngle(b - a);
}

export const FRAGMENT_COUNT = 84;
export const MAX_TIMELINE_PROGRESS = 5;

export function generateDeterministicFragments(): FragmentDef[] {
    const rng = createSeededRandom(20261120);
    const fragments: FragmentDef[] = [];

    for (let i = 0; i < FRAGMENT_COUNT; i++) {
        // Balanced architectural stone block proportions
        const sx = 0.34 + rng() * 0.24;
        const sy = 0.22 + rng() * 0.18;
        const sz = 0.32 + rng() * 0.26;

        // Deterministic radial burst vector for clean separation in room transition gaps
        const burstTheta =
            (i / FRAGMENT_COUNT) * Math.PI * 2 + (rng() - 0.5) * 0.4;
        const burstY = ((i % 7) / 6 - 0.5) * 0.7;
        const burstLen =
            Math.hypot(Math.cos(burstTheta), burstY, Math.sin(burstTheta)) || 1;
        const burstDir: [number, number, number] = [
            Math.cos(burstTheta) / burstLen,
            burstY / burstLen,
            Math.sin(burstTheta) / burstLen,
        ];

        // 0: Suspended Entry Constellation — floating in an open halo framing the hero title
        const ringAngle =
            (i / FRAGMENT_COUNT) * Math.PI * 2 * 3 + (rng() - 0.5) * 0.35;
        const ringRadius = 3.2 + (i % 4) * 0.72 + (rng() - 0.5) * 0.45;
        const ringY = (i / FRAGMENT_COUNT - 0.5) * 5.2 + (rng() - 0.5) * 0.6;
        const ringZ = Math.sin(ringAngle) * 2.1 - 1.4;
        const s0: FragmentTransform = {
            pos: [Math.cos(ringAngle) * ringRadius, ringY, ringZ],
            rot: [
                normalizeAngle((rng() - 0.5) * 1.4),
                normalizeAngle(ringAngle),
                normalizeAngle((rng() - 0.5) * 1.1),
            ],
            scale: [sx * 0.85, sy * 0.85, sz * 0.85],
        };

        // 1: 01 — The Awakening (14-course tapered basalt monolith with clean horizontal shadow gaps)
        const courses = 14;
        const perCourse = 6; // 14 * 6 = 84 exact blocks
        const courseIdx = Math.floor(i / perCourse);
        const slotIdx = i % perCourse;
        const courseNorm = courseIdx / (courses - 1); // 0 bottom -> 1 top
        const brickStagger = (courseIdx % 2) * (Math.PI / perCourse);
        const monoAngle = (slotIdx / perCourse) * Math.PI * 2 + brickStagger;
        // Classic architectural obelisk taper: wider pedestal tapering cleanly upward
        const monoRadius =
            1.24 - courseNorm * 0.58 + Math.sin(courseNorm * Math.PI) * 0.14;
        const monoY = (courseNorm - 0.5) * 5.2;

        const s1: FragmentTransform = {
            pos: [
                Math.cos(monoAngle) * monoRadius,
                monoY,
                Math.sin(monoAngle) * monoRadius,
            ],
            rot: [
                (rng() - 0.5) * 0.08,
                normalizeAngle(-monoAngle + Math.PI / 2),
                (rng() - 0.5) * 0.06,
            ],
            scale: [sx * 1.18, sy * 0.96, sz * 1.05],
        };

        // 2: 02 — The Human Behind the Work (Crisp rectangular architectural portrait aperture)
        const side = i % 4;
        const sideIdx = Math.floor(i / 4);
        const perSide = FRAGMENT_COUNT / 4; // 21 blocks per side
        const tSide = (sideIdx / (perSide - 1)) * 2 - 1;
        const frameW = 2.65;
        const frameH = 3.05;
        let fx = 0;
        let fy = 0;
        let fRotZ = 0;

        if (side === 0) {
            fx = tSide * frameW;
            fy = frameH;
            fRotZ = 0;
        } else if (side === 1) {
            fx = frameW;
            fy = -tSide * frameH;
            fRotZ = Math.PI / 2;
        } else if (side === 2) {
            fx = -tSide * frameW;
            fy = -frameH;
            fRotZ = 0;
        } else {
            fx = -frameW;
            fy = tSide * frameH;
            fRotZ = Math.PI / 2;
        }

        const s2: FragmentTransform = {
            pos: [fx, fy, ((sideIdx % 2) - 0.5) * 0.16],
            rot: [
                (rng() - 0.5) * 0.06,
                (rng() - 0.5) * 0.08,
                normalizeAngle(fRotZ),
            ],
            scale: [sx * 1.15, sy * 0.85, sz * 0.82],
        };

        // 3: 03 — The Developer Laboratory (Exact 7 x 4 x 3 precision orthogonal lattice)
        const gx = i % 7;
        const gy = Math.floor(i / 7) % 4;
        const gz = Math.floor(i / 28); // 7 * 4 * 3 = 84 exact nodes
        const lx = (gx - 3) * 1.18;
        const ly = (gy - 1.5) * 1.24;
        const lz = (gz - 1) * 1.15;

        const s3: FragmentTransform = {
            pos: [lx, ly, lz],
            rot: [
                normalizeAngle(((gx + gy) % 2) * (Math.PI / 2)),
                normalizeAngle(((gy + gz) % 2) * (Math.PI / 2)),
                0,
            ],
            scale: [sx * 1.0, sy * 0.92, sz * 1.0],
        };

        // 4: 04 — The Photography Museum (Two crisp angled rectangular gallery exhibition frames)
        const wallIdx = i % 2; // 0: left gallery wall, 1: right gallery wall
        const localIdx = Math.floor(i / 2); // 0..41 (42 stones per wall)
        const wallAngle = wallIdx === 0 ? 0.34 : -0.34;
        const wallCenterX = wallIdx === 0 ? -3.1 : 3.1;
        // Distribute 42 blocks around a clean rectangular gallery frame perimeter (10 top, 11 right, 10 bottom, 11 left)
        const wallW = 1.65;
        const wallH = 2.45;
        let wx = 0;
        let wy = 0;
        let wRotZ = 0;

        if (localIdx < 10) {
            const u = (localIdx / 9) * 2 - 1;
            wx = u * wallW;
            wy = wallH;
            wRotZ = 0;
        } else if (localIdx < 21) {
            const u = ((localIdx - 10) / 10) * 2 - 1;
            wx = wallW;
            wy = -u * wallH;
            wRotZ = Math.PI / 2;
        } else if (localIdx < 31) {
            const u = ((localIdx - 21) / 9) * 2 - 1;
            wx = -u * wallW;
            wy = -wallH;
            wRotZ = 0;
        } else {
            const u = ((localIdx - 31) / 10) * 2 - 1;
            wx = -wallW;
            wy = u * wallH;
            wRotZ = Math.PI / 2;
        }

        const s4: FragmentTransform = {
            pos: [
                wallCenterX + wx * Math.cos(wallAngle),
                wy,
                wx * Math.sin(wallAngle) - 0.35,
            ],
            rot: [0, normalizeAngle(wallAngle), normalizeAngle(wRotZ)],
            scale: [sx * 1.08, sy * 0.84, sz * 0.78],
        };

        // 5: 05 — The Connection (Monumental trilithon stone gateway: 2 coursed columns + cantilevered lintel)
        let cx = 0;
        let cy = 0;
        let cz = 0;
        let cRotY = 0;

        if (i < 30) {
            // Left massive stone column: 10 courses x 3 stones per course
            const colCourse = Math.floor(i / 3);
            const colSlot = (i % 3) - 1;
            cx = -2.45 + colSlot * 0.34;
            cy = -2.9 + (colCourse / 9) * 5.2;
            cz = ((colCourse % 2) - 0.5) * 0.24;
            cRotY = 0.08;
        } else if (i < 60) {
            // Right massive stone column: 10 courses x 3 stones per course
            const rIdx = i - 30;
            const colCourse = Math.floor(rIdx / 3);
            const colSlot = (rIdx % 3) - 1;
            cx = 2.45 + colSlot * 0.34;
            cy = -2.9 + (colCourse / 9) * 5.2;
            cz = ((colCourse % 2) - 0.5) * 0.24;
            cRotY = -0.08;
        } else {
            // Cantilevered horizontal stone lintel beam: 2 courses x 12 stones
            const lIdx = i - 60;
            const beamRow = Math.floor(lIdx / 12);
            const beamCol = lIdx % 12;
            cx = (beamCol / 11 - 0.5) * 6.3;
            cy = 2.68 + beamRow * 0.42;
            cz = (beamRow - 0.5) * 0.22;
            cRotY = 0;
        }

        const s5: FragmentTransform = {
            pos: [cx, cy, cz],
            rot: [
                (rng() - 0.5) * 0.05,
                normalizeAngle(cRotY),
                (rng() - 0.5) * 0.04,
            ],
            scale: [sx * 1.18, sy * 1.05, sz * 1.15],
        };

        fragments.push({
            id: i,
            baseScale: [sx, sy, sz],
            burstDir,
            scenes: [s0, s1, s2, s3, s4, s5],
        });
    }

    return fragments;
}

export const DETERMINISTIC_FRAGMENTS = generateDeterministicFragments();

/**
 * Interpolates a single stone fragment directly between two canonical sculpture states
 * with deterministic vertical wave stagger, shortest-angle rotation, and a controlled
 * radial separation arc inside the room gap.
 */
export function interpolateFragmentBetweenStates(
    frag: FragmentDef,
    fromState: number,
    toState: number,
    tRaw: number,
    targetPos: THREE.Vector3,
    targetRot: THREE.Euler,
    targetScale: THREE.Vector3,
    scaleMultiplier: number = 1.0,
) {
    const safeFrom = Math.max(
        0,
        Math.min(MAX_TIMELINE_PROGRESS, Math.round(fromState)),
    );
    const safeTo = Math.max(
        0,
        Math.min(MAX_TIMELINE_PROGRESS, Math.round(toState)),
    );
    const sA = frag.scenes[safeFrom];
    const sB = frag.scenes[safeTo];

    if (safeFrom === safeTo || tRaw <= 0.0001) {
        targetPos.set(sA.pos[0], sA.pos[1], sA.pos[2]);
        targetRot.set(sA.rot[0], sA.rot[1], sA.rot[2]);
        targetScale.set(
            sA.scale[0] * scaleMultiplier,
            sA.scale[1] * scaleMultiplier,
            sA.scale[2] * scaleMultiplier,
        );
        return;
    }

    if (tRaw >= 0.9999) {
        targetPos.set(sB.pos[0], sB.pos[1], sB.pos[2]);
        targetRot.set(sB.rot[0], sB.rot[1], sB.rot[2]);
        targetScale.set(
            sB.scale[0] * scaleMultiplier,
            sB.scale[1] * scaleMultiplier,
            sB.scale[2] * scaleMultiplier,
        );
        return;
    }

    // Cohesive architectural wave stagger (0..0.22) so courses peel and lock in sequence
    const wavePhase = frag.id / FRAGMENT_COUNT;
    const delay = wavePhase * 0.22;
    const staggered = Math.max(0, Math.min(1, (tRaw - delay) / (1 - 0.22)));
    const t = staggered * staggered * (3 - 2 * staggered);

    // Subtle radial expansion inside the transition gap (0 at start/end, peak at mid-gap)
    const gapExpansion = Math.sin(Math.PI * t) * 0.62;

    targetPos.set(
        sA.pos[0] +
            (sB.pos[0] - sA.pos[0]) * t +
            frag.burstDir[0] * gapExpansion,
        sA.pos[1] +
            (sB.pos[1] - sA.pos[1]) * t +
            frag.burstDir[1] * gapExpansion,
        sA.pos[2] +
            (sB.pos[2] - sA.pos[2]) * t +
            frag.burstDir[2] * gapExpansion,
    );

    targetRot.set(
        sA.rot[0] + shortestAngleDelta(sA.rot[0], sB.rot[0]) * t,
        sA.rot[1] + shortestAngleDelta(sA.rot[1], sB.rot[1]) * t,
        sA.rot[2] + shortestAngleDelta(sA.rot[2], sB.rot[2]) * t,
    );

    targetScale.set(
        (sA.scale[0] + (sB.scale[0] - sA.scale[0]) * t) * scaleMultiplier,
        (sA.scale[1] + (sB.scale[1] - sA.scale[1]) * t) * scaleMultiplier,
        (sA.scale[2] + (sB.scale[2] - sA.scale[2]) * t) * scaleMultiplier,
    );
}

/** Backwards-compatible continuous progress wrapper (0.0 -> 5.0). */
export function interpolateFragmentTransform(
    frag: FragmentDef,
    progress: number,
    targetPos: THREE.Vector3,
    targetRot: THREE.Euler,
    targetScale: THREE.Vector3,
) {
    const clamped = Math.max(0, Math.min(MAX_TIMELINE_PROGRESS, progress));
    const lowerIdx = Math.floor(clamped);
    const upperIdx = Math.min(MAX_TIMELINE_PROGRESS, lowerIdx + 1);
    interpolateFragmentBetweenStates(
        frag,
        lowerIdx,
        upperIdx,
        clamped - lowerIdx,
        targetPos,
        targetRot,
        targetScale,
    );
}
