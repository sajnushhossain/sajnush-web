import React, { useRef, useEffect, useState } from 'react';
import {
    masterTimeline,
    SCENES,
    SceneMeta,
} from '../../animations/masterTimeline';
import { resolveLivingArchitectureConfig } from '../../animations/livingArchitectureConfig';
import { Awakening } from '../scenes/Awakening';
import { Identity } from '../scenes/Identity';
import { Creation } from '../scenes/Creation';
import { Perspective } from '../scenes/Perspective';
import { Connection } from '../scenes/Connection';
import { ProjectViewer } from '../interface/ProjectViewer';
import { PhotographyViewer } from '../interface/PhotographyViewer';
import { Project } from '../../data/projects';
import { PhotoItem } from '../../data/photography';
import { mapCmsPhotograph } from '../../data/mapCmsPhotograph';

interface SceneManagerProps {
    scenes?: SceneMeta[];
    profile?: any;
    projects?: any[];
    heroProject?: any;
    collections?: any[];
    featuredCollection?: any;
    featuredPhotos?: any[];
    skillCategories?: any[];
    skills?: any[];
    services?: any[];
    equipment?: any[];
    workflowSteps?: any[];
    testimonials?: any[];
    socialLinks?: any[];
    settings?: any;
    status?: string;
}

export const SceneManager: React.FC<SceneManagerProps> = ({
    scenes = SCENES,
    profile,
    projects = [],
    heroProject,
    collections = [],
    featuredCollection,
    featuredPhotos = [],
    skillCategories = [],
    skills = [],
    services = [],
    equipment = [],
    workflowSteps = [],
    testimonials = [],
    socialLinks = [],
    settings = {},
    status,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [selectedProject, setSelectedProject] = useState<Project | null>(
        null,
    );
    const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);

    // Flatten all published CMS photos (featured + collections) for smooth lightbox prev/next navigation
    const allPhotos = React.useMemo(() => {
        const map = new Map<string, PhotoItem>();
        featuredPhotos.forEach((p) => {
            const item = mapCmsPhotograph(p, p.collection?.title || '');
            map.set(item.id, item);
        });
        collections.forEach((c) => {
            (c.published_photographs || c.photographs || []).forEach(
                (p: any) => {
                    const item = mapCmsPhotograph(p, c.title);
                    if (!map.has(item.id)) {
                        map.set(item.id, item);
                    }
                },
            );
        });
        return Array.from(map.values());
    }, [collections, featuredPhotos]);

    const livingConfig = React.useMemo(
        () => resolveLivingArchitectureConfig(settings),
        [settings],
    );

    const sceneSignature = scenes.map((s) => s.key).join(',');

    const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
        typeof window !== 'undefined'
            ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false,
    );

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setPrefersReducedMotion(mq.matches);
        const onChange = (e: MediaQueryListEvent) =>
            setPrefersReducedMotion(e.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        if (!containerRef.current) return;
        masterTimeline.setScenes(scenes);
        const reducedMotion =
            livingConfig.reducedMotionMode === 'force_static' ||
            livingConfig.reducedMotionMode === 'force_minimal_3d' ||
            prefersReducedMotion;
        const cleanup = masterTimeline.init(containerRef.current, {
            scrubInertia: livingConfig.scrubInertia,
            reducedMotion,
        });
        return () => cleanup();
    }, [
        livingConfig.scrubInertia,
        livingConfig.reducedMotionMode,
        prefersReducedMotion,
        sceneSignature,
    ]);

    const handleNextPhoto = () => {
        if (!selectedPhoto || allPhotos.length === 0) return;
        const idx = allPhotos.findIndex((p) => p.id === selectedPhoto.id);
        setSelectedPhoto(
            idx !== -1 && idx < allPhotos.length - 1
                ? allPhotos[idx + 1]
                : allPhotos[0],
        );
    };

    const handlePrevPhoto = () => {
        if (!selectedPhoto || allPhotos.length === 0) return;
        const idx = allPhotos.findIndex((p) => p.id === selectedPhoto.id);
        setSelectedPhoto(
            idx > 0 ? allPhotos[idx - 1] : allPhotos[allPhotos.length - 1],
        );
    };

    const renderScene = (scene: SceneMeta) => {
        switch (scene.key) {
            case 'awakening':
                return (
                    <Awakening
                        key={scene.key}
                        scenes={scenes}
                        roomIndex={scene.index}
                        profile={profile}
                        settings={settings}
                    />
                );
            case 'identity':
                return (
                    <Identity
                        key={scene.key}
                        roomIndex={scene.index}
                        profile={profile}
                        settings={settings}
                    />
                );
            case 'laboratory':
                return (
                    <Creation
                        key={scene.key}
                        roomIndex={scene.index}
                        onSelectProject={(proj) => setSelectedProject(proj)}
                        profile={profile}
                        projects={projects}
                        heroProject={heroProject}
                        skillCategories={skillCategories}
                        skills={skills}
                        services={services}
                    />
                );
            case 'museum':
                return (
                    <Perspective
                        key={scene.key}
                        roomIndex={scene.index}
                        onSelectPhoto={(photo) => setSelectedPhoto(photo)}
                        profile={profile}
                        collections={collections}
                        featuredCollection={featuredCollection}
                        featuredPhotos={featuredPhotos}
                        equipment={equipment}
                    />
                );
            case 'connection':
                return (
                    <Connection
                        key={scene.key}
                        roomIndex={scene.index}
                        profile={profile}
                        workflowSteps={workflowSteps}
                        testimonials={testimonials}
                        socialLinks={socialLinks}
                        settings={settings}
                        status={status}
                    />
                );
        }
    };

    return (
        <div ref={containerRef} className="relative z-10 w-full">
            {scenes.map((scene) => renderScene(scene))}

            {/* Modals & Overlays */}
            <ProjectViewer
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
            />

            <PhotographyViewer
                photo={selectedPhoto}
                items={allPhotos}
                onSelect={(photo) => setSelectedPhoto(photo)}
                onClose={() => setSelectedPhoto(null)}
                onNext={allPhotos.length > 1 ? handleNextPhoto : undefined}
                onPrev={allPhotos.length > 1 ? handlePrevPhoto : undefined}
            />
        </div>
    );
};
