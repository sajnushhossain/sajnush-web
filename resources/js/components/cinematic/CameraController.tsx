import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { interpolateCameraBetweenStates } from '../../animations/sceneTransitions';
import { masterTimeline } from '../../animations/masterTimeline';

interface CameraControllerProps {
    parallaxStrength?: number;
    reducedMotion?: boolean;
    demandMode?: boolean;
}

export const CameraController: React.FC<CameraControllerProps> = ({
    parallaxStrength = 0.42,
    reducedMotion = false,
    demandMode = false,
}) => {
    const { camera, size, invalidate } = useThree();
    const mousePos = useRef({ x: 0, y: 0 });
    const initializedRef = useRef(false);

    // Pre-allocated vectors to guarantee zero per-frame garbage collection
    const targetPos = useMemo(() => new THREE.Vector3(0, 0.85, 11.4), []);
    const effectiveTargetPos = useMemo(
        () => new THREE.Vector3(0, 0.85, 11.4),
        [],
    );
    const targetLookAt = useMemo(() => new THREE.Vector3(0, 0.1, 0), []);
    const currentLookAt = useMemo(() => new THREE.Vector3(0, 0.1, 0), []);
    const fovRef = useRef({ value: 46 });

    useEffect(() => {
        if (typeof window === 'undefined') return;

        if (
            reducedMotion ||
            parallaxStrength <= 0 ||
            !window.matchMedia('(pointer: fine)').matches
        ) {
            mousePos.current.x = 0;
            mousePos.current.y = 0;
            return;
        }

        const handleMouseMove = (e: MouseEvent) => {
            mousePos.current.x = (e.clientX / Math.max(1, size.width)) * 2 - 1;
            mousePos.current.y =
                -(e.clientY / Math.max(1, size.height)) * 2 + 1;
        };

        window.addEventListener('mousemove', handleMouseMove, {
            passive: true,
        });
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, [size.width, size.height, reducedMotion, parallaxStrength]);

    useFrame((_, delta) => {
        const perspectiveCam = camera as THREE.PerspectiveCamera;
        if (!perspectiveCam) return;

        const { fromState, toState, t } = masterTimeline.transitionState;
        interpolateCameraBetweenStates(
            fromState,
            toState,
            t,
            targetPos,
            targetLookAt,
            fovRef.current,
        );

        // Portrait/mobile aspect-ratio compensation so wide sculptures stay framed cleanly
        const aspect = size.width / Math.max(1, size.height);
        const portraitFactor =
            aspect < 0.9 ? Math.min(1, (0.9 - aspect) / 0.45) : 0;
        const responsiveZOffset = portraitFactor * 4.2;
        const responsiveFov = fovRef.current.value + portraitFactor * 4.0;

        const parallaxX = reducedMotion
            ? 0
            : mousePos.current.x * parallaxStrength;
        const parallaxY = reducedMotion
            ? 0
            : mousePos.current.y * (parallaxStrength * 0.78);

        effectiveTargetPos.set(
            targetPos.x + parallaxX,
            targetPos.y + parallaxY,
            targetPos.z + responsiveZOffset,
        );

        const clampedDelta = Math.min(delta, 0.05);
        // Snap immediately when reducedMotion is active so frameloop="demand" lands accurately
        const snap = reducedMotion || !initializedRef.current;
        const lerpFactor = snap ? 1 : 1 - Math.exp(-6.5 * clampedDelta);

        if (snap) {
            perspectiveCam.position.copy(effectiveTargetPos);
            currentLookAt.copy(targetLookAt);
        } else {
            perspectiveCam.position.lerp(effectiveTargetPos, lerpFactor);
            currentLookAt.lerp(targetLookAt, lerpFactor);
        }
        perspectiveCam.lookAt(currentLookAt);

        const fovDelta = Math.abs(perspectiveCam.fov - responsiveFov);
        if (fovDelta > 0.04) {
            perspectiveCam.fov = snap
                ? responsiveFov
                : THREE.MathUtils.lerp(
                      perspectiveCam.fov,
                      responsiveFov,
                      lerpFactor,
                  );
            perspectiveCam.updateProjectionMatrix();
        }

        initializedRef.current = true;

        // In demand mode (e.g. ambientFloat disabled), keep rendering only until camera settles
        if (demandMode && !reducedMotion) {
            const posDistSq =
                perspectiveCam.position.distanceToSquared(effectiveTargetPos);
            const lookDistSq = currentLookAt.distanceToSquared(targetLookAt);
            if (
                posDistSq > 0.000025 ||
                lookDistSq > 0.000025 ||
                fovDelta > 0.05
            ) {
                invalidate();
            }
        }
    });

    return null;
};
