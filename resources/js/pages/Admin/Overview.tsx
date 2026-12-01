import React, { useState } from 'react';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Modal } from '../../components/admin/Modal';
import {
    FormInput,
    FormTextarea,
    FormSelect,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import {
    Code2,
    Camera,
    Folder,
    Image as ImageIcon,
    FileText,
    ArrowUpRight,
    Plus,
    Activity,
    Layers,
    Clock,
    UploadCloud,
    UserCheck,
    HardDrive,
    Terminal,
    RefreshCw,
    AlertTriangle,
} from 'lucide-react';

interface OverviewProps {
    admin?: {
        name?: string;
        email?: string;
        role?: string;
    };
    metrics?: {
        total_projects?: number;
        published_projects?: number;
        draft_projects?: number;
        total_photographs?: number;
        published_photographs?: number;
        draft_photographs?: number;
        total_collections?: number;
        total_skills?: number;
        total_services?: number;
        unread_messages?: number;
        unverified_testimonials?: number;
        migrated_images_count?: number;
    };
    recently_updated?: Array<{
        type: string;
        title: string;
        status: string;
        updated_at: string;
    }>;
    recent_activity?: Array<{
        id: number;
        user: string;
        action: string;
        item: string;
        details?: string;
        time: string;
    }>;
    collections?: Array<{
        value: string;
        label: string;
    }>;
    dashboard_error?: string | null;
    system?: {
        environment?: string;
        php_version?: string;
        laravel_version?: string;
        database?: string;
    };
}

export default function Overview({
    metrics,
    recently_updated,
    recent_activity,
    collections,
    dashboard_error,
    system,
}: OverviewProps) {
    const [uploadPhotoModal, setUploadPhotoModal] = useState(false);
    const [createCollectionModal, setCreateCollectionModal] = useState(false);
    const [addProjectModal, setAddProjectModal] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [reloadError, setReloadError] = useState<string | null>(null);

    // Defensive defaults so missing optional data never crashes the dashboard
    const safeMetrics = {
        total_projects: metrics?.total_projects ?? 0,
        published_projects: metrics?.published_projects ?? 0,
        draft_projects: metrics?.draft_projects ?? 0,
        total_photographs: metrics?.total_photographs ?? 0,
        published_photographs: metrics?.published_photographs ?? 0,
        draft_photographs: metrics?.draft_photographs ?? 0,
        total_collections: metrics?.total_collections ?? 0,
        total_skills: metrics?.total_skills ?? 0,
        total_services: metrics?.total_services ?? 0,
        unread_messages: metrics?.unread_messages ?? 0,
        unverified_testimonials: metrics?.unverified_testimonials ?? 0,
        migrated_images_count: metrics?.migrated_images_count ?? 0,
    };

    const safeRecentlyUpdated = Array.isArray(recently_updated)
        ? recently_updated
        : [];
    const safeRecentActivity = Array.isArray(recent_activity)
        ? recent_activity
        : [];
    const safeCollections =
        Array.isArray(collections) && collections.length > 0
            ? collections
            : [
                  { value: 'harbin', label: 'Harbin Series' },
                  { value: 'cars', label: "Car's Monograph" },
                  {
                      value: 'street-jashore',
                      label: 'Street & Life in Jashore',
                  },
              ];
    const safeSystem = {
        environment: system?.environment || 'local',
        php_version: system?.php_version || '8.4',
        laravel_version: system?.laravel_version || '13',
        database: system?.database || 'sqlite',
    };

    // Photo quick form
    const photoForm = useForm({
        title: '',
        collection_slug: safeCollections[0]?.value || 'harbin',
        category: 'Monochrome',
        location: 'Jashore, Bangladesh',
        camera: 'Sony Alpha 7 IV',
        lens: 'FE 35mm F1.4 GM',
        src: '/images/photography/harbin/harbin-01.jpg',
        caption: '',
        is_published: true,
    });

    // Collection quick form
    const collectionForm = useForm({
        title: '',
        subtitle: '',
        description: '',
        cover_image: '/images/photography/harbin/cover-harbin.jpg',
        is_published: true,
    });

    // Project quick form
    const projectForm = useForm({
        title: '',
        category: 'Web Development',
        role: 'Lead Architect',
        description: '',
        technologies: 'React 19, TypeScript, Tailwind CSS 4',
        client: 'Independent Venture',
        url: '',
        github_url: '',
        is_published: true,
    });

    const handleRefreshTelemetry = () => {
        setRefreshing(true);
        setReloadError(null);
        router.reload({
            only: [
                'metrics',
                'recently_updated',
                'recent_activity',
                'collections',
                'dashboard_error',
            ],
            onFinish: () => setRefreshing(false),
            onError: () => {
                setRefreshing(false);
                setReloadError(
                    'Failed to refresh dashboard telemetry. Please try again.',
                );
            },
        });
    };

    const handlePhotoSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        photoForm.post('/admin/photography', {
            onSuccess: () => {
                setUploadPhotoModal(false);
                photoForm.reset();
            },
        });
    };

    const handleCollectionSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        collectionForm.post('/admin/collections', {
            onSuccess: () => {
                setCreateCollectionModal(false);
                collectionForm.reset();
            },
        });
    };

    const handleProjectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        projectForm.post('/admin/projects', {
            onSuccess: () => {
                setAddProjectModal(false);
                projectForm.reset();
            },
        });
    };

    return (
        <ControlRoomLayout
            title="System Overview"
            subtitle="Operational command center, asset telemetry, and quick content management."
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        variant="secondary"
                        onClick={handleRefreshTelemetry}
                        loading={refreshing}
                        icon={<RefreshCw size={14} />}
                    >
                        Refresh
                    </Button>
                    <Button
                        variant="secondary"
                        onClick={() => setUploadPhotoModal(true)}
                        icon={<UploadCloud size={14} />}
                    >
                        Upload Photo
                    </Button>
                    <Button
                        variant="primary"
                        onClick={() => setAddProjectModal(true)}
                        icon={<Plus size={14} />}
                    >
                        New Project
                    </Button>
                </div>
            }
        >
            <Head title="Overview — Sajnush Control Room" />

            {/* Non-fatal Backend / Reload Error Banner */}
            {(dashboard_error || reloadError) && (
                <div className="flex items-center justify-between gap-4 rounded-lg border border-rose-900/60 bg-[#1f1111] p-4 font-mono text-xs text-rose-300">
                    <div className="flex items-center gap-2.5">
                        <AlertTriangle
                            size={16}
                            className="shrink-0 text-rose-400"
                        />
                        <span>{reloadError || dashboard_error}</span>
                    </div>
                    <Button
                        variant="secondary"
                        onClick={handleRefreshTelemetry}
                        loading={refreshing}
                    >
                        Retry
                    </Button>
                </div>
            )}

            {/* Metric KPI Cards (with clean loading state during telemetry refresh) */}
            {refreshing ? (
                <div
                    aria-busy="true"
                    aria-label="Refreshing dashboard metrics"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {[0, 1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="animate-pulse space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5"
                        >
                            <div className="h-3 w-28 rounded bg-[#1f1f1f]" />
                            <div className="h-8 w-20 rounded bg-[#1f1f1f]" />
                            <div className="h-3 w-full rounded bg-[#1a1a1a] pt-2" />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Published Projects */}
                    <div className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5">
                        <div className="flex items-center justify-between text-[#8e8e93]">
                            <span className="font-mono text-[10px] tracking-widest uppercase">
                                Published Projects
                            </span>
                            <Code2 size={16} />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-light text-[#f4f4f5]">
                                {safeMetrics.published_projects}
                            </span>
                            <span className="font-mono text-xs text-[#8e8e93]">
                                / {safeMetrics.total_projects} total
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#1c1c1c] pt-2 font-mono text-[11px] text-[#777777]">
                            <span>{safeMetrics.draft_projects} in Draft</span>
                            <Link
                                href="/admin/projects"
                                className="flex items-center gap-0.5 text-[#8e8e93] hover:text-white"
                            >
                                Manage &rarr;
                            </Link>
                        </div>
                    </div>

                    {/* Total Photographs */}
                    <div className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5">
                        <div className="flex items-center justify-between text-[#8e8e93]">
                            <span className="font-mono text-[10px] tracking-widest uppercase">
                                Photographic Plates
                            </span>
                            <Camera size={16} />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-light text-[#f4f4f5]">
                                {safeMetrics.total_photographs}
                            </span>
                            <span className="font-mono text-xs text-emerald-400">
                                {safeMetrics.published_photographs} live
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#1c1c1c] pt-2 font-mono text-[11px] text-[#777777]">
                            <span>
                                {safeMetrics.draft_photographs} unpublished
                            </span>
                            <Link
                                href="/admin/photography"
                                className="flex items-center gap-0.5 text-[#8e8e93] hover:text-white"
                            >
                                Gallery &rarr;
                            </Link>
                        </div>
                    </div>

                    {/* Photo Collections */}
                    <div className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5">
                        <div className="flex items-center justify-between text-[#8e8e93]">
                            <span className="font-mono text-[10px] tracking-widest uppercase">
                                Curated Collections
                            </span>
                            <Folder size={16} />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-light text-[#f4f4f5]">
                                {safeMetrics.total_collections}
                            </span>
                            <span className="font-mono text-xs text-[#8e8e93]">
                                Series
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#1c1c1c] pt-2 font-mono text-[11px] text-[#777777]">
                            <span>
                                {safeMetrics.total_skills} Skills &middot;{' '}
                                {safeMetrics.total_services} Services
                            </span>
                            <Link
                                href="/admin/collections"
                                className="flex items-center gap-0.5 text-[#8e8e93] hover:text-white"
                            >
                                Series &rarr;
                            </Link>
                        </div>
                    </div>

                    {/* Messages & Reviews */}
                    <div className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5">
                        <div className="flex items-center justify-between text-[#8e8e93]">
                            <span className="font-mono text-[10px] tracking-widest uppercase">
                                Pending Reviews
                            </span>
                            <FileText size={16} />
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-light text-[#f4f4f5]">
                                {safeMetrics.unread_messages}
                            </span>
                            <span className="font-mono text-xs text-amber-400">
                                Inquiries
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#1c1c1c] pt-2 font-mono text-[11px] text-[#777777]">
                            <span>
                                {safeMetrics.unverified_testimonials} Unverified
                                Reviews
                            </span>
                            <Link
                                href="/admin/messages"
                                className="flex items-center gap-0.5 text-[#8e8e93] hover:text-white"
                            >
                                Inbox &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Action Dock */}
            <div className="rounded-lg border border-[#242424] bg-[#111111] p-5">
                <div className="mb-4 font-mono text-xs tracking-wider text-[#8e8e93] uppercase">
                    Fast Administrative Actions
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                    <Link
                        href="/admin/media"
                        className="group rounded border border-[#262626] bg-[#171717] p-3 text-left transition-all hover:bg-[#1e1e1e]"
                    >
                        <div className="flex items-center justify-between text-[#8e8e93] group-hover:text-white">
                            <ImageIcon size={16} />
                            <ArrowUpRight size={13} />
                        </div>
                        <div className="mt-2 font-mono text-xs font-medium text-[#f4f4f5]">
                            Media Library
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#666666]">
                            Asset DAM & EXIF
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setUploadPhotoModal(true)}
                        className="group rounded border border-[#262626] bg-[#171717] p-3 text-left transition-all hover:bg-[#1e1e1e]"
                    >
                        <div className="flex items-center justify-between text-[#8e8e93] group-hover:text-white">
                            <Camera size={16} />
                            <ArrowUpRight size={13} />
                        </div>
                        <div className="mt-2 font-mono text-xs font-medium text-[#f4f4f5]">
                            Upload Photograph
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#666666]">
                            Register new high-res plate
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setCreateCollectionModal(true)}
                        className="group rounded border border-[#262626] bg-[#171717] p-3 text-left transition-all hover:bg-[#1e1e1e]"
                    >
                        <div className="flex items-center justify-between text-[#8e8e93] group-hover:text-white">
                            <Folder size={16} />
                            <ArrowUpRight size={13} />
                        </div>
                        <div className="mt-2 font-mono text-xs font-medium text-[#f4f4f5]">
                            Create Collection
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#666666]">
                            Curate new photo archive
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setAddProjectModal(true)}
                        className="group rounded border border-[#262626] bg-[#171717] p-3 text-left transition-all hover:bg-[#1e1e1e]"
                    >
                        <div className="flex items-center justify-between text-[#8e8e93] group-hover:text-white">
                            <Code2 size={16} />
                            <ArrowUpRight size={13} />
                        </div>
                        <div className="mt-2 font-mono text-xs font-medium text-[#f4f4f5]">
                            Add Dev Project
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#666666]">
                            Publish software showcase
                        </div>
                    </button>

                    <Link
                        href="/admin/profile"
                        className="group rounded border border-[#262626] bg-[#171717] p-3 text-left transition-all hover:bg-[#1e1e1e]"
                    >
                        <div className="flex items-center justify-between text-[#8e8e93] group-hover:text-white">
                            <UserCheck size={16} />
                            <ArrowUpRight size={13} />
                        </div>
                        <div className="mt-2 font-mono text-xs font-medium text-[#f4f4f5]">
                            Edit Profile & Bio
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#666666]">
                            Revise credentials & creed
                        </div>
                    </Link>
                </div>
            </div>

            {/* Split Grid: Recently Updated & Recent Administrative Activity */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Recently Updated Items */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5">
                    <div className="flex items-center justify-between border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2">
                            <Clock size={15} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-medium tracking-wider text-[#f4f4f5] uppercase">
                                Recently Modified Content
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#666666]">
                            Live Cache
                        </span>
                    </div>

                    {safeRecentlyUpdated.length > 0 ? (
                        <div className="space-y-2.5">
                            {safeRecentlyUpdated.map((item, idx) => (
                                <div
                                    key={`${item.type}-${item.title}-${idx}`}
                                    className="flex items-center justify-between rounded border border-[#242424] bg-[#171717] p-3 font-mono text-xs"
                                >
                                    <div className="truncate pr-3">
                                        <div className="flex items-center gap-2">
                                            <span className="rounded border border-[#2a2a2a] bg-[#222222] px-1.5 py-0.5 text-[9px] text-[#8e8e93] uppercase">
                                                {item.type}
                                            </span>
                                            <span className="truncate font-medium text-[#f4f4f5]">
                                                {item.title}
                                            </span>
                                        </div>
                                        <div className="mt-1 text-[10px] text-[#666666]">
                                            Status: {item.status}
                                        </div>
                                    </div>
                                    <span className="shrink-0 text-[11px] text-[#8e8e93]">
                                        {item.updated_at}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-2 rounded border border-dashed border-[#242424] bg-[#0d0d0d] p-6 text-center">
                            <p className="font-mono text-xs text-[#a1a1aa]">
                                No recently modified projects or photographs
                                yet.
                            </p>
                            <p className="font-mono text-[11px] text-[#666666]">
                                Use the quick actions above to create a project
                                or upload a photograph.
                            </p>
                        </div>
                    )}
                </div>

                {/* Recent Administrative Activity Log */}
                <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5">
                    <div className="flex items-center justify-between border-b border-[#202020] pb-3">
                        <div className="flex items-center gap-2">
                            <Activity size={15} className="text-[#8e8e93]" />
                            <h2 className="font-mono text-xs font-medium tracking-wider text-[#f4f4f5] uppercase">
                                Recent Administrative Activity
                            </h2>
                        </div>
                        <span className="font-mono text-[10px] text-[#666666]">
                            Audit Trail
                        </span>
                    </div>

                    {safeRecentActivity.length > 0 ? (
                        <div className="space-y-2.5">
                            {safeRecentActivity.map((act) => (
                                <div
                                    key={act.id}
                                    className="space-y-1 rounded border border-[#242424] bg-[#171717] p-3 font-mono text-xs"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-emerald-400">
                                            {act.action}
                                        </span>
                                        <span className="text-[10px] text-[#777777]">
                                            {act.time}
                                        </span>
                                    </div>
                                    <div className="text-[#f4f4f5]">
                                        {act.item}
                                    </div>
                                    {act.details && (
                                        <div className="text-[10px] text-[#666666]">
                                            {act.details}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-2 rounded border border-dashed border-[#242424] bg-[#0d0d0d] p-6 text-center">
                            <p className="font-mono text-xs text-[#a1a1aa]">
                                No administrative activity logged yet.
                            </p>
                            <p className="font-mono text-[11px] text-[#666666]">
                                Content updates, uploads, and inbound contact
                                inquiries will appear here automatically.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Runtime Stack Telemetry Footer Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#202020] bg-[#0e0e0e] p-4 font-mono text-xs">
                <div className="flex items-center gap-2 text-[#8e8e93]">
                    <Terminal size={14} />
                    <span>
                        Runtime: PHP {safeSystem.php_version} / Laravel{' '}
                        {safeSystem.laravel_version}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-[#8e8e93]">
                    <HardDrive size={14} />
                    <span>Database: {safeSystem.database.toUpperCase()}</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400">
                    <Layers size={14} />
                    <span>Inertia React 19 Client Hydrated</span>
                </div>
            </div>

            {/* Quick Upload Photo Modal */}
            <Modal
                isOpen={uploadPhotoModal}
                onClose={() => setUploadPhotoModal(false)}
                title="Upload New Photograph"
                subtitle="Register an authentic photographic plate into the exhibition."
            >
                <form onSubmit={handlePhotoSubmit} className="space-y-4">
                    <FormInput
                        label="Photograph Title"
                        value={photoForm.data.title}
                        onChange={(e) =>
                            photoForm.setData('title', e.target.value)
                        }
                        error={photoForm.errors.title}
                        placeholder="e.g. Winter Riverbank Study"
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormSelect
                            label="Collection Series"
                            value={photoForm.data.collection_slug}
                            onChange={(e) =>
                                photoForm.setData(
                                    'collection_slug',
                                    e.target.value,
                                )
                            }
                            error={photoForm.errors.collection_slug}
                            options={safeCollections}
                        />
                        <FormInput
                            label="Category / Genre"
                            value={photoForm.data.category}
                            onChange={(e) =>
                                photoForm.setData('category', e.target.value)
                            }
                            error={photoForm.errors.category}
                            placeholder="Architecture, Street, etc."
                        />
                    </div>

                    <FormInput
                        label="Asset Relative Path or URL"
                        value={photoForm.data.src}
                        onChange={(e) =>
                            photoForm.setData('src', e.target.value)
                        }
                        error={photoForm.errors.src}
                        placeholder="/images/photography/..."
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Camera Body"
                            value={photoForm.data.camera}
                            onChange={(e) =>
                                photoForm.setData('camera', e.target.value)
                            }
                        />
                        <FormInput
                            label="Lens Optics"
                            value={photoForm.data.lens}
                            onChange={(e) =>
                                photoForm.setData('lens', e.target.value)
                            }
                        />
                    </div>

                    <FormTextarea
                        label="Curator Caption / Field Notes"
                        value={photoForm.data.caption}
                        onChange={(e) =>
                            photoForm.setData('caption', e.target.value)
                        }
                        placeholder="Light characteristics, framing intent, and aperture notes..."
                    />

                    <FormCheckbox
                        label="Publish Immediately"
                        description="Make visible on public exhibition galleries and lightboxes."
                        checked={photoForm.data.is_published}
                        onChange={(e) =>
                            photoForm.setData('is_published', e.target.checked)
                        }
                    />

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-3">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setUploadPhotoModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={photoForm.processing}
                        >
                            Save Photograph
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Quick Create Collection Modal */}
            <Modal
                isOpen={createCollectionModal}
                onClose={() => setCreateCollectionModal(false)}
                title="Create Photo Collection"
                subtitle="Establish a new curated photographic monograph series."
            >
                <form onSubmit={handleCollectionSubmit} className="space-y-4">
                    <FormInput
                        label="Collection Title"
                        value={collectionForm.data.title}
                        onChange={(e) =>
                            collectionForm.setData('title', e.target.value)
                        }
                        error={collectionForm.errors.title}
                        placeholder="e.g. Kyoto Nocturnes"
                        required
                    />

                    <FormInput
                        label="Subtitle"
                        value={collectionForm.data.subtitle}
                        onChange={(e) =>
                            collectionForm.setData('subtitle', e.target.value)
                        }
                        placeholder="e.g. Shadows and Paper Lantern Light"
                    />

                    <FormInput
                        label="Cover Image Path"
                        value={collectionForm.data.cover_image}
                        onChange={(e) =>
                            collectionForm.setData(
                                'cover_image',
                                e.target.value,
                            )
                        }
                        placeholder="/images/..."
                    />

                    <FormTextarea
                        label="Curator Statement"
                        value={collectionForm.data.description}
                        onChange={(e) =>
                            collectionForm.setData(
                                'description',
                                e.target.value,
                            )
                        }
                        placeholder="Artistic context, thematic intention, and optical approach..."
                    />

                    <FormCheckbox
                        label="Active Status"
                        description="Expose collection in public archives and portfolio filters."
                        checked={collectionForm.data.is_published}
                        onChange={(e) =>
                            collectionForm.setData(
                                'is_published',
                                e.target.checked,
                            )
                        }
                    />

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-3">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setCreateCollectionModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={collectionForm.processing}
                        >
                            Create Series
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Quick Add Project Modal */}
            <Modal
                isOpen={addProjectModal}
                onClose={() => setAddProjectModal(false)}
                title="Add Development Project"
                subtitle="Publish a new engineering project showcase to the portfolio."
            >
                <form onSubmit={handleProjectSubmit} className="space-y-4">
                    <FormInput
                        label="Project Title"
                        value={projectForm.data.title}
                        onChange={(e) =>
                            projectForm.setData('title', e.target.value)
                        }
                        error={projectForm.errors.title}
                        placeholder="e.g. Real-Time Telemetry Engine"
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormSelect
                            label="Category"
                            value={projectForm.data.category}
                            onChange={(e) =>
                                projectForm.setData('category', e.target.value)
                            }
                            options={[
                                {
                                    value: 'Web Development',
                                    label: 'Web Development',
                                },
                                {
                                    value: 'Full-Stack Architecture',
                                    label: 'Full-Stack Architecture',
                                },
                                {
                                    value: 'CMS & Content Systems',
                                    label: 'CMS & Content Systems',
                                },
                                {
                                    value: 'Creative Technology',
                                    label: 'Creative Technology',
                                },
                            ]}
                        />
                        <FormInput
                            label="Engineering Role"
                            value={projectForm.data.role}
                            onChange={(e) =>
                                projectForm.setData('role', e.target.value)
                            }
                            placeholder="e.g. Lead Frontend Architect"
                        />
                    </div>

                    <FormInput
                        label="Technologies (Comma separated)"
                        value={projectForm.data.technologies}
                        onChange={(e) =>
                            projectForm.setData('technologies', e.target.value)
                        }
                        placeholder="React 19, TypeScript, Laravel, Tailwind"
                    />

                    <FormTextarea
                        label="Project Overview & Architectural Solution"
                        value={projectForm.data.description}
                        onChange={(e) =>
                            projectForm.setData('description', e.target.value)
                        }
                        error={projectForm.errors.description}
                        placeholder="Describe the architectural challenge, solution, and core performance milestones..."
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Live Demonstration URL"
                            value={projectForm.data.url}
                            onChange={(e) =>
                                projectForm.setData('url', e.target.value)
                            }
                            placeholder="https://..."
                        />
                        <FormInput
                            label="GitHub Repository"
                            value={projectForm.data.github_url}
                            onChange={(e) =>
                                projectForm.setData(
                                    'github_url',
                                    e.target.value,
                                )
                            }
                            placeholder="https://github.com/..."
                        />
                    </div>

                    <FormCheckbox
                        label="Publish to Public Portfolio"
                        description="Include in homepage Scene III (The Creation) and dedicated projects page."
                        checked={projectForm.data.is_published}
                        onChange={(e) =>
                            projectForm.setData(
                                'is_published',
                                e.target.checked,
                            )
                        }
                    />

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-3">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setAddProjectModal(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={projectForm.processing}
                        >
                            Register Project
                        </Button>
                    </div>
                </form>
            </Modal>
        </ControlRoomLayout>
    );
}
