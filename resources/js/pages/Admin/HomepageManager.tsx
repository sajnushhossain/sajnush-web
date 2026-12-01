import React, { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import {
    FormInput,
    FormTextarea,
    FormSelect,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import {
    Save,
    Sparkles,
    Star,
    Camera,
    Code2,
    GripVertical,
    Sliders,
    Eye,
    EyeOff,
    History,
    ArrowUp,
    ArrowDown,
    Folder,
    Layers,
} from 'lucide-react';
import { SCENES, SceneKey } from '../../animations/masterTimeline';
import type { ReducedMotionMode } from '../../animations/livingArchitectureConfig';

const DEFAULT_SCENE_ORDER: SceneKey[] = SCENES.map((s) => s.key);
const DEFAULT_SCENE_VISIBILITY: Record<SceneKey, boolean> = {
    awakening: true,
    identity: true,
    laboratory: true,
    museum: true,
    connection: true,
};
const SCENE_META_BY_KEY = Object.fromEntries(
    SCENES.map((s) => [s.key, s]),
) as Record<SceneKey, (typeof SCENES)[number]>;

interface HomepageManagerProps {
    homepage: {
        hero_project_id: number | null;
        featured_collection_id: number | null;
        homepage_intro: string;
        headline: string;
        developer_intro: string;
        photography_intro: string;
        featured_project_ids: number[];
        featured_photograph_ids: number[];
        scene_order?: SceneKey[];
        scene_visibility?: Record<SceneKey, boolean>;
        anim_enabled: boolean;
        anim_quality: 'auto' | 'high' | 'balanced' | 'minimal';
        anim_scrub_inertia: number;
        anim_fragment_density: number;
        anim_parallax_strength: number;
        anim_lighting_mood:
            | 'gallery_quartz'
            | 'obsidian_monolith'
            | 'dramatic_chiaroscuro';
        anim_ambient_float: boolean;
        anim_mobile_fallback: boolean;
        anim_reduced_motion_mode?: ReducedMotionMode;
    };
    projects: Array<{
        id: number;
        slug: string;
        title: string;
        category: string;
        is_featured: boolean;
        is_published: boolean;
        publish_status?: string;
        sort_order?: number;
    }>;
    collections: Array<{
        id: number;
        slug: string;
        title: string;
        subtitle?: string;
        is_published: boolean;
        publish_status?: string;
        published_photographs_count?: number;
        sort_order?: number;
    }>;
    photographs: Array<{
        id: number;
        title: string;
        collection_slug?: string | null;
        thumbnail_url?: string | null;
        is_featured: boolean;
        is_published: boolean;
        publish_status?: string;
    }>;
    recentRevisionsCount?: number;
}

export default function HomepageManager({
    homepage,
    projects,
    collections,
    photographs,
    recentRevisionsCount = 0,
}: HomepageManagerProps) {
    const [orderedProjects, setOrderedProjects] = useState(projects);
    const [orderedCollections, setOrderedCollections] = useState(collections);
    const [dragProjectId, setDragProjectId] = useState<number | null>(null);
    const [dragCollectionId, setDragCollectionId] = useState<number | null>(
        null,
    );
    const [dragSceneKey, setDragSceneKey] = useState<SceneKey | null>(null);
    const [savingOrder, setSavingOrder] = useState<string | null>(null);

    useEffect(() => {
        setOrderedProjects(projects);
    }, [projects]);

    useEffect(() => {
        setOrderedCollections(collections);
    }, [collections]);

    const { data, setData, post, processing, errors } = useForm({
        hero_project_id: homepage.hero_project_id
            ? String(homepage.hero_project_id)
            : '',
        featured_collection_id: homepage.featured_collection_id
            ? String(homepage.featured_collection_id)
            : '',
        homepage_intro: homepage.homepage_intro || '',
        headline: homepage.headline || '',
        developer_intro: homepage.developer_intro || '',
        photography_intro: homepage.photography_intro || '',
        featured_project_ids: homepage.featured_project_ids || [],
        featured_photograph_ids: homepage.featured_photograph_ids || [],
        scene_order:
            homepage.scene_order && homepage.scene_order.length > 0
                ? homepage.scene_order
                : DEFAULT_SCENE_ORDER,
        scene_visibility: {
            ...DEFAULT_SCENE_VISIBILITY,
            ...homepage.scene_visibility,
        },
        anim_enabled: homepage.anim_enabled ?? true,
        anim_quality: homepage.anim_quality || 'auto',
        anim_scrub_inertia: homepage.anim_scrub_inertia ?? 0.85,
        anim_fragment_density: homepage.anim_fragment_density ?? 1.0,
        anim_parallax_strength: homepage.anim_parallax_strength ?? 0.42,
        anim_lighting_mood: homepage.anim_lighting_mood || 'gallery_quartz',
        anim_ambient_float: homepage.anim_ambient_float ?? true,
        anim_mobile_fallback: homepage.anim_mobile_fallback ?? true,
        anim_reduced_motion_mode: (homepage.anim_reduced_motion_mode ||
            'respect_system') as ReducedMotionMode,
    });

    const moveSceneByDelta = (idx: number, delta: -1 | 1) => {
        const target = idx + delta;
        if (target < 0 || target >= data.scene_order.length) return;
        const next = [...data.scene_order];
        const [moved] = next.splice(idx, 1);
        next.splice(target, 0, moved);
        setData('scene_order', next);
    };

    const reorderScenes = (fromKey: SceneKey, toKey: SceneKey) => {
        if (fromKey === toKey) return;
        const next = [...data.scene_order];
        const fromIdx = next.indexOf(fromKey);
        const toIdx = next.indexOf(toKey);
        if (fromIdx === -1 || toIdx === -1) return;
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        setData('scene_order', next);
    };

    const toggleSceneVisibility = (key: SceneKey) => {
        setData('scene_visibility', {
            ...data.scene_visibility,
            [key]: !data.scene_visibility[key],
        });
    };

    const visibleSceneCount = data.scene_order.filter(
        (key) => data.scene_visibility[key],
    ).length;

    const toggleProject = (id: number) => {
        const exists = data.featured_project_ids.includes(id);
        setData(
            'featured_project_ids',
            exists
                ? data.featured_project_ids.filter((item) => item !== id)
                : [...data.featured_project_ids, id],
        );
    };

    const togglePhotograph = (id: number) => {
        const exists = data.featured_photograph_ids.includes(id);
        setData(
            'featured_photograph_ids',
            exists
                ? data.featured_photograph_ids.filter((item) => item !== id)
                : [...data.featured_photograph_ids, id],
        );
    };

    const persistOrder = (type: 'project' | 'collection', ids: number[]) => {
        setSavingOrder(type);
        router.post(
            `/admin/reorder/${type}`,
            { ordered_ids: ids },
            {
                preserveScroll: true,
                onFinish: () => setSavingOrder(null),
            },
        );
    };

    const reorderList = <T extends { id: number }>(
        list: T[],
        fromId: number,
        toId: number,
    ): T[] => {
        if (fromId === toId) return list;
        const next = [...list];
        const fromIdx = next.findIndex((item) => item.id === fromId);
        const toIdx = next.findIndex((item) => item.id === toId);
        if (fromIdx === -1 || toIdx === -1) return list;
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return next;
    };

    const moveItemByDelta = <T extends { id: number }>(
        list: T[],
        idx: number,
        delta: -1 | 1,
        setter: (next: T[]) => void,
        type: 'project' | 'collection',
    ) => {
        const target = idx + delta;
        if (target < 0 || target >= list.length) return;
        const next = [...list];
        const [moved] = next.splice(idx, 1);
        next.splice(target, 0, moved);
        setter(next);
        persistOrder(
            type,
            next.map((i) => i.id),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/homepage', { preserveScroll: true });
    };

    return (
        <ControlRoomLayout
            title="Homepage Scene, 3D & Exhibition Manager"
            subtitle="Configure hero spotlights, Living Architecture 3D animation parameters, drag-and-drop ordering, and exhibition curation."
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/admin/revisions?type=homepage"
                        className="inline-flex items-center gap-1.5 rounded border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-xs text-[#a1a1aa] transition-colors hover:bg-[#1c1c1c] hover:text-white"
                    >
                        <History size={13} />
                        <span>Revisions ({recentRevisionsCount})</span>
                    </Link>
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-xs text-[#d4d4d8] transition-colors hover:bg-[#1c1c1c] hover:text-white"
                    >
                        <Eye size={13} />
                        <span>Live Preview</span>
                    </a>
                    <Button
                        variant="primary"
                        onClick={handleSubmit}
                        loading={processing}
                        icon={<Save size={14} />}
                    >
                        Save All Changes
                    </Button>
                </div>
            }
        >
            <Head title="Homepage & Scene Manager — Sajnush Control Room" />

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* 1. Hero & Scene Copy Editor */}
                <div className="space-y-5 rounded-lg border border-[#242424] bg-[#111111] p-5 sm:p-6">
                    <div className="flex items-center gap-2.5 border-b border-[#202020] pb-3">
                        <Sparkles size={16} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Homepage Scene Editor &amp; Primary Spotlights
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormSelect
                            label="Hero Featured Project"
                            value={data.hero_project_id}
                            onChange={(e) =>
                                setData('hero_project_id', e.target.value)
                            }
                            error={errors.hero_project_id}
                            options={[
                                {
                                    value: '',
                                    label: '— Auto-select first featured project —',
                                },
                                ...orderedProjects.map((p) => ({
                                    value: String(p.id),
                                    label: `${p.title} (${p.publish_status || (p.is_published ? 'published' : 'draft')})`,
                                })),
                            ]}
                        />

                        <FormSelect
                            label="Featured Photography Exhibition"
                            value={data.featured_collection_id}
                            onChange={(e) =>
                                setData(
                                    'featured_collection_id',
                                    e.target.value,
                                )
                            }
                            error={errors.featured_collection_id}
                            options={[
                                {
                                    value: '',
                                    label: '— Auto-select first published collection —',
                                },
                                ...orderedCollections.map((c) => ({
                                    value: String(c.id),
                                    label: `${c.title} (${c.publish_status || (c.is_published ? 'published' : 'draft')})`,
                                })),
                            ]}
                        />
                    </div>

                    <FormInput
                        label="Hero Dual-Identity Headline"
                        value={data.headline}
                        onChange={(e) => setData('headline', e.target.value)}
                        error={errors.headline}
                        placeholder="Laravel Full-Stack Developer · 3D Web Creator · Documentary Photographer"
                    />

                    <FormTextarea
                        label="Homepage Identity Introduction"
                        value={data.homepage_intro}
                        onChange={(e) =>
                            setData('homepage_intro', e.target.value)
                        }
                        error={errors.homepage_intro}
                        rows={3}
                        placeholder="Concise introduction displayed in the homepage identity section..."
                    />

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormTextarea
                            label="Developer Laboratory Introduction"
                            value={data.developer_intro}
                            onChange={(e) =>
                                setData('developer_intro', e.target.value)
                            }
                            rows={3}
                        />
                        <FormTextarea
                            label="Photography Museum Introduction"
                            value={data.photography_intro}
                            onChange={(e) =>
                                setData('photography_intro', e.target.value)
                            }
                            rows={3}
                        />
                    </div>
                </div>

                {/* 2. Exhibition Scene Order & Section Visibility */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2.5">
                            <Layers size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Exhibition Scene Order &amp; Section Visibility
                                ({visibleSceneCount}/{data.scene_order.length}{' '}
                                active)
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#777777]">
                            Drag handles or use ↑/↓ arrows · Saved with
                            &ldquo;Save All Changes&rdquo;
                        </span>
                    </div>

                    {errors.scene_visibility && (
                        <div className="rounded border border-rose-900/70 bg-rose-950/40 p-3 font-mono text-xs text-rose-300">
                            {errors.scene_visibility}
                        </div>
                    )}

                    <div className="space-y-2.5">
                        {data.scene_order.map((sceneKey, idx) => {
                            const meta = SCENE_META_BY_KEY[sceneKey];
                            if (!meta) return null;
                            const isVisible =
                                data.scene_visibility[sceneKey] !== false;
                            return (
                                <div
                                    key={sceneKey}
                                    draggable
                                    onDragStart={() =>
                                        setDragSceneKey(sceneKey)
                                    }
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={() => {
                                        if (!dragSceneKey) return;
                                        reorderScenes(dragSceneKey, sceneKey);
                                        setDragSceneKey(null);
                                    }}
                                    className={`flex flex-wrap items-center justify-between gap-3 rounded border p-3.5 font-mono transition-all sm:flex-nowrap ${
                                        isVisible
                                            ? 'border-[#2e2d2a] bg-[#161616] text-[#f4f4f5]'
                                            : 'border-[#1f1f1f] bg-[#101010] text-[#666666] opacity-75'
                                    }`}
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <GripVertical
                                            size={15}
                                            className="shrink-0 cursor-grab text-[#555555]"
                                        />
                                        <span className="w-7 shrink-0 text-[10px] text-[#777777]">
                                            #{String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="truncate text-xs font-medium">
                                                {meta.title}
                                            </div>
                                            <div className="truncate text-[10px] text-[#777777]">
                                                {meta.subtitle}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveSceneByDelta(idx, -1)
                                            }
                                            disabled={idx === 0}
                                            title="Move Scene Up"
                                            className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white disabled:opacity-30"
                                        >
                                            <ArrowUp size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveSceneByDelta(idx, 1)
                                            }
                                            disabled={
                                                idx ===
                                                data.scene_order.length - 1
                                            }
                                            title="Move Scene Down"
                                            className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white disabled:opacity-30"
                                        >
                                            <ArrowDown size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleSceneVisibility(sceneKey)
                                            }
                                            className={`flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-[10px] transition-colors ${
                                                isVisible
                                                    ? 'border-[#6b6862] bg-[#262522] text-bone'
                                                    : 'border-[#262626] bg-[#141414] text-[#777777] hover:text-white'
                                            }`}
                                        >
                                            {isVisible ? (
                                                <Eye size={11} />
                                            ) : (
                                                <EyeOff size={11} />
                                            )}
                                            <span>
                                                {isVisible
                                                    ? 'Visible'
                                                    : 'Hidden'}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Living Architecture 3D & Exhibition Settings */}
                <div className="space-y-5 rounded-lg border border-[#242424] bg-[#111111] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2.5">
                            <Sliders size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Living Architecture 3D &amp; Exhibition Settings
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#777777]">
                            Persisted in Laravel DB · Live-synced to WebGL Scene
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <FormSelect
                            label="3D Render Quality Tier"
                            value={data.anim_quality}
                            onChange={(e) =>
                                setData(
                                    'anim_quality',
                                    e.target.value as
                                        | 'auto'
                                        | 'high'
                                        | 'balanced'
                                        | 'minimal',
                                )
                            }
                            error={errors.anim_quality}
                            options={[
                                {
                                    value: 'auto',
                                    label: 'Auto Adaptive (Recommended)',
                                },
                                {
                                    value: 'high',
                                    label: 'High (84 Shards · 2K Shadows · Studio IBL)',
                                },
                                {
                                    value: 'balanced',
                                    label: 'Balanced (60 Shards · 1K Shadows)',
                                },
                                {
                                    value: 'minimal',
                                    label: 'Minimal (36 Shards · Zero Shadows)',
                                },
                            ]}
                        />

                        <FormSelect
                            label="Cinematic Studio Lighting Mood"
                            value={data.anim_lighting_mood}
                            onChange={(e) =>
                                setData(
                                    'anim_lighting_mood',
                                    e.target.value as
                                        | 'gallery_quartz'
                                        | 'obsidian_monolith'
                                        | 'dramatic_chiaroscuro',
                                )
                            }
                            error={errors.anim_lighting_mood}
                            options={[
                                {
                                    value: 'gallery_quartz',
                                    label: 'Gallery Quartz (Warm Museum Key)',
                                },
                                {
                                    value: 'obsidian_monolith',
                                    label: 'Obsidian Monolith (High Rim Contrast)',
                                },
                                {
                                    value: 'dramatic_chiaroscuro',
                                    label: 'Dramatic Chiaroscuro (Deep Shadow)',
                                },
                            ]}
                        />

                        <FormSelect
                            label="Reduced-Motion Fallback Policy"
                            value={data.anim_reduced_motion_mode}
                            onChange={(e) =>
                                setData(
                                    'anim_reduced_motion_mode',
                                    e.target.value as ReducedMotionMode,
                                )
                            }
                            error={errors.anim_reduced_motion_mode}
                            options={[
                                {
                                    value: 'respect_system',
                                    label: 'Respect OS Reduced-Motion (Recommended)',
                                },
                                {
                                    value: 'force_minimal_3d',
                                    label: 'Force Minimal 3D On-Demand Mode',
                                },
                                {
                                    value: 'force_static',
                                    label: 'Force Static Architectural Fallback (No WebGL)',
                                },
                            ]}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-2 rounded border border-[#242424] bg-[#151515] p-3.5">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                                <span className="text-[#a1a1aa]">
                                    Scroll Scrub Inertia
                                </span>
                                <span className="text-white">
                                    {Number(data.anim_scrub_inertia).toFixed(2)}
                                    s
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0.2}
                                max={2.0}
                                step={0.05}
                                value={data.anim_scrub_inertia}
                                onChange={(e) =>
                                    setData(
                                        'anim_scrub_inertia',
                                        parseFloat(e.target.value),
                                    )
                                }
                                className="w-full accent-[#f4f4f5]"
                            />
                        </div>

                        <div className="space-y-2 rounded border border-[#242424] bg-[#151515] p-3.5">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                                <span className="text-[#a1a1aa]">
                                    Stone Fragment Density
                                </span>
                                <span className="text-white">
                                    {Math.round(
                                        Number(data.anim_fragment_density) *
                                            100,
                                    )}
                                    %
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0.35}
                                max={1.0}
                                step={0.05}
                                value={data.anim_fragment_density}
                                onChange={(e) =>
                                    setData(
                                        'anim_fragment_density',
                                        parseFloat(e.target.value),
                                    )
                                }
                                className="w-full accent-[#f4f4f5]"
                            />
                        </div>

                        <div className="space-y-2 rounded border border-[#242424] bg-[#151515] p-3.5">
                            <div className="flex items-center justify-between font-mono text-[11px]">
                                <span className="text-[#a1a1aa]">
                                    Camera Parallax
                                </span>
                                <span className="text-white">
                                    {Number(
                                        data.anim_parallax_strength,
                                    ).toFixed(2)}
                                </span>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={1.0}
                                step={0.05}
                                value={data.anim_parallax_strength}
                                onChange={(e) =>
                                    setData(
                                        'anim_parallax_strength',
                                        parseFloat(e.target.value),
                                    )
                                }
                                className="w-full accent-[#f4f4f5]"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                        <FormCheckbox
                            label="Enable Living Architecture 3D Canvas"
                            checked={data.anim_enabled}
                            onChange={(e) =>
                                setData('anim_enabled', e.target.checked)
                            }
                        />
                        <FormCheckbox
                            label="Subtle Ambient Stone Buoyancy"
                            checked={data.anim_ambient_float}
                            onChange={(e) =>
                                setData('anim_ambient_float', e.target.checked)
                            }
                        />
                        <FormCheckbox
                            label="Safe Architectural Mobile Fallback"
                            checked={data.anim_mobile_fallback}
                            onChange={(e) =>
                                setData(
                                    'anim_mobile_fallback',
                                    e.target.checked,
                                )
                            }
                        />
                    </div>
                </div>

                {/* 3. Drag-and-Drop Development Projects Ordering & Featured Selection */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2.5">
                            <Code2 size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Development Projects · Drag to Reorder &amp;
                                Star Featured (
                                {data.featured_project_ids.length})
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#777777]">
                            {savingOrder === 'project'
                                ? 'Saving order...'
                                : 'Drag handles or use ↑/↓ arrows'}
                        </span>
                    </div>

                    {orderedProjects.length === 0 ? (
                        <p className="font-mono text-xs text-[#777777]">
                            No development projects created yet.
                        </p>
                    ) : (
                        <div className="space-y-2.5">
                            {orderedProjects.map((proj, idx) => {
                                const selected =
                                    data.featured_project_ids.includes(proj.id);
                                return (
                                    <div
                                        key={proj.id}
                                        draggable
                                        onDragStart={() =>
                                            setDragProjectId(proj.id)
                                        }
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => {
                                            if (dragProjectId === null) return;
                                            const next = reorderList(
                                                orderedProjects,
                                                dragProjectId,
                                                proj.id,
                                            );
                                            setOrderedProjects(next);
                                            setDragProjectId(null);
                                            persistOrder(
                                                'project',
                                                next.map((p) => p.id),
                                            );
                                        }}
                                        className={`flex flex-wrap items-center justify-between gap-3 rounded border p-3.5 font-mono transition-all sm:flex-nowrap ${
                                            selected
                                                ? 'border-[#4b4944] bg-[#181818] text-white'
                                                : 'border-[#242424] bg-[#141414] text-[#a1a1aa] hover:border-[#383838]'
                                        }`}
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <GripVertical
                                                size={15}
                                                className="shrink-0 cursor-grab text-[#555555]"
                                            />
                                            <span className="w-6 shrink-0 text-[10px] text-[#666666]">
                                                #
                                                {String(idx + 1).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="truncate text-xs font-medium text-[#f4f4f5]">
                                                    {proj.title}
                                                </div>
                                                <div className="text-[10px] text-[#777777]">
                                                    {proj.category} ·{' '}
                                                    <span className="uppercase">
                                                        {proj.publish_status ||
                                                            (proj.is_published
                                                                ? 'published'
                                                                : 'draft')}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    moveItemByDelta(
                                                        orderedProjects,
                                                        idx,
                                                        -1,
                                                        setOrderedProjects,
                                                        'project',
                                                    )
                                                }
                                                disabled={idx === 0}
                                                title="Move Up"
                                                className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white disabled:opacity-30"
                                            >
                                                <ArrowUp size={12} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    moveItemByDelta(
                                                        orderedProjects,
                                                        idx,
                                                        1,
                                                        setOrderedProjects,
                                                        'project',
                                                    )
                                                }
                                                disabled={
                                                    idx ===
                                                    orderedProjects.length - 1
                                                }
                                                title="Move Down"
                                                className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white disabled:opacity-30"
                                            >
                                                <ArrowDown size={12} />
                                            </button>
                                            <a
                                                href={`/admin/preview/project/${proj.id}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                title="Live Case Study Preview"
                                                className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white"
                                            >
                                                <Eye size={12} />
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleProject(proj.id)
                                                }
                                                className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-[10px] transition-colors ${
                                                    selected
                                                        ? 'border-[#6b6862] bg-[#262522] text-bone'
                                                        : 'border-[#2a2a2a] bg-[#1a1a1a] text-[#777777] hover:text-white'
                                                }`}
                                            >
                                                <Star
                                                    size={11}
                                                    className={
                                                        selected
                                                            ? 'fill-current'
                                                            : ''
                                                    }
                                                />
                                                <span>
                                                    {selected
                                                        ? 'Featured'
                                                        : 'Feature'}
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* 4. Drag-and-Drop Photography Exhibition Order */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2.5">
                            <Folder size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Photography Exhibition Order · Drag to Reorder
                                Collections
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#777777]">
                            {savingOrder === 'collection'
                                ? 'Saving order...'
                                : 'Controls public museum exhibition sequence'}
                        </span>
                    </div>

                    {orderedCollections.length === 0 ? (
                        <p className="font-mono text-xs text-[#777777]">
                            No collections created yet.
                        </p>
                    ) : (
                        <div className="space-y-2.5">
                            {orderedCollections.map((col, idx) => (
                                <div
                                    key={col.id}
                                    draggable
                                    onDragStart={() =>
                                        setDragCollectionId(col.id)
                                    }
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={() => {
                                        if (dragCollectionId === null) return;
                                        const next = reorderList(
                                            orderedCollections,
                                            dragCollectionId,
                                            col.id,
                                        );
                                        setOrderedCollections(next);
                                        setDragCollectionId(null);
                                        persistOrder(
                                            'collection',
                                            next.map((c) => c.id),
                                        );
                                    }}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#242424] bg-[#141414] p-3.5 font-mono hover:border-[#383838] sm:flex-nowrap"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <GripVertical
                                            size={15}
                                            className="shrink-0 cursor-grab text-[#555555]"
                                        />
                                        <span className="w-6 shrink-0 text-[10px] text-[#666666]">
                                            #{String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="truncate text-xs font-medium text-[#f4f4f5]">
                                                {col.title}
                                            </div>
                                            <div className="text-[10px] text-[#777777]">
                                                {col.published_photographs_count ??
                                                    0}{' '}
                                                published plates ·{' '}
                                                <span className="uppercase">
                                                    {col.publish_status ||
                                                        (col.is_published
                                                            ? 'published'
                                                            : 'draft')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveItemByDelta(
                                                    orderedCollections,
                                                    idx,
                                                    -1,
                                                    setOrderedCollections,
                                                    'collection',
                                                )
                                            }
                                            disabled={idx === 0}
                                            title="Move Up"
                                            className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white disabled:opacity-30"
                                        >
                                            <ArrowUp size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveItemByDelta(
                                                    orderedCollections,
                                                    idx,
                                                    1,
                                                    setOrderedCollections,
                                                    'collection',
                                                )
                                            }
                                            disabled={
                                                idx ===
                                                orderedCollections.length - 1
                                            }
                                            title="Move Down"
                                            className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white disabled:opacity-30"
                                        >
                                            <ArrowDown size={12} />
                                        </button>
                                        <a
                                            href={`/admin/preview/collection/${col.id}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="Preview Collection Room"
                                            className="rounded border border-[#2a2a2a] bg-[#1a1a1a] p-1.5 text-[#8e8e93] hover:text-white"
                                        >
                                            <Eye size={12} />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* 5. Featured Photographs Picker */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2.5">
                            <Camera size={16} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Featured Museum Plates (
                                {data.featured_photograph_ids.length} selected)
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#666666]">
                            Click frames to curate Featured Exhibition Strip
                        </span>
                    </div>

                    {photographs.length === 0 ? (
                        <p className="font-mono text-xs text-[#777777]">
                            No photographs uploaded yet.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                            {photographs.map((photo) => {
                                const selected =
                                    data.featured_photograph_ids.includes(
                                        photo.id,
                                    );
                                return (
                                    <button
                                        key={photo.id}
                                        type="button"
                                        onClick={() =>
                                            togglePhotograph(photo.id)
                                        }
                                        className={`group overflow-hidden rounded border text-left transition-all ${
                                            selected
                                                ? 'border-[#e6e1d7] bg-[#1a1a1a] ring-1 ring-[#e6e1d7]/40'
                                                : 'border-[#242424] bg-[#141414] hover:border-[#383838]'
                                        }`}
                                    >
                                        <div className="relative aspect-4/3 overflow-hidden bg-[#0c0c0c]">
                                            {photo.thumbnail_url && (
                                                <img
                                                    src={photo.thumbnail_url}
                                                    alt={photo.title}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover"
                                                />
                                            )}
                                            <div className="absolute top-1.5 right-1.5 rounded bg-black/75 p-1">
                                                <Star
                                                    size={11}
                                                    className={
                                                        selected
                                                            ? 'fill-bone text-bone'
                                                            : 'text-[#666666]'
                                                    }
                                                />
                                            </div>
                                        </div>
                                        <div className="p-2 font-mono">
                                            <div className="truncate text-[10px] text-[#f4f4f5]">
                                                {photo.title}
                                            </div>
                                            <div className="truncate text-[9px] text-[#666666]">
                                                {photo.collection_slug ||
                                                    'uncategorized'}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="flex justify-end">
                    <Button
                        type="submit"
                        variant="primary"
                        loading={processing}
                        icon={<Save size={14} />}
                    >
                        Save All Changes
                    </Button>
                </div>
            </form>
        </ControlRoomLayout>
    );
}
