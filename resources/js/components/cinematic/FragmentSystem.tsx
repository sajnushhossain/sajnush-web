import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
    DETERMINISTIC_FRAGMENTS,
    interpolateFragmentBetweenStates,
    shortestAngleDelta,
    FragmentDef,
} from '../../animations/fragmentAnimation';
import { masterTimeline } from '../../animations/masterTimeline';
import { RenderQualityTier } from '../../animations/livingArchitectureConfig';
import { createLivingStoneAssets } from './stoneMaterials';

interface FragmentSystemProps {
    quality?: RenderQualityTier;
    density?: number;
    reducedMotion?: boolean;
    ambientFloat?: boolean;
    demandMode?: boolean;
}

interface ShardRuntimeState {
    frag: FragmentDef;
    pos: THREE.Vector3;
    rot: THREE.Euler;
    scale: THREE.Vector3;
    phase: number;
}

/**
 * GPU-instanced Architectural Fragment System.
 * Batches all fragments into 6 InstancedMesh draw calls (one per stone/concrete/metal/glass type)
 * driven by a single zero-allocation useFrame loop.
 */
export const FragmentSystem: React.FC<FragmentSystemProps> = ({
    quality = 'high',
    density = 1.0,
    reducedMotion = false,
    ambientFloat = true,
    demandMode = false,
}) => {
    const { invalidate } = useThree();
    const assets = useMemo(() => createLivingStoneAssets(quality), [quality]);
    const meshRefs = useRef<Array<THREE.InstancedMesh | null>>([]);
    const initializedRef = useRef(false);
    const lastStaticSignatureRef = useRef<string>('');

    // Pre-allocated scratch objects — zero per-frame garbage collection
    const targetPos = useMemo(() => new THREE.Vector3(), []);
    const targetRot = useMemo(() => new THREE.Euler(), []);
    const targetScale = useMemo(() => new THREE.Vector3(), []);
    const dummyObj = useMemo(() => new THREE.Object3D(), []);

    // Explicit GPU memory disposal on quality change or unmount
    useEffect(() => {
        return () => {
            assets.dispose();
        };
    }, [assets]);

    // Uniformly sampled deterministic shard buckets (6 buckets matching 6 geometry/material pairs)
    const buckets = useMemo<ShardRuntimeState[][]>(() => {
        const qualityCap =
            quality === 'high' ? 84 : quality === 'balanced' ? 60 : 36;
        const targetCount = Math.max(
            24,
            Math.min(
                DETERMINISTIC_FRAGMENTS.length,
                Math.round(qualityCap * density),
            ),
        );

        const selected: FragmentDef[] = [];
        if (targetCount >= DETERMINISTIC_FRAGMENTS.length) {
            selected.push(...DETERMINISTIC_FRAGMENTS);
        } else {
            const step = DETERMINISTIC_FRAGMENTS.length / targetCount;
            for (let i = 0; i < targetCount; i++) {
                selected.push(DETERMINISTIC_FRAGMENTS[Math.floor(i * step)]);
            }
        }

        const grouped: ShardRuntimeState[][] = Array.from(
            { length: assets.geometries.length },
            () => [],
        );

        const scaleMultiplier =
            quality === 'minimal' ? 1.18 : quality === 'balanced' ? 1.08 : 1.0;

        selected.forEach((frag, idx) => {
            const initPos = new THREE.Vector3();
            const initRot = new THREE.Euler();
            const initScale = new THREE.Vector3(1, 1, 1);
            const { fromState, toState, t } = masterTimeline.transitionState;
            interpolateFragmentBetweenStates(
                frag,
                fromState,
                toState,
                t,
                initPos,
                initRot,
                initScale,
                scaleMultiplier,
            );

            grouped[idx % assets.geometries.length].push({
                frag,
                pos: initPos,
                rot: initRot,
                scale: initScale,
                phase: (frag.id * 0.713) % (Math.PI * 2),
            });
        });

        initializedRef.current = false;
        lastStaticSignatureRef.current = '';
        return grouped;
    }, [quality, density, assets.geometries.length]);

    // Sync initial instance matrices immediately on mount/bucket change
    useEffect(() => {
        buckets.forEach((bucket, bucketIdx) => {
            const instanced = meshRefs.current[bucketIdx];
            if (!instanced) return;

            for (let i = 0; i < bucket.length; i++) {
                const shard = bucket[i];
                dummyObj.position.copy(shard.pos);
                dummyObj.rotation.copy(shard.rot);
                dummyObj.scale.copy(shard.scale);
                dummyObj.updateMatrix();
                instanced.setMatrixAt(i, dummyObj.matrix);
            }
            instanced.instanceMatrix.needsUpdate = true;
        });
        initializedRef.current = true;
        lastStaticSignatureRef.current = '';
    }, [buckets, dummyObj]);

    useFrame((state, delta) => {
        if (typeof document !== 'undefined' && document.hidden) return;

        const { fromState, toState, t } = masterTimeline.transitionState;

        // Avoid redundant GPU matrix uploads on duplicate static frames in reduced-motion mode
        if (reducedMotion && initializedRef.current) {
            const sig = `${fromState}:${toState}:${t.toFixed(4)}:${quality}:${density}`;
            if (lastStaticSignatureRef.current === sig) return;
            lastStaticSignatureRef.current = sig;
        }

        const clampedDelta = Math.min(delta, 0.05);
        const lerpFactor = reducedMotion
            ? 1
            : 1 - Math.exp(-10.5 * clampedDelta);
        const elapsed = state.clock.elapsedTime;
        const allowFloat = ambientFloat && !reducedMotion;
        const scaleMultiplier =
            quality === 'minimal' ? 1.18 : quality === 'balanced' ? 1.08 : 1.0;

        let maxResidualSq = 0;

        for (let b = 0; b < buckets.length; b++) {
            const instanced = meshRefs.current[b];
            if (!instanced) continue;
            const bucket = buckets[b];

            for (let i = 0; i < bucket.length; i++) {
                const shard = bucket[i];

                interpolateFragmentBetweenStates(
                    shard.frag,
                    fromState,
                    toState,
                    t,
                    targetPos,
                    targetRot,
                    targetScale,
                    scaleMultiplier,
                );

                if (allowFloat) {
                    targetPos.y +=
                        Math.sin(elapsed * 0.5 + shard.phase) * 0.032;
                    targetRot.y +=
                        Math.cos(elapsed * 0.36 + shard.phase) * 0.016;
                }

                if (reducedMotion || !initializedRef.current) {
                    shard.pos.copy(targetPos);
                    shard.rot.copy(targetRot);
                    shard.scale.copy(targetScale);
                } else {
                    shard.pos.lerp(targetPos, lerpFactor);
                    shard.rot.x +=
                        shortestAngleDelta(shard.rot.x, targetRot.x) *
                        lerpFactor;
                    shard.rot.y +=
                        shortestAngleDelta(shard.rot.y, targetRot.y) *
                        lerpFactor;
                    shard.rot.z +=
                        shortestAngleDelta(shard.rot.z, targetRot.z) *
                        lerpFactor;
                    shard.scale.lerp(targetScale, lerpFactor);

                    if (demandMode) {
                        const dSq = shard.pos.distanceToSquared(targetPos);
                        if (dSq > maxResidualSq) maxResidualSq = dSq;
                    }
                }

                dummyObj.position.copy(shard.pos);
                dummyObj.rotation.copy(shard.rot);
                dummyObj.scale.copy(shard.scale);
                dummyObj.updateMatrix();
                instanced.setMatrixAt(i, dummyObj.matrix);
            }

            instanced.instanceMatrix.needsUpdate = true;
        }
        initializedRef.current = true;

        // Keep smoothly settling in demand mode, then halt GPU draws completely at rest
        if (demandMode && !reducedMotion && maxResidualSq > 0.000025) {
            invalidate();
        }
    });

    const enableShadows = quality !== 'minimal';

    return (
        <group name="InstancedFragmentSculptureGroup">
            {buckets.map((bucket, idx) => {
                if (bucket.length === 0) return null;
                return (
                    <instancedMesh
                        key={`${quality}-${idx}-${bucket.length}`}
                        ref={(el) => {
                            meshRefs.current[idx] = el;
                        }}
                        args={[
                            assets.geometries[idx],
                            assets.materials[idx],
                            bucket.length,
                        ]}
                        castShadow={enableShadows}
                        receiveShadow={enableShadows}
                        frustumCulled={false}
                    />
                );
            })}
        </group>
    );
};
