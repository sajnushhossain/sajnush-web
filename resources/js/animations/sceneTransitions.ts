import * as THREE from 'three';

export interface CameraState {
    position: [number, number, number];
    target: [number, number, number];
    fov: number;
}

export const SCENE_CAMERA_STATES: Record<number, CameraState> = {
    // 0: Suspended Entry Constellation — framed cleanly inside viewport
    0: { position: [0, 0.85, 11.4], target: [0, 0.1, 0], fov: 46 },
    // 1: 01 — The Awakening (14-course tapered basalt monolith)
    1: { position: [0, 0.05, 8.8], target: [0, 0, 0], fov: 42 },
    // 2: 02 — The Human Behind the Work (rectangular architectural portrait frame)
    2: { position: [0, 0, 9.1], target: [0, 0, 0], fov: 42 },
    // 3: 03 — The Developer Laboratory (isometric 7x4x3 precision lattice)
    3: { position: [2.6, 1.45, 9.6], target: [0, 0, 0], fov: 43 },
    // 4: 04 — The Photography Museum (dual angled rectangular gallery walls)
    4: { position: [0, 0, 9.4], target: [0, 0, 0], fov: 42 },
    // 5: 05 — The Connection (monumental trilithon threshold portal)
    5: { position: [0, -0.25, 9.6], target: [0, 0.2, 0], fov: 43 },
};

export function interpolateCameraBetweenStates(
    fromState: number,
    toState: number,
    tRaw: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
    outFov: { value: number },
) {
    const safeFrom = Math.max(0, Math.min(5, Math.round(fromState)));
    const safeTo = Math.max(0, Math.min(5, Math.round(toState)));
    const clampedT = Math.max(0, Math.min(1, tRaw));
    const t = clampedT * clampedT * (3 - 2 * clampedT);

    const sA = SCENE_CAMERA_STATES[safeFrom] || SCENE_CAMERA_STATES[0];
    const sB = SCENE_CAMERA_STATES[safeTo] || sA;

    outPos.set(
        sA.position[0] + (sB.position[0] - sA.position[0]) * t,
        sA.position[1] + (sB.position[1] - sA.position[1]) * t,
        sA.position[2] + (sB.position[2] - sA.position[2]) * t,
    );

    outTarget.set(
        sA.target[0] + (sB.target[0] - sA.target[0]) * t,
        sA.target[1] + (sB.target[1] - sA.target[1]) * t,
        sA.target[2] + (sB.target[2] - sA.target[2]) * t,
    );

    outFov.value = sA.fov + (sB.fov - sA.fov) * t;
}

export function interpolateCamera(
    progress: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
    outFov: { value: number },
) {
    const clamped = Math.max(0, Math.min(5, progress));
    const lower = Math.floor(clamped);
    const upper = Math.min(5, lower + 1);
    interpolateCameraBetweenStates(
        lower,
        upper,
        clamped - lower,
        outPos,
        outTarget,
        outFov,
    );
}
