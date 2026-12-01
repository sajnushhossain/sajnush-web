import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { masterTimeline } from '../../animations/masterTimeline';
import {
    LightingMood,
    RenderQualityTier,
} from '../../animations/livingArchitectureConfig';

interface LightingRigProps {
    quality?: RenderQualityTier;
    mood?: LightingMood;
}

export const LightingRig: React.FC<LightingRigProps> = ({
    quality = 'high',
    mood = 'gallery_quartz',
}) => {
    const keyLightRef = useRef<THREE.DirectionalLight>(null);
    const rimLightRef = useRef<THREE.DirectionalLight>(null);
    const portalLightRef = useRef<THREE.PointLight>(null);

    const moodProfile = useMemo(() => {
        switch (mood) {
            case 'obsidian_monolith':
                return {
                    keyColor: '#f5f0e8',
                    rimColor: '#dcd8d0',
                    fillColor: '#1a1918',
                    keyBase: 1.2,
                    keyGain: 1.5,
                    rimBase: 1.5,
                    ambient: 0.24,
                    envGain: 0.9,
                };
            case 'dramatic_chiaroscuro':
                return {
                    keyColor: '#fff1db',
                    rimColor: '#e8e2d6',
                    fillColor: '#121110',
                    keyBase: 1.7,
                    keyGain: 1.9,
                    rimBase: 1.65,
                    ambient: 0.18,
                    envGain: 1.0,
                };
            case 'gallery_quartz':
            default:
                return {
                    keyColor: '#fff6e8',
                    rimColor: '#e4dfd6',
                    fillColor: '#1c1b19',
                    keyBase: 1.45,
                    keyGain: 1.45,
                    rimBase: 1.25,
                    ambient: 0.32,
                    envGain: 0.95,
                };
        }
    }, [mood]);

    const shadowMapSize =
        quality === 'high' ? 2048 : quality === 'balanced' ? 1024 : 512;

    useFrame(() => {
        const p = masterTimeline.currentProgress;
        const { fromState, toState, t } = masterTimeline.transitionState;
        const assemblyRatio = Math.min(1.0, Math.max(0, p));

        if (keyLightRef.current) {
            const nextKey =
                moodProfile.keyBase + assemblyRatio * moodProfile.keyGain;
            if (Math.abs(keyLightRef.current.intensity - nextKey) > 0.001) {
                keyLightRef.current.intensity = nextKey;
            }
        }

        if (rimLightRef.current) {
            const nextRim = moodProfile.rimBase + assemblyRatio * 0.95;
            if (Math.abs(rimLightRef.current.intensity - nextRim) > 0.001) {
                rimLightRef.current.intensity = nextRim;
            }
        }

        if (portalLightRef.current) {
            const portalWeight =
                fromState === 5 && toState === 5
                    ? 1
                    : toState === 5
                      ? t
                      : fromState === 5
                        ? 1 - t
                        : 0;
            const nextPortal =
                portalWeight > 0.01 ? 0.02 + portalWeight * 5.2 : 0.02;
            if (
                Math.abs(portalLightRef.current.intensity - nextPortal) > 0.001
            ) {
                portalLightRef.current.intensity = nextPortal;
            }
        }
    });

    return (
        <group name="ArchitecturalStudioLighting">
            {/* Procedural Studio Softbox Environment — pure monochrome quartz/obsidian reflections */}
            {quality !== 'minimal' && (
                <Environment
                    resolution={quality === 'high' ? 128 : 64}
                    frames={1}
                >
                    <Lightformer
                        form="rect"
                        intensity={2.4 * moodProfile.envGain}
                        color="#fff7ea"
                        scale={[10, 4, 1]}
                        position={[6, 8, 6]}
                        target={[0, 0, 0]}
                    />
                    <Lightformer
                        form="rect"
                        intensity={1.6 * moodProfile.envGain}
                        color="#dcd7ce"
                        scale={[8, 2.5, 1]}
                        position={[-7, 5, -5]}
                        target={[0, 0, 0]}
                    />
                    <Lightformer
                        form="ring"
                        intensity={0.9 * moodProfile.envGain}
                        color="#c9c4bb"
                        scale={6}
                        position={[0, 10, -2]}
                        rotation={[Math.PI / 2, 0, 0]}
                    />
                </Environment>
            )}

            {/* Gallery Quartz Key Light (Warm neutral studio spotlight) */}
            <directionalLight
                ref={keyLightRef}
                position={[7, 12, 8]}
                intensity={moodProfile.keyBase + moodProfile.keyGain}
                color={moodProfile.keyColor}
                castShadow={quality !== 'minimal'}
                shadow-mapSize-width={shadowMapSize}
                shadow-mapSize-height={shadowMapSize}
                shadow-bias={-0.00015}
                shadow-normalBias={0.02}
                shadow-camera-near={0.5}
                shadow-camera-far={26}
                shadow-camera-left={-8.5}
                shadow-camera-right={8.5}
                shadow-camera-top={8.5}
                shadow-camera-bottom={-8.5}
            />

            {/* Deep Charcoal Fill Light (Absorptive neutral bounce, zero blue/purple tint) */}
            <directionalLight
                position={[-8, -2, -4]}
                intensity={0.55}
                color={moodProfile.fillColor}
            />

            {/* High-Angle Alabaster Rim Light (Sculpts chiseled basalt & obsidian edges) */}
            <directionalLight
                ref={rimLightRef}
                position={[0, 9, -7]}
                intensity={moodProfile.rimBase + 0.95}
                color={moodProfile.rimColor}
            />

            {/* Subtle Obsidian Ambient Fill */}
            <ambientLight intensity={moodProfile.ambient} color="#111010" />

            {/* Scene 6 Monumental Portal Warm Threshold Light */}
            <pointLight
                ref={portalLightRef}
                position={[0, -1.5, 0.5]}
                intensity={0.02}
                distance={15}
                decay={2}
                color="#fff0d9"
            />

            {/* Architectural Studio Ground Plane (Receives monolith cast shadows) */}
            {quality !== 'minimal' && (
                <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, -3.8, 0]}
                    receiveShadow
                >
                    <planeGeometry args={[40, 40]} />
                    <shadowMaterial opacity={0.42} />
                </mesh>
            )}
        </group>
    );
};
