import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Modal } from '../../components/admin/Modal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import {
    FormInput,
    FormTextarea,
    FormSelect,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import {
    Image as ImageIcon,
    Upload,
    Search,
    Grid,
    List,
    CheckSquare,
    Square,
    Trash2,
    Eye,
    Star,
    Folder,
    Tag,
    Copy,
    Check,
    RefreshCw,
    X,
    Maximize2,
    ExternalLink,
    HardDrive,
    Layers,
    Sliders,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowLeftRight,
    ChevronLeft,
    ChevronRight,
    AlertTriangle,
    User,
    Columns3,
} from 'lucide-react';

interface PhotoItem {
    id: number;
    created_at?: string;
    collection_id: number | null;
    collection_slug: string | null;
    title: string;
    location: string | null;
    category: string | null;
    date: string | null;
    camera: string | null;
    lens: string | null;
    focal_length: string | null;
    aperture: string | null;
    shutter_speed: string | null;
    iso: string | null;
    src: string;
    variants: { thumbnail?: string; medium?: string; large?: string } | null;
    thumbnail_url?: string | null;
    optimized_url?: string | null;
    srcset?: string | null;
    width: number | null;
    height: number | null;
    aspect_ratio: string | null;
    file_size: number | null;
    mime_type: string | null;
    original_filename: string | null;
    alt_text: string | null;
    color_palette: string[] | null;
    exif_raw: Record<string, any> | null;
    caption: string | null;
    tags: string[] | null;
    is_featured: boolean;
    is_published: boolean;
    sort_order: number;
    formatted_file_size: string;
    orientation: string;
    dimensions_label: string;
    usage_references: Array<{ type: string; name: string; url: string }>;
    collection?: {
        id: number;
        title: string;
        slug: string;
        cover_image: string | null;
    };
    metadata?: {
        camera_make?: string | null;
        camera_model?: string | null;
        lens_model?: string | null;
        focal_length?: string | null;
        focal_length_35mm?: string | null;
        aperture?: string | null;
        shutter_speed?: string | null;
        iso?: string | null;
        exposure_bias?: string | null;
        metering_mode?: string | null;
        white_balance?: string | null;
        color_space?: string | null;
        flash?: string | null;
        captured_at?: string | null;
    } | null;
}

interface MediaLibraryProps {
    media: {
        data: PhotoItem[];
        current_page: number;
        last_page: number;
        per_page?: number;
        from?: number | null;
        to?: number | null;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    collections: Array<{
        id: number;
        title: string;
        slug: string;
        cover_image: string | null;
        photographs_count?: number;
    }>;
    projects?: Array<{
        id: number;
        title: string;
        slug: string;
        image: string | null;
    }>;
    stats: {
        total_count: number;
        total_size_bytes: number;
        total_size_formatted: string;
        landscape_count: number;
        portrait_count: number;
        square_count: number;
        published_count: number;
        draft_count: number;
        featured_count: number;
        collections_count: number;
        uncategorized_count?: number;
    };
    filters: {
        search?: string;
        collection?: string;
        orientation?: string;
        status?: string;
        sort?: string;
        per_page?: number;
    };
}

export default function MediaLibrary({
    media,
    collections,
    projects = [],
    stats,
    filters,
}: MediaLibraryProps) {
    const photoList = media.data || [];

    // Local filter and view states
    const [search, setSearch] = useState(filters?.search || '');
    const [selectedCollection, setSelectedCollection] = useState(
        filters?.collection || 'all',
    );
    const [selectedOrientation, setSelectedOrientation] = useState(
        filters?.orientation || 'all',
    );
    const [selectedStatus, setSelectedStatus] = useState(
        filters?.status || 'all',
    );
    const [selectedSort, setSelectedSort] = useState(filters?.sort || 'manual');
    const [perPage, setPerPage] = useState<number>(
        filters?.per_page || media.per_page || 36,
    );
    const [viewMode, setViewMode] = useState<'grid' | 'filmstrip' | 'table'>(
        'grid',
    );
    const [gridDensity, setGridDensity] = useState<
        'compact' | 'standard' | 'expansive'
    >('standard');
    const collectionStripRef = useRef<HTMLDivElement>(null);
    const filmstripRef = useRef<HTMLDivElement>(null);

    const scrollHorizontally = (
        ref: React.RefObject<HTMLDivElement | null>,
        delta: number,
    ) => {
        if (!ref.current) return;
        ref.current.scrollBy({ left: delta, behavior: 'smooth' });
    };

    const handleMoveSideways = (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= photoList.length) return;
        const orderedIds = photoList.map((p) => p.id);
        const [moved] = orderedIds.splice(index, 1);
        orderedIds.splice(targetIndex, 0, moved);
        setSelectedSort('manual');
        router.post(
            '/admin/media/reorder',
            { ids: orderedIds },
            { preserveScroll: true },
        );
    };

    // Selection state for bulk operations
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    // Modal & Inspector states
    const [inspectorPhoto, setInspectorPhoto] = useState<PhotoItem | null>(
        null,
    );
    const [inspectorZoom, setInspectorZoom] = useState<'fit' | 'actual'>('fit');
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isBulkTagOpen, setIsBulkTagOpen] = useState(false);
    const [isBulkCollectionOpen, setIsBulkCollectionOpen] = useState(false);
    const [bulkDeleteTarget, setBulkDeleteTarget] = useState<number[] | null>(
        null,
    );
    const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);
    const [isRescanning, setIsRescanning] = useState(false);

    // Multi-file upload form & state
    const [isDragging, setIsDragging] = useState(false);
    const [isWindowDragging, setIsWindowDragging] = useState(false);
    const dragCounter = useRef(0);
    const [filePreviews, setFilePreviews] = useState<
        Array<{
            file: File;
            previewUrl: string;
            name: string;
            sizeFormatted: string;
        }>
    >([]);

    const uploadForm = useForm({
        files: [] as File[],
        collection_slug: collections[0]?.slug || 'harbin',
        category: 'Monochrome',
        location: 'Field Archive',
        tags: '35mm, documentary',
        is_published: true,
        is_featured: false,
    });

    // Replace file modal & form state
    const [replaceTargetPhoto, setReplaceTargetPhoto] =
        useState<PhotoItem | null>(null);
    const [replacePreviewUrl, setReplacePreviewUrl] = useState<string | null>(
        null,
    );
    const replaceForm = useForm({
        file: null as File | null,
    });

    // Bulk tag form
    const bulkTagForm = useForm({
        ids: [] as number[],
        action: 'add_tags',
        tags: '',
    });

    // Bulk collection form
    const bulkCollectionForm = useForm({
        ids: [] as number[],
        action: 'assign_collection',
        collection_slug: collections[0]?.slug || '',
    });

    // Image Metadata Editor state & form
    const [editingPhoto, setEditingPhoto] = useState<PhotoItem | null>(null);
    const [editActiveTab, setEditActiveTab] = useState<
        'editorial' | 'optics' | 'curation'
    >('editorial');
    const editForm = useForm({
        title: '',
        alt_text: '',
        caption: '',
        collection_slug: '',
        category: 'Monochrome',
        location: '',
        date: '',
        camera: '',
        lens: '',
        focal_length: '',
        aperture: '',
        shutter_speed: '',
        iso: '',
        tags: '',
        is_featured: false,
        is_published: true,
        sort_order: 0,
    });

    const handleOpenEditModal = (photo: PhotoItem) => {
        setEditingPhoto(photo);
        setEditActiveTab('editorial');
        editForm.setData({
            title: photo.title || '',
            alt_text: photo.alt_text || '',
            caption: photo.caption || '',
            collection_slug:
                photo.collection_slug || photo.collection?.slug || 'none',
            category: photo.category || 'Monochrome',
            location: photo.location || '',
            date: photo.date || '',
            camera: photo.camera || '',
            lens: photo.lens || '',
            focal_length: photo.focal_length || '',
            aperture: photo.aperture || '',
            shutter_speed: photo.shutter_speed || '',
            iso: photo.iso || '',
            tags: Array.isArray(photo.tags) ? photo.tags.join(', ') : '',
            is_featured: !!photo.is_featured,
            is_published: !!photo.is_published,
            sort_order: photo.sort_order || 0,
        });
        editForm.clearErrors();
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingPhoto) return;

        editForm.put(`/admin/media/${editingPhoto.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingPhoto(null);
                editForm.reset();
            },
        });
    };

    // Cover Image Selection state & form
    const [coverTargetPhoto, setCoverTargetPhoto] = useState<PhotoItem | null>(
        null,
    );
    const coverForm = useForm({
        target_type: 'collection' as 'collection' | 'project' | 'profile',
        target_id: '' as string | number,
    });

    const handleOpenCoverModal = (photo: PhotoItem) => {
        setCoverTargetPhoto(photo);
        if (photo.collection_id) {
            coverForm.setData({
                target_type: 'collection',
                target_id: photo.collection_id,
            });
        } else if (collections.length > 0) {
            coverForm.setData({
                target_type: 'collection',
                target_id: collections[0].id,
            });
        } else if (projects.length > 0) {
            coverForm.setData({
                target_type: 'project',
                target_id: projects[0].id,
            });
        } else {
            coverForm.setData({
                target_type: 'profile',
                target_id: '',
            });
        }
        coverForm.clearErrors();
    };

    const handleCoverSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!coverTargetPhoto) return;

        coverForm.post(`/admin/media/${coverTargetPhoto.id}/set-cover`, {
            preserveScroll: true,
            onSuccess: () => {
                setCoverTargetPhoto(null);
                coverForm.reset();
            },
        });
    };

    // Cover asset detection helper
    const getCoverAssetBadge = (photo: PhotoItem) => {
        const refs = photo.usage_references || [];
        const collCover = refs.find((r) => r.type === 'Collection Cover');
        const projCover = refs.find((r) => r.type === 'Project Cover');
        const profileCover = refs.find((r) => r.type === 'Profile Portrait');

        if (collCover)
            return {
                label: 'Collection Cover',
                target: collCover.name,
                type: 'collection',
            };
        if (projCover)
            return {
                label: 'Project Cover',
                target: projCover.name,
                type: 'project',
            };
        if (profileCover)
            return {
                label: 'Profile Portrait',
                target: profileCover.name,
                type: 'profile',
            };
        return null;
    };

    // Toggle Featured Status for individual photograph
    const handleToggleFeatured = (photo: PhotoItem) => {
        router.post(
            `/admin/media/${photo.id}/toggle-featured`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (inspectorPhoto && inspectorPhoto.id === photo.id) {
                        setInspectorPhoto((prev) =>
                            prev
                                ? { ...prev, is_featured: !prev.is_featured }
                                : null,
                        );
                    }
                },
            },
        );
    };

    const fileInputRef = useRef<HTMLInputElement>(null);
    const replaceInputRef = useRef<HTMLInputElement>(null);
    const hasMountedSearchRef = useRef(false);

    // Filter submit to server
    const applyFilters = (newFilters: Record<string, string | number>) => {
        router.get(
            '/admin/media',
            {
                search: newFilters.search ?? search,
                collection: newFilters.collection ?? selectedCollection,
                orientation: newFilters.orientation ?? selectedOrientation,
                status: newFilters.status ?? selectedStatus,
                sort: newFilters.sort ?? selectedSort,
                per_page: newFilters.per_page ?? perPage,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    // Debounced live search so large libraries filter smoothly without flooding the server
    useEffect(() => {
        if (!hasMountedSearchRef.current) {
            hasMountedSearchRef.current = true;
            return;
        }
        const timer = window.setTimeout(() => {
            if (search !== (filters?.search || '')) {
                applyFilters({ search });
            }
        }, 320);

        return () => window.clearTimeout(timer);
    }, [search]);

    // Selection handlers
    const toggleSelect = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === photoList.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(photoList.map((p) => p.id));
        }
    };

    const copyToClipboard = (text: string, label: string) => {
        void navigator.clipboard.writeText(text).catch(() => {});
        setCopiedSnippet(label);
        setTimeout(() => setCopiedSnippet(null), 2500);
    };

    // Helper to format file size
    const formatBytes = (bytes: number): string => {
        if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
        if (bytes >= 1024) return Math.round(bytes / 1024) + ' KB';
        return bytes + ' B';
    };

    // Append newly selected or dropped files to the queue with previews
    const appendFilesToQueue = (newFiles: File[]) => {
        const imageFiles = newFiles.filter((f) => f.type.startsWith('image/'));
        if (imageFiles.length === 0) return;

        const newEntries = imageFiles.map((file) => ({
            file,
            previewUrl: URL.createObjectURL(file),
            name: file.name,
            sizeFormatted: formatBytes(file.size),
        }));

        setFilePreviews((prev) => [...prev, ...newEntries]);
        const updatedFiles = [...uploadForm.data.files, ...imageFiles];
        uploadForm.setData('files', updatedFiles);
    };

    // Remove single file from upload queue
    const removeQueuedFile = (index: number) => {
        const item = filePreviews[index];
        if (item) {
            URL.revokeObjectURL(item.previewUrl);
        }
        const updatedPreviews = filePreviews.filter((_, i) => i !== index);
        const updatedFiles = uploadForm.data.files.filter(
            (_, i) => i !== index,
        );
        setFilePreviews(updatedPreviews);
        uploadForm.setData('files', updatedFiles);
    };

    // Clear all queued files
    const clearQueuedFiles = () => {
        filePreviews.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        setFilePreviews([]);
        uploadForm.setData('files', []);
    };

    // Window-level full-page drag-and-drop detection
    React.useEffect(() => {
        const handleWindowDragEnter = (e: DragEvent) => {
            if (e.dataTransfer?.types?.includes('Files')) {
                e.preventDefault();
                dragCounter.current += 1;
                setIsWindowDragging(true);
            }
        };

        const handleWindowDragOver = (e: DragEvent) => {
            if (e.dataTransfer?.types?.includes('Files')) {
                e.preventDefault();
            }
        };

        const handleWindowDragLeave = (e: DragEvent) => {
            if (e.dataTransfer?.types?.includes('Files')) {
                e.preventDefault();
                dragCounter.current -= 1;
                if (dragCounter.current <= 0) {
                    dragCounter.current = 0;
                    setIsWindowDragging(false);
                }
            }
        };

        const handleWindowDrop = (e: DragEvent) => {
            if (e.dataTransfer?.types?.includes('Files')) {
                e.preventDefault();
                dragCounter.current = 0;
                setIsWindowDragging(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    appendFilesToQueue(Array.from(e.dataTransfer.files));
                    setIsUploadOpen(true);
                }
            }
        };

        window.addEventListener('dragenter', handleWindowDragEnter);
        window.addEventListener('dragover', handleWindowDragOver);
        window.addEventListener('dragleave', handleWindowDragLeave);
        window.addEventListener('drop', handleWindowDrop);

        return () => {
            window.removeEventListener('dragenter', handleWindowDragEnter);
            window.removeEventListener('dragover', handleWindowDragOver);
            window.removeEventListener('dragleave', handleWindowDragLeave);
            window.removeEventListener('drop', handleWindowDrop);
        };
    }, []);

    // File selection for upload via input
    const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            appendFilesToQueue(Array.from(e.target.files));
        }
    };

    // Drag and drop event handlers
    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isDragging) setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            appendFilesToQueue(Array.from(e.dataTransfer.files));
        }
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (uploadForm.data.files.length === 0) return;

        uploadForm.post('/admin/media/upload', {
            onSuccess: () => {
                clearQueuedFiles();
                setIsUploadOpen(false);
                uploadForm.reset();
            },
        });
    };

    // Replace modal handlers
    const handleOpenReplaceModal = (photo: PhotoItem) => {
        setReplaceTargetPhoto(photo);
        setReplacePreviewUrl(null);
        replaceForm.setData('file', null);
    };

    const handleSelectReplacementFile = (file: File) => {
        if (!file.type.startsWith('image/')) return;
        if (replacePreviewUrl) {
            URL.revokeObjectURL(replacePreviewUrl);
        }
        setReplacePreviewUrl(URL.createObjectURL(file));
        replaceForm.setData('file', file);
    };

    const handleCloseReplaceModal = () => {
        if (replacePreviewUrl) {
            URL.revokeObjectURL(replacePreviewUrl);
        }
        setReplacePreviewUrl(null);
        setReplaceTargetPhoto(null);
        replaceForm.reset();
    };

    const handleSubmitReplacement = (e: React.FormEvent) => {
        e.preventDefault();
        if (!replaceTargetPhoto || !replaceForm.data.file) return;

        replaceForm.post(`/admin/media/${replaceTargetPhoto.id}/replace`, {
            preserveScroll: true,
            onSuccess: () => {
                handleCloseReplaceModal();
                if (
                    inspectorPhoto &&
                    inspectorPhoto.id === replaceTargetPhoto.id
                ) {
                    setInspectorPhoto(null);
                }
            },
        });
    };

    // Rescan metadata trigger
    const handleRescan = () => {
        setIsRescanning(true);
        router.post(
            '/admin/media/rescan',
            {},
            {
                onFinish: () => setIsRescanning(false),
            },
        );
    };

    // Bulk actions
    const handleBulkAction = (action: string) => {
        if (selectedIds.length === 0) return;

        if (action === 'delete') {
            setBulkDeleteTarget(selectedIds);
            return;
        }

        if (action === 'add_tags') {
            bulkTagForm.setData('ids', selectedIds);
            setIsBulkTagOpen(true);
            return;
        }

        if (action === 'assign_collection') {
            bulkCollectionForm.setData('ids', selectedIds);
            setIsBulkCollectionOpen(true);
            return;
        }

        router.post(
            '/admin/media/bulk-update',
            {
                ids: selectedIds,
                action,
            },
            {
                onSuccess: () => setSelectedIds([]),
            },
        );
    };

    const confirmBulkDelete = () => {
        if (!bulkDeleteTarget || bulkDeleteTarget.length === 0) return;

        if (bulkDeleteTarget.length === 1) {
            const singleId = bulkDeleteTarget[0];
            router.delete(`/admin/media/${singleId}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) =>
                        prev.filter((id) => id !== singleId),
                    );
                    setBulkDeleteTarget(null);
                    if (inspectorPhoto && inspectorPhoto.id === singleId) {
                        setInspectorPhoto(null);
                    }
                },
            });
        } else {
            router.post(
                '/admin/media/bulk-delete',
                {
                    ids: bulkDeleteTarget,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setSelectedIds([]);
                        setBulkDeleteTarget(null);
                        if (
                            inspectorPhoto &&
                            bulkDeleteTarget.includes(inspectorPhoto.id)
                        ) {
                            setInspectorPhoto(null);
                        }
                    },
                },
            );
        }
    };

    // Grid column calculation based on density (calibrated for 256px sidebar + responsive screens)
    const gridColsClass = useMemo(() => {
        switch (gridDensity) {
            case 'compact':
                return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3';
            case 'expansive':
                return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6';
            case 'standard':
            default:
                return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4';
        }
    }, [gridDensity]);

    return (
        <ControlRoomLayout
            title="Media Library & Asset DAM"
            subtitle="Centralized digital asset management, technical EXIF extraction, and optical image curation."
            actions={
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={handleRescan}
                        disabled={isRescanning}
                        title="Re-scan and refresh technical EXIF & color palettes"
                        className="inline-flex items-center gap-1.5 border border-[#242424] bg-[#171717] px-3 py-2 font-mono text-xs tracking-wider text-[#a3a3a3] uppercase transition-all hover:bg-[#202020] hover:text-[#f3f4f6] disabled:opacity-50"
                    >
                        <RefreshCw
                            className={`h-3.5 w-3.5 ${isRescanning ? 'animate-spin' : ''}`}
                        />
                        <span>Re-index EXIF</span>
                    </button>
                    <button
                        onClick={() => setIsUploadOpen(true)}
                        className="inline-flex items-center gap-1.5 bg-[#f3f4f6] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#080808] uppercase shadow-sm transition-all hover:bg-white"
                    >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Media</span>
                    </button>
                </div>
            }
        >
            <Head title="Media Library — Sajnush Control Room" />

            {/* FULLSCREEN DRAG & DROP BACKDROP OVERLAY */}
            {isWindowDragging && (
                <div className="pointer-events-none fixed inset-0 z-50 flex animate-in flex-col items-center justify-center border-2 border-dashed border-[#f3f4f6] bg-black/90 p-8 backdrop-blur-md duration-150 fade-in">
                    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-[#333333] bg-[#171717]">
                        <Upload className="h-8 w-8 animate-bounce text-[#f3f4f6]" />
                    </div>
                    <h2 className="mb-2 font-mono text-xl font-medium tracking-wider text-[#f3f4f6] uppercase">
                        Drop Photographs Anywhere
                    </h2>
                    <p className="max-w-md text-center font-mono text-xs text-[#a3a3a3]">
                        Release your files to immediately queue them into the
                        Sajnush Master Archive and extract optical EXIF
                        metadata.
                    </p>
                </div>
            )}

            {/* TOP STATS DASHBOARD BAR */}
            <div className="mb-6 grid grid-cols-2 gap-3 font-mono sm:grid-cols-3 xl:grid-cols-6">
                <div className="border border-[#1f1f1f] bg-[#111111] p-3.5">
                    <div className="mb-1 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                        <span>Total Assets</span>
                        <ImageIcon className="h-3 w-3 text-[#a3a3a3]" />
                    </div>
                    <div className="text-xl font-medium text-[#f3f4f6]">
                        {stats.total_count}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#525252]">
                        {stats.collections_count} Collections
                    </div>
                </div>

                <div className="border border-[#1f1f1f] bg-[#111111] p-3.5">
                    <div className="mb-1 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                        <span>Storage Volume</span>
                        <HardDrive className="h-3 w-3 text-[#a3a3a3]" />
                    </div>
                    <div className="text-xl font-medium text-[#f3f4f6]">
                        {stats.total_size_formatted}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#525252]">
                        High-Res Master Files
                    </div>
                </div>

                <div className="border border-[#1f1f1f] bg-[#111111] p-3.5">
                    <div className="mb-1 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                        <span>Landscape (3:2)</span>
                        <span className="text-[10px] text-[#a3a3a3]">
                            Ratio
                        </span>
                    </div>
                    <div className="text-xl font-medium text-[#f3f4f6]">
                        {stats.landscape_count}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#525252]">
                        {stats.total_count > 0
                            ? Math.round(
                                  (stats.landscape_count / stats.total_count) *
                                      100,
                              )
                            : 0}
                        % of archive
                    </div>
                </div>

                <div className="border border-[#1f1f1f] bg-[#111111] p-3.5">
                    <div className="mb-1 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                        <span>Portrait (2:3)</span>
                        <span className="text-[10px] text-[#a3a3a3]">
                            Ratio
                        </span>
                    </div>
                    <div className="text-xl font-medium text-[#f3f4f6]">
                        {stats.portrait_count}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#525252]">
                        {stats.total_count > 0
                            ? Math.round(
                                  (stats.portrait_count / stats.total_count) *
                                      100,
                              )
                            : 0}
                        % of archive
                    </div>
                </div>

                <div className="border border-[#1f1f1f] bg-[#111111] p-3.5">
                    <div className="mb-1 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                        <span>Published</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                    </div>
                    <div className="text-xl font-medium text-[#f3f4f6]">
                        {stats.published_count}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#525252]">
                        {stats.draft_count} Drafts Pending
                    </div>
                </div>

                <div className="border border-[#1f1f1f] bg-[#111111] p-3.5">
                    <div className="mb-1 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                        <span>Featured Hero</span>
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    </div>
                    <div className="text-xl font-medium text-[#f3f4f6]">
                        {stats.featured_count}
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#525252]">
                        Exhibition Highlight
                    </div>
                </div>
            </div>

            {/* FILTER & TOOLBAR BAR */}
            <div className="mb-6 border border-[#1f1f1f] bg-[#111111] p-4">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    {/* Search & Collection Selector */}
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                        <div className="relative w-full min-w-0 sm:w-64 lg:w-72">
                            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#737373]" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' &&
                                    applyFilters({ search })
                                }
                                placeholder="Search by filename or title (e.g. harbin-001, Frost)..."
                                className="w-full border border-[#242424] bg-[#171717] py-2 pr-8 pl-9 font-mono text-xs text-[#f3f4f6] placeholder:text-[#525252] focus:border-[#404040] focus:outline-none"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilters({ search: '' });
                                    }}
                                    className="absolute top-1/2 right-2.5 -translate-y-1/2 p-0.5 text-[#737373] hover:text-[#f3f4f6]"
                                    title="Clear search"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        <select
                            value={selectedCollection}
                            onChange={(e) => {
                                setSelectedCollection(e.target.value);
                                applyFilters({ collection: e.target.value });
                            }}
                            className="w-full min-w-0 border border-[#242424] bg-[#171717] px-3 py-2 font-mono text-xs text-[#f3f4f6] focus:border-[#404040] focus:outline-none sm:w-auto"
                        >
                            <option value="all">
                                All Collections ({stats.total_count})
                            </option>
                            {collections.map((c) => (
                                <option key={c.id} value={c.slug}>
                                    {c.title} ({c.photographs_count ?? 0})
                                </option>
                            ))}
                            <option value="uncategorized">
                                Unassigned / Loose Assets (
                                {stats.uncategorized_count ?? 0})
                            </option>
                        </select>

                        <select
                            value={selectedOrientation}
                            onChange={(e) => {
                                setSelectedOrientation(e.target.value);
                                applyFilters({ orientation: e.target.value });
                            }}
                            className="w-full min-w-0 border border-[#242424] bg-[#171717] px-3 py-2 font-mono text-xs text-[#f3f4f6] focus:border-[#404040] focus:outline-none sm:w-auto"
                        >
                            <option value="all">All Aspect Ratios</option>
                            <option value="landscape">
                                Landscape (Horizontal)
                            </option>
                            <option value="portrait">
                                Portrait (Vertical)
                            </option>
                            <option value="square">Square (1:1)</option>
                        </select>

                        <select
                            value={selectedStatus}
                            onChange={(e) => {
                                setSelectedStatus(e.target.value);
                                applyFilters({ status: e.target.value });
                            }}
                            className="w-full min-w-0 border border-[#242424] bg-[#171717] px-3 py-2 font-mono text-xs text-[#f3f4f6] focus:border-[#404040] focus:outline-none sm:w-auto"
                        >
                            <option value="all">All Statuses</option>
                            <option value="published">Published Only</option>
                            <option value="draft">Drafts Only</option>
                            <option value="featured">Featured Hero Only</option>
                        </select>

                        <select
                            value={selectedSort}
                            onChange={(e) => {
                                setSelectedSort(e.target.value);
                                applyFilters({ sort: e.target.value });
                            }}
                            className="w-full min-w-0 border border-[#242424] bg-[#171717] px-3 py-2 font-mono text-xs text-[#f3f4f6] focus:border-[#404040] focus:outline-none sm:w-auto"
                        >
                            <option value="manual">
                                Sort: Custom Display Order
                            </option>
                            <option value="newest">
                                Sort: Date Uploaded (Newest)
                            </option>
                            <option value="oldest">
                                Sort: Date Uploaded (Oldest)
                            </option>
                            <option value="date_desc">
                                Sort: Capture Date (Newest)
                            </option>
                            <option value="date_asc">
                                Sort: Capture Date (Oldest)
                            </option>
                            <option value="title_asc">Title (A to Z)</option>
                            <option value="title_desc">Title (Z to A)</option>
                            <option value="size_desc">
                                File Size (High-to-Low)
                            </option>
                            <option value="size_asc">
                                File Size (Low-to-High)
                            </option>
                        </select>
                    </div>

                    {/* View mode toggle & density controls */}
                    <div className="flex items-center gap-2 self-end font-mono text-xs lg:self-auto">
                        {/* Select All Toggle */}
                        <button
                            onClick={toggleSelectAll}
                            className="flex items-center gap-1.5 border border-[#242424] bg-[#171717] px-2.5 py-1.5 text-[#a3a3a3] transition-colors hover:bg-[#202020] hover:text-[#f3f4f6]"
                        >
                            {selectedIds.length === photoList.length &&
                            photoList.length > 0 ? (
                                <CheckSquare className="h-3.5 w-3.5 text-[#f3f4f6]" />
                            ) : (
                                <Square className="h-3.5 w-3.5" />
                            )}
                            <span className="hidden sm:inline">Select All</span>
                        </button>

                        <div className="mx-1 h-4 w-px bg-[#242424]"></div>

                        {/* Density toggles (for grid mode) */}
                        {viewMode === 'grid' && (
                            <div className="flex items-center border border-[#242424] bg-[#171717] p-0.5">
                                <button
                                    onClick={() => setGridDensity('compact')}
                                    className={`px-2 py-1 text-[10px] tracking-wider uppercase transition-colors ${
                                        gridDensity === 'compact'
                                            ? 'bg-[#262626] text-[#f3f4f6]'
                                            : 'text-[#737373] hover:text-[#a3a3a3]'
                                    }`}
                                    title="Compact density"
                                >
                                    S
                                </button>
                                <button
                                    onClick={() => setGridDensity('standard')}
                                    className={`px-2 py-1 text-[10px] tracking-wider uppercase transition-colors ${
                                        gridDensity === 'standard'
                                            ? 'bg-[#262626] text-[#f3f4f6]'
                                            : 'text-[#737373] hover:text-[#a3a3a3]'
                                    }`}
                                    title="Standard density"
                                >
                                    M
                                </button>
                                <button
                                    onClick={() => setGridDensity('expansive')}
                                    className={`px-2 py-1 text-[10px] tracking-wider uppercase transition-colors ${
                                        gridDensity === 'expansive'
                                            ? 'bg-[#262626] text-[#f3f4f6]'
                                            : 'text-[#737373] hover:text-[#a3a3a3]'
                                    }`}
                                    title="Expansive view"
                                >
                                    L
                                </button>
                            </div>
                        )}

                        {/* View Mode Toggle */}
                        <div className="flex items-center border border-[#242424] bg-[#171717] p-0.5">
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                className={`p-1.5 transition-colors ${
                                    viewMode === 'grid'
                                        ? 'bg-[#262626] text-[#f3f4f6]'
                                        : 'text-[#737373] hover:text-[#a3a3a3]'
                                }`}
                                title="Visual Grid View"
                            >
                                <Grid className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('filmstrip')}
                                className={`p-1.5 transition-colors ${
                                    viewMode === 'filmstrip'
                                        ? 'bg-[#262626] text-[#f3f4f6]'
                                        : 'text-[#737373] hover:text-[#a3a3a3]'
                                }`}
                                title="Sideways Horizontal Filmstrip View"
                            >
                                <Columns3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                className={`p-1.5 transition-colors ${
                                    viewMode === 'table'
                                        ? 'bg-[#262626] text-[#f3f4f6]'
                                        : 'text-[#737373] hover:text-[#a3a3a3]'
                                }`}
                                title="Detailed Table View"
                            >
                                <List className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* QUICK COLLECTION PILLS STRIP (with horizontal scroll buttons) */}
            <div className="mb-6 flex max-w-full min-w-0 items-center gap-2">
                <button
                    type="button"
                    onClick={() => scrollHorizontally(collectionStripRef, -260)}
                    aria-label="Scroll collections left"
                    className="shrink-0 border border-[#242424] bg-[#111111] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#1a1a1a] hover:text-white"
                >
                    <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <div
                    ref={collectionStripRef}
                    className="flex min-w-0 flex-1 scrollbar-thin scrollbar-thumb-[#242424] scrollbar-track-transparent items-center gap-2 overflow-x-auto pb-1"
                >
                    <div className="mr-1 flex shrink-0 items-center gap-1.5 font-mono text-[10px] tracking-wider text-[#737373] uppercase">
                        <Folder className="h-3 w-3 text-[#a3a3a3]" />
                        <span>Collections:</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedCollection('all');
                            applyFilters({ collection: 'all' });
                        }}
                        className={`shrink-0 border px-3 py-1.5 font-mono text-xs transition-all ${
                            selectedCollection === 'all'
                                ? 'border-[#f3f4f6] bg-[#f3f4f6] font-medium text-[#080808]'
                                : 'border-[#242424] bg-[#111111] text-[#a3a3a3] hover:bg-[#1a1a1a] hover:text-[#f3f4f6]'
                        }`}
                    >
                        All ({stats.total_count})
                    </button>
                    {collections.map((c) => {
                        const isActive = selectedCollection === c.slug;
                        return (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => {
                                    setSelectedCollection(c.slug);
                                    applyFilters({ collection: c.slug });
                                }}
                                className={`flex shrink-0 items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-all ${
                                    isActive
                                        ? 'border-[#f3f4f6] bg-[#f3f4f6] font-medium text-[#080808]'
                                        : 'border-[#242424] bg-[#111111] text-[#a3a3a3] hover:bg-[#1a1a1a] hover:text-[#f3f4f6]'
                                }`}
                            >
                                <span>{c.title}</span>
                                <span
                                    className={`py-0.2 px-1.5 text-[10px] ${
                                        isActive
                                            ? 'bg-[#080808]/20 text-[#080808]'
                                            : 'bg-[#1d1d1d] text-[#737373]'
                                    }`}
                                >
                                    {c.photographs_count ?? 0}
                                </span>
                            </button>
                        );
                    })}
                    {(stats.uncategorized_count ?? 0) > 0 && (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedCollection('uncategorized');
                                applyFilters({ collection: 'uncategorized' });
                            }}
                            className={`flex shrink-0 items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-all ${
                                selectedCollection === 'uncategorized'
                                    ? 'border-amber-400 bg-amber-400 font-medium text-[#080808]'
                                    : 'border-[#242424] bg-[#111111] text-[#737373] hover:bg-[#1a1a1a] hover:text-amber-300'
                            }`}
                        >
                            <span>Unassigned</span>
                            <span
                                className={`py-0.2 px-1.5 text-[10px] ${
                                    selectedCollection === 'uncategorized'
                                        ? 'bg-[#080808]/20 text-[#080808]'
                                        : 'bg-[#1d1d1d] text-[#737373]'
                                }`}
                            >
                                {stats.uncategorized_count}
                            </span>
                        </button>
                    )}

                    <div className="mx-1 h-4 w-px shrink-0 bg-[#242424]"></div>

                    {/* QUICK FEATURED HEROES FILTER PILL */}
                    <button
                        type="button"
                        onClick={() => {
                            const next =
                                selectedStatus === 'featured'
                                    ? 'all'
                                    : 'featured';
                            setSelectedStatus(next);
                            applyFilters({ status: next });
                        }}
                        className={`flex shrink-0 items-center gap-1.5 border px-3 py-1.5 font-mono text-xs transition-all ${
                            selectedStatus === 'featured'
                                ? 'border-amber-400 bg-amber-400 font-medium text-[#080808]'
                                : 'border-[#242424] bg-[#111111] text-amber-400/90 hover:border-amber-500/40 hover:bg-[#1a1a1a] hover:text-amber-300'
                        }`}
                        title="Filter to view only Featured Hero photographs"
                    >
                        <Star
                            className={`h-3 w-3 ${selectedStatus === 'featured' ? 'fill-black' : 'fill-amber-400 text-amber-400'}`}
                        />
                        <span>Featured Heroes</span>
                        <span
                            className={`py-0.2 px-1.5 text-[10px] ${
                                selectedStatus === 'featured'
                                    ? 'bg-[#080808]/20 text-[#080808]'
                                    : 'bg-[#1d1d1d] text-amber-400'
                            }`}
                        >
                            {stats.featured_count}
                        </span>
                    </button>
                </div>
                <button
                    type="button"
                    onClick={() => scrollHorizontally(collectionStripRef, 260)}
                    aria-label="Scroll collections right"
                    className="shrink-0 border border-[#242424] bg-[#111111] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#1a1a1a] hover:text-white"
                >
                    <ChevronRight className="h-3.5 w-3.5" />
                </button>
            </div>

            {/* FLOATING BULK ACTIONS TOOLBAR (Appears when items selected) */}
            {selectedIds.length > 0 && (
                <div className="sticky top-4 z-30 mb-6 flex animate-in flex-wrap items-center justify-between gap-3 border border-[#2e2e2e] bg-[#171717] p-3 font-mono text-xs shadow-2xl duration-200 fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2 text-[#f3f4f6]">
                        <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                        <span className="font-semibold">
                            {selectedIds.length}
                        </span>
                        <span className="text-[#a3a3a3]">
                            photo(s) selected
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() =>
                                handleBulkAction('assign_collection')
                            }
                            className="flex items-center gap-1.5 border border-[#333333] bg-[#202020] px-2.5 py-1.5 text-[#f3f4f6] transition-colors hover:bg-[#282828]"
                        >
                            <Folder className="h-3 w-3 text-[#a3a3a3]" />
                            <span>Assign Collection</span>
                        </button>

                        <button
                            onClick={() => handleBulkAction('add_tags')}
                            className="flex items-center gap-1.5 border border-[#333333] bg-[#202020] px-2.5 py-1.5 text-[#f3f4f6] transition-colors hover:bg-[#282828]"
                        >
                            <Tag className="h-3 w-3 text-[#a3a3a3]" />
                            <span>Add Tags</span>
                        </button>

                        <button
                            onClick={() => handleBulkAction('publish')}
                            className="flex items-center gap-1 border border-[#333333] bg-[#202020] px-2.5 py-1.5 text-emerald-400 transition-colors hover:bg-[#282828] hover:text-emerald-300"
                        >
                            <span>Publish</span>
                        </button>

                        <button
                            onClick={() => handleBulkAction('unpublish')}
                            className="flex items-center gap-1 border border-[#333333] bg-[#202020] px-2.5 py-1.5 text-amber-400 transition-colors hover:bg-[#282828] hover:text-amber-300"
                        >
                            <span>Draft</span>
                        </button>

                        <button
                            onClick={() => handleBulkAction('feature')}
                            className="flex items-center gap-1 border border-[#333333] bg-[#202020] px-2.5 py-1.5 text-amber-300 transition-colors hover:bg-[#282828] hover:text-amber-200"
                            title="Mark selected as featured heroes"
                        >
                            <Star className="h-3 w-3 fill-amber-300" />
                            <span>Feature</span>
                        </button>

                        <button
                            onClick={() => handleBulkAction('unfeature')}
                            className="flex items-center gap-1 border border-[#333333] bg-[#202020] px-2.5 py-1.5 text-[#a3a3a3] transition-colors hover:bg-[#282828] hover:text-[#f3f4f6]"
                            title="Remove featured designation from selected"
                        >
                            <Star className="h-3 w-3" />
                            <span>Unfeature</span>
                        </button>

                        <button
                            onClick={() => handleBulkAction('delete')}
                            className="flex items-center gap-1 border border-red-900/60 bg-red-950/40 px-2.5 py-1.5 text-red-400 transition-colors hover:bg-red-900/60 hover:text-red-300"
                        >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                        </button>

                        <div className="mx-1 h-4 w-px bg-[#333333]"></div>

                        <button
                            onClick={() => setSelectedIds([])}
                            className="p-1 text-[#737373] hover:text-[#f3f4f6]"
                            title="Deselect all"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* ACTIVE FILTERS HUD */}
            {(filters.search ||
                (filters.collection && filters.collection !== 'all') ||
                (filters.status && filters.status !== 'all')) && (
                <div className="mb-5 flex animate-in flex-wrap items-center justify-between gap-3 border border-[#242424] bg-[#141414] p-3 font-mono text-xs duration-150 fade-in">
                    <div className="flex flex-wrap items-center gap-2.5 text-[#a3a3a3]">
                        <span className="text-[10px] tracking-wider text-[#737373] uppercase">
                            Active Filters:
                        </span>

                        {filters.status && filters.status !== 'all' && (
                            <div className="inline-flex items-center gap-1.5 border border-[#2e2e2e] bg-[#1c1c1c] px-2.5 py-1 text-[#f3f4f6]">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                <span className="text-[#737373]">Status:</span>
                                <span className="font-medium">
                                    {filters.status === 'featured'
                                        ? 'Featured Heroes'
                                        : filters.status === 'published'
                                          ? 'Published'
                                          : 'Drafts'}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedStatus('all');
                                        applyFilters({ status: 'all' });
                                    }}
                                    className="ml-1 p-0.5 text-[#737373] hover:text-[#f3f4f6]"
                                    title="Clear status filter"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        )}

                        {filters.collection && filters.collection !== 'all' && (
                            <div className="inline-flex items-center gap-1.5 border border-[#2e2e2e] bg-[#1c1c1c] px-2.5 py-1 text-[#f3f4f6]">
                                <Folder className="h-3 w-3 text-[#a3a3a3]" />
                                <span className="text-[#737373]">
                                    Collection:
                                </span>
                                <span className="font-medium">
                                    {filters.collection === 'uncategorized'
                                        ? 'Unassigned Assets'
                                        : collections.find(
                                              (c) =>
                                                  c.slug === filters.collection,
                                          )?.title || filters.collection}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedCollection('all');
                                        applyFilters({ collection: 'all' });
                                    }}
                                    className="ml-1 p-0.5 text-[#737373] hover:text-[#f3f4f6]"
                                    title="Clear collection filter"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        )}

                        {filters.search && (
                            <div className="inline-flex items-center gap-1.5 border border-[#2e2e2e] bg-[#1c1c1c] px-2.5 py-1 text-[#f3f4f6]">
                                <Search className="h-3 w-3 text-[#a3a3a3]" />
                                <span className="text-[#737373]">Search:</span>
                                <span className="font-medium">
                                    "{filters.search}"
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilters({ search: '' });
                                    }}
                                    className="ml-1 p-0.5 text-[#737373] hover:text-[#f3f4f6]"
                                    title="Clear search filter"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        )}

                        <span className="text-[11px] text-[#525252]">
                            ({media.total} asset{media.total === 1 ? '' : 's'}{' '}
                            matching)
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setSearch('');
                            setSelectedCollection('all');
                            setSelectedStatus('all');
                            setSelectedOrientation('all');
                            applyFilters({
                                search: '',
                                collection: 'all',
                                status: 'all',
                                orientation: 'all',
                            });
                        }}
                        className="cursor-pointer text-[11px] text-[#737373] underline hover:text-[#f3f4f6]"
                    >
                        Reset All Filters
                    </button>
                </div>
            )}

            {/* EMPTY STATE */}
            {photoList.length === 0 && (
                <div className="border border-[#1f1f1f] bg-[#111111] p-16 text-center">
                    <ImageIcon className="mx-auto mb-4 h-12 w-12 text-[#333333]" />
                    <h3 className="mb-2 font-mono text-sm tracking-wider text-[#f3f4f6] uppercase">
                        No Media Assets Found
                    </h3>
                    <p className="mx-auto mb-6 max-w-sm text-xs text-[#737373]">
                        No photographs match the active filter criteria. Try
                        resetting filters or import new high-resolution master
                        files.
                    </p>
                    <button
                        onClick={() => setIsUploadOpen(true)}
                        className="inline-flex items-center gap-2 bg-[#f3f4f6] px-4 py-2 font-mono text-xs font-medium tracking-wider text-[#080808] uppercase transition-all hover:bg-white"
                    >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Photographs</span>
                    </button>
                </div>
            )}

            {/* VIEW MODE: SIDEWAYS HORIZONTAL FILMSTRIP VIEW */}
            {viewMode === 'filmstrip' && photoList.length > 0 && (
                <div className="mb-8 max-w-full min-w-0 space-y-3">
                    <div className="flex items-center justify-between font-mono text-xs text-[#8e8e93]">
                        <span>
                            Horizontal Filmstrip ({photoList.length} assets —
                            scroll sideways or use arrows)
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() =>
                                    scrollHorizontally(filmstripRef, -480)
                                }
                                aria-label="Scroll gallery left"
                                className="flex items-center gap-1 border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-[#d4d4d8] hover:bg-[#1f1f1f] hover:text-white"
                            >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                <span>Left</span>
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    scrollHorizontally(filmstripRef, 480)
                                }
                                aria-label="Scroll gallery right"
                                className="flex items-center gap-1 border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-[#d4d4d8] hover:bg-[#1f1f1f] hover:text-white"
                            >
                                <span>Right</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    <div
                        ref={filmstripRef}
                        onWheel={(e) => {
                            if (
                                Math.abs(e.deltaY) > Math.abs(e.deltaX) &&
                                filmstripRef.current
                            ) {
                                e.preventDefault();
                                filmstripRef.current.scrollLeft += e.deltaY;
                            }
                        }}
                        className="flex w-full max-w-full snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
                    >
                        {photoList.map((photo, index) => (
                            <div
                                key={photo.id}
                                className="flex w-[78vw] max-w-72 shrink-0 snap-start flex-col overflow-hidden border border-[#1f1f1f] bg-[#111111] transition-all hover:border-[#383838] sm:w-72"
                            >
                                <div
                                    onClick={() => setInspectorPhoto(photo)}
                                    className="relative aspect-3/2 w-full cursor-pointer overflow-hidden bg-[#0c0c0c]"
                                >
                                    <img
                                        src={
                                            photo.thumbnail_url ||
                                            photo.variants?.thumbnail ||
                                            photo.src
                                        }
                                        alt={photo.title}
                                        loading="lazy"
                                        decoding="async"
                                        className="h-full w-full object-cover"
                                        onError={(e) => {
                                            const img =
                                                e.currentTarget as HTMLImageElement;
                                            if (!img.dataset.fallbackApplied) {
                                                img.dataset.fallbackApplied =
                                                    '1';
                                                img.src =
                                                    photo.src ||
                                                    '/images/photography/harbin/harbin-001.jpg';
                                            }
                                        }}
                                    />
                                </div>
                                <div className="space-y-2 p-3 font-mono">
                                    <div className="truncate text-xs font-medium text-[#f3f4f6]">
                                        {photo.title}
                                    </div>
                                    <div className="flex items-center justify-between border-t border-[#1a1a1a] pt-2">
                                        <span className="text-[10px] text-[#737373]">
                                            #{index + 1} ·{' '}
                                            {photo.formatted_file_size}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                onClick={() =>
                                                    handleMoveSideways(
                                                        index,
                                                        -1,
                                                    )
                                                }
                                                className="border border-[#262626] bg-[#171717] p-1 text-[#a3a3a3] hover:bg-[#242424] hover:text-white disabled:opacity-30"
                                                title="Move Left"
                                            >
                                                <ArrowLeft className="h-3 w-3" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={
                                                    index ===
                                                    photoList.length - 1
                                                }
                                                onClick={() =>
                                                    handleMoveSideways(index, 1)
                                                }
                                                className="border border-[#262626] bg-[#171717] p-1 text-[#a3a3a3] hover:bg-[#242424] hover:text-white disabled:opacity-30"
                                                title="Move Right"
                                            >
                                                <ArrowRight className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* VIEW MODE: VISUAL GRID VIEW */}
            {viewMode === 'grid' && photoList.length > 0 && (
                <div className={`grid w-full max-w-full ${gridColsClass} mb-8`}>
                    {photoList.map((photo, index) => {
                        const isSelected = selectedIds.includes(photo.id);
                        return (
                            <div
                                key={photo.id}
                                className={`group relative flex min-w-0 flex-col overflow-hidden border bg-[#111111] transition-all duration-200 ${
                                    isSelected
                                        ? 'border-[#f3f4f6] ring-1 ring-[#f3f4f6]'
                                        : 'border-[#1f1f1f] hover:border-[#333333]'
                                }`}
                            >
                                {/* Thumbnail Container */}
                                <div
                                    onClick={() => setInspectorPhoto(photo)}
                                    className="relative aspect-3/2 w-full cursor-pointer overflow-hidden bg-[#0c0c0c]"
                                >
                                    <img
                                        src={
                                            photo.thumbnail_url ||
                                            photo.variants?.thumbnail ||
                                            photo.src
                                        }
                                        alt={photo.title}
                                        loading="lazy"
                                        decoding="async"
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                        onError={(e) => {
                                            const img =
                                                e.currentTarget as HTMLImageElement;
                                            if (!img.dataset.fallbackApplied) {
                                                img.dataset.fallbackApplied =
                                                    '1';
                                                img.src =
                                                    photo.src &&
                                                    img.src !==
                                                        window.location.origin +
                                                            photo.src
                                                        ? photo.src
                                                        : '/images/photography/harbin/harbin-001.jpg';
                                            }
                                        }}
                                    />

                                    {/* Top-Right Badges */}
                                    <div className="absolute top-2 right-2 flex items-center gap-1">
                                        {(() => {
                                            const coverBadge =
                                                getCoverAssetBadge(photo);
                                            if (!coverBadge) return null;
                                            return (
                                                <span
                                                    title={`${coverBadge.label}: ${coverBadge.target}`}
                                                    className="flex items-center gap-1 border border-amber-500/40 bg-black/90 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-amber-300 uppercase shadow-sm backdrop-blur-sm"
                                                >
                                                    <Layers className="h-2.5 w-2.5 text-amber-400" />
                                                    <span>COVER</span>
                                                </span>
                                            );
                                        })()}
                                        {photo.is_featured && (
                                            <span
                                                title="Featured Hero"
                                                className="rounded-sm border border-amber-500/30 bg-black/80 p-1 text-amber-400 backdrop-blur-sm"
                                            >
                                                <Star className="h-2.5 w-2.5 fill-amber-400" />
                                            </span>
                                        )}
                                        {!photo.is_published && (
                                            <span className="border border-amber-800/50 bg-amber-950/90 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-amber-300 uppercase">
                                                Draft
                                            </span>
                                        )}
                                    </div>

                                    {/* Top-Left Selection Checkbox */}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleSelect(photo.id);
                                        }}
                                        className={`absolute top-2 left-2 border bg-black/70 p-1 backdrop-blur-sm transition-opacity ${
                                            isSelected
                                                ? 'border-[#f3f4f6] text-[#f3f4f6] opacity-100'
                                                : 'border-[#333333] text-[#737373] opacity-0 group-hover:opacity-100 hover:text-[#f3f4f6]'
                                        }`}
                                    >
                                        {isSelected ? (
                                            <CheckSquare className="h-3.5 w-3.5 text-[#f3f4f6]" />
                                        ) : (
                                            <Square className="h-3.5 w-3.5" />
                                        )}
                                    </button>

                                    {/* Aspect Ratio Badge on hover */}
                                    <div className="absolute bottom-2 left-2 border border-[#333333] bg-black/80 px-1.5 py-0.5 font-mono text-[9px] text-[#a3a3a3] opacity-0 transition-opacity group-hover:opacity-100">
                                        {photo.aspect_ratio ||
                                            photo.orientation}
                                    </div>

                                    {/* Quick Hover Action HUD */}
                                    <div className="pointer-events-none absolute inset-0 flex flex-wrap content-center items-center justify-center gap-1.5 bg-black/65 px-2 opacity-0 transition-opacity group-hover:opacity-100">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setInspectorPhoto(photo);
                                            }}
                                            className="pointer-events-auto border border-[#333333] bg-[#171717] p-2 text-[#f3f4f6] transition-colors hover:bg-[#262626]"
                                            title="Inspect Technical HUD"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleOpenEditModal(photo);
                                            }}
                                            className="pointer-events-auto border border-[#333333] bg-[#171717] p-2 text-[#f3f4f6] transition-colors hover:bg-[#262626]"
                                            title="Edit Metadata & Optical Parameters"
                                        >
                                            <Sliders className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleOpenCoverModal(photo);
                                            }}
                                            className="pointer-events-auto border border-[#333333] bg-[#171717] p-2 text-amber-300 transition-colors hover:bg-[#262626]"
                                            title="Designate as Cover"
                                        >
                                            <Layers className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleOpenReplaceModal(photo);
                                            }}
                                            className="pointer-events-auto border border-[#333333] bg-[#171717] p-2 text-[#f3f4f6] transition-colors hover:bg-[#262626]"
                                            title="Replace Image File"
                                        >
                                            <ArrowLeftRight className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggleFeatured(photo);
                                            }}
                                            className={`pointer-events-auto border border-[#333333] bg-[#171717] p-2 transition-colors hover:bg-[#262626] ${photo.is_featured ? 'text-amber-400' : 'text-[#737373] hover:text-amber-400'}`}
                                            title={
                                                photo.is_featured
                                                    ? 'Unfeature Hero'
                                                    : 'Feature as Hero'
                                            }
                                        >
                                            <Star
                                                className={`h-3.5 w-3.5 ${photo.is_featured ? 'fill-amber-400' : ''}`}
                                            />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setBulkDeleteTarget([photo.id]);
                                            }}
                                            className="pointer-events-auto border border-[#333333] bg-[#171717] p-2 text-[#737373] transition-colors hover:border-red-900/60 hover:bg-red-950/70 hover:text-red-400"
                                            title="Delete Photograph"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Metadata Footer Strip */}
                                <div className="flex flex-1 flex-col justify-between p-2.5 font-mono">
                                    <div>
                                        <div
                                            onClick={() =>
                                                setInspectorPhoto(photo)
                                            }
                                            className="cursor-pointer truncate font-sans text-xs font-medium text-[#f3f4f6] hover:underline"
                                            title={photo.title}
                                        >
                                            {photo.title}
                                        </div>

                                        <div className="mt-1 flex items-center gap-1.5 truncate text-[10px] text-[#737373]">
                                            {photo.collection ? (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedCollection(
                                                            photo.collection!
                                                                .slug,
                                                        );
                                                        applyFilters({
                                                            collection:
                                                                photo
                                                                    .collection!
                                                                    .slug,
                                                        });
                                                    }}
                                                    className="flex cursor-pointer items-center gap-1 truncate text-left text-[#a3a3a3] transition-colors hover:text-[#f3f4f6] hover:underline"
                                                    title={`Filter library by ${photo.collection.title}`}
                                                >
                                                    <Folder className="h-2.5 w-2.5 shrink-0 text-[#737373]" />
                                                    <span className="truncate">
                                                        {photo.collection.title}
                                                    </span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedCollection(
                                                            'uncategorized',
                                                        );
                                                        applyFilters({
                                                            collection:
                                                                'uncategorized',
                                                        });
                                                    }}
                                                    className="flex cursor-pointer items-center gap-1 text-left text-[#737373] transition-colors hover:text-amber-400 hover:underline"
                                                    title="Filter library by unassigned assets"
                                                >
                                                    <Folder className="h-2.5 w-2.5 shrink-0 text-[#525252]" />
                                                    <span>Uncategorized</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#1a1a1a] pt-2 text-[10px] text-[#525252]">
                                        <span className="truncate">
                                            {photo.formatted_file_size}
                                        </span>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleMoveSideways(
                                                        index,
                                                        -1,
                                                    );
                                                }}
                                                className="border border-[#242424] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:bg-[#242424] hover:text-white disabled:opacity-30"
                                                title="Move Image Left"
                                            >
                                                <ArrowLeft className="h-2.5 w-2.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={
                                                    index ===
                                                    photoList.length - 1
                                                }
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleMoveSideways(
                                                        index,
                                                        1,
                                                    );
                                                }}
                                                className="border border-[#242424] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:bg-[#242424] hover:text-white disabled:opacity-30"
                                                title="Move Image Right"
                                            >
                                                <ArrowRight className="h-2.5 w-2.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* VIEW MODE: DETAILED TABLE VIEW */}
            {viewMode === 'table' && photoList.length > 0 && (
                <div className="mb-8 overflow-x-auto border border-[#1f1f1f] bg-[#111111] font-mono text-xs">
                    <table className="w-full min-w-195 border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[#1f1f1f] bg-[#0d0d0d] text-[10px] tracking-wider text-[#737373] uppercase">
                                <th className="w-8 p-3">
                                    <button onClick={toggleSelectAll}>
                                        {selectedIds.length ===
                                            photoList.length &&
                                        photoList.length > 0 ? (
                                            <CheckSquare className="h-3.5 w-3.5 text-[#f3f4f6]" />
                                        ) : (
                                            <Square className="h-3.5 w-3.5" />
                                        )}
                                    </button>
                                </th>
                                <th className="p-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const next =
                                                selectedSort === 'title_asc'
                                                    ? 'title_desc'
                                                    : 'title_asc';
                                            setSelectedSort(next);
                                            applyFilters({ sort: next });
                                        }}
                                        className="flex items-center gap-1 transition-colors hover:text-[#f3f4f6]"
                                        title="Sort by Title"
                                    >
                                        <span>Asset</span>
                                        <ArrowUpDown className="h-2.5 w-2.5 text-[#525252]" />
                                    </button>
                                </th>
                                <th className="p-3">Collection</th>
                                <th className="p-3">Dimensions & Ratio</th>
                                <th className="p-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const next =
                                                selectedSort === 'size_desc'
                                                    ? 'size_asc'
                                                    : 'size_desc';
                                            setSelectedSort(next);
                                            applyFilters({ sort: next });
                                        }}
                                        className="flex items-center gap-1 transition-colors hover:text-[#f3f4f6]"
                                        title="Sort by File Size"
                                    >
                                        <span>File Size</span>
                                        <ArrowUpDown className="h-2.5 w-2.5 text-[#525252]" />
                                    </button>
                                </th>
                                <th className="p-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const next =
                                                selectedSort === 'date_desc'
                                                    ? 'date_asc'
                                                    : 'date_desc';
                                            setSelectedSort(next);
                                            applyFilters({ sort: next });
                                        }}
                                        className="flex items-center gap-1 transition-colors hover:text-[#f3f4f6]"
                                        title="Sort by Capture Date"
                                    >
                                        <span>Date</span>
                                        {selectedSort === 'date_desc' ? (
                                            <ArrowDown className="h-2.5 w-2.5 text-amber-400" />
                                        ) : selectedSort === 'date_asc' ? (
                                            <ArrowUp className="h-2.5 w-2.5 text-amber-400" />
                                        ) : (
                                            <ArrowUpDown className="h-2.5 w-2.5 text-[#525252]" />
                                        )}
                                    </button>
                                </th>
                                <th className="p-3">Camera & Optics</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#171717]">
                            {photoList.map((photo) => {
                                const isSelected = selectedIds.includes(
                                    photo.id,
                                );
                                return (
                                    <tr
                                        key={photo.id}
                                        className={`transition-colors hover:bg-[#141414] ${
                                            isSelected ? 'bg-[#181818]' : ''
                                        }`}
                                    >
                                        <td className="p-3">
                                            <button
                                                onClick={() =>
                                                    toggleSelect(photo.id)
                                                }
                                            >
                                                {isSelected ? (
                                                    <CheckSquare className="h-3.5 w-3.5 text-[#f3f4f6]" />
                                                ) : (
                                                    <Square className="h-3.5 w-3.5 text-[#525252]" />
                                                )}
                                            </button>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={
                                                        photo.thumbnail_url ||
                                                        photo.variants
                                                            ?.thumbnail ||
                                                        photo.src
                                                    }
                                                    alt={photo.title}
                                                    loading="lazy"
                                                    className="h-7 w-10 cursor-pointer border border-[#242424] bg-[#080808] object-cover"
                                                    onClick={() =>
                                                        setInspectorPhoto(photo)
                                                    }
                                                />
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            onClick={() =>
                                                                setInspectorPhoto(
                                                                    photo,
                                                                )
                                                            }
                                                            className="cursor-pointer font-sans font-medium text-[#f3f4f6] hover:underline"
                                                        >
                                                            {photo.title}
                                                        </span>
                                                        {(() => {
                                                            const coverBadge =
                                                                getCoverAssetBadge(
                                                                    photo,
                                                                );
                                                            if (!coverBadge)
                                                                return null;
                                                            return (
                                                                <span
                                                                    title={`${coverBadge.label}: ${coverBadge.target}`}
                                                                    className="flex items-center gap-1 border border-amber-900/40 bg-amber-950/40 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-amber-300 uppercase"
                                                                >
                                                                    <Layers className="h-2.5 w-2.5 text-amber-400" />
                                                                    <span>
                                                                        Cover
                                                                    </span>
                                                                </span>
                                                            );
                                                        })()}
                                                    </div>
                                                    <div className="text-[10px] text-[#525252]">
                                                        {photo.original_filename ||
                                                            photo.src}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-3 text-[#a3a3a3]">
                                            {photo.collection ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedCollection(
                                                            photo.collection!
                                                                .slug,
                                                        );
                                                        applyFilters({
                                                            collection:
                                                                photo
                                                                    .collection!
                                                                    .slug,
                                                        });
                                                    }}
                                                    className="flex cursor-pointer items-center gap-1.5 text-left text-[#a3a3a3] transition-colors hover:text-[#f3f4f6] hover:underline"
                                                    title={`Filter by ${photo.collection.title}`}
                                                >
                                                    <Folder className="h-3 w-3 text-[#737373]" />
                                                    <span>
                                                        {photo.collection.title}
                                                    </span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedCollection(
                                                            'uncategorized',
                                                        );
                                                        applyFilters({
                                                            collection:
                                                                'uncategorized',
                                                        });
                                                    }}
                                                    className="flex cursor-pointer items-center gap-1.5 text-left text-[#525252] transition-colors hover:text-amber-400 hover:underline"
                                                    title="Filter by unassigned assets"
                                                >
                                                    <Folder className="h-3 w-3 text-[#525252]" />
                                                    <span>Unassigned</span>
                                                </button>
                                            )}
                                        </td>
                                        <td className="p-3 text-[#a3a3a3]">
                                            <div>{photo.dimensions_label}</div>
                                            <div className="text-[10px] text-[#525252]">
                                                {photo.aspect_ratio ||
                                                    photo.orientation}
                                            </div>
                                        </td>
                                        <td className="p-3 text-[#a3a3a3]">
                                            {photo.formatted_file_size}
                                        </td>
                                        <td className="p-3 text-[#a3a3a3]">
                                            <div className="font-mono text-[#f3f4f6]">
                                                {photo.date || '—'}
                                            </div>
                                            <div className="text-[10px] text-[#525252]">
                                                {photo.created_at
                                                    ? photo.created_at.split(
                                                          'T',
                                                      )[0]
                                                    : 'Indexed'}
                                            </div>
                                        </td>
                                        <td className="p-3 text-[#a3a3a3]">
                                            <div>
                                                {photo.camera ||
                                                    'Fujifilm X-T5'}
                                            </div>
                                            <div className="text-[10px] text-[#525252]">
                                                {[
                                                    photo.focal_length,
                                                    photo.aperture,
                                                    photo.shutter_speed,
                                                    photo.iso,
                                                ]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col gap-1">
                                                {photo.is_published ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                                        <span>Published</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-400">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                                                        <span>Draft</span>
                                                    </span>
                                                )}
                                                {photo.is_featured && (
                                                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-400">
                                                        <Star className="h-2.5 w-2.5 fill-amber-400" />
                                                        <span>Featured</span>
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() =>
                                                        setInspectorPhoto(photo)
                                                    }
                                                    className="p-1 text-[#737373] hover:text-[#f3f4f6]"
                                                    title="Inspect Asset"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleOpenEditModal(
                                                            photo,
                                                        )
                                                    }
                                                    className="p-1 text-[#737373] hover:text-[#f3f4f6]"
                                                    title="Edit Metadata & Optics"
                                                >
                                                    <Sliders className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleOpenCoverModal(
                                                            photo,
                                                        )
                                                    }
                                                    className="p-1 text-[#737373] hover:text-amber-400"
                                                    title="Designate as Cover"
                                                >
                                                    <Layers className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleToggleFeatured(
                                                            photo,
                                                        )
                                                    }
                                                    className={`p-1 transition-colors ${photo.is_featured ? 'text-amber-400 hover:text-amber-300' : 'text-[#737373] hover:text-amber-400'}`}
                                                    title={
                                                        photo.is_featured
                                                            ? 'Unfeature Hero'
                                                            : 'Feature as Hero'
                                                    }
                                                >
                                                    <Star
                                                        className={`h-3.5 w-3.5 ${photo.is_featured ? 'fill-amber-400' : ''}`}
                                                    />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleOpenReplaceModal(
                                                            photo,
                                                        )
                                                    }
                                                    className="p-1 text-[#737373] hover:text-[#f3f4f6]"
                                                    title="Replace Image File"
                                                >
                                                    <ArrowLeftRight className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setBulkDeleteTarget([
                                                            photo.id,
                                                        ])
                                                    }
                                                    className="p-1 text-[#737373] hover:text-red-400"
                                                    title="Delete Asset"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* PAGINATION & PAGE-SIZE BAR */}
            {media.total > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1f1f1f] pt-4 font-mono text-xs text-[#a3a3a3]">
                    <div className="flex flex-wrap items-center gap-4">
                        <div>
                            Showing{' '}
                            <span className="text-[#f3f4f6]">
                                {media.from ?? 1}–{media.to ?? photoList.length}
                            </span>{' '}
                            of{' '}
                            <span className="text-[#f3f4f6]">
                                {media.total.toLocaleString()}
                            </span>{' '}
                            assets
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] tracking-wider text-[#737373] uppercase">
                                Per Page
                            </span>
                            <select
                                value={perPage}
                                onChange={(e) => {
                                    const nextSize = Number(e.target.value);
                                    setPerPage(nextSize);
                                    setSelectedIds([]);
                                    applyFilters({ per_page: nextSize });
                                }}
                                aria-label="Items per page"
                                className="border border-[#242424] bg-[#171717] px-2 py-1 font-mono text-xs text-[#f3f4f6] focus:border-[#404040] focus:outline-none"
                            >
                                <option value={24}>24</option>
                                <option value={36}>36</option>
                                <option value={60}>60</option>
                                <option value={96}>96</option>
                            </select>
                        </div>
                    </div>
                    {media.last_page > 1 && (
                        <div className="flex flex-wrap items-center gap-1">
                            {media.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    disabled={!link.url}
                                    onClick={() =>
                                        link.url &&
                                        router.get(
                                            link.url,
                                            {},
                                            { preserveScroll: true },
                                        )
                                    }
                                    className={`border px-2.5 py-1 text-xs ${
                                        link.active
                                            ? 'border-[#f3f4f6] bg-[#f3f4f6] font-semibold text-[#080808]'
                                            : 'border-[#242424] bg-[#111111] text-[#a3a3a3] hover:bg-[#1a1a1a] hover:text-[#f3f4f6]'
                                    } transition-colors disabled:pointer-events-none disabled:opacity-40`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* MODAL 1: BATCH / DROPZONE MULTIPLE IMAGE UPLOAD DIALOG */}
            <Modal
                isOpen={isUploadOpen}
                onClose={() => {
                    clearQueuedFiles();
                    setIsUploadOpen(false);
                }}
                title="Multiple Image Upload & Technical Processing"
                subtitle="Drop or select multiple high-resolution master photographs. Camera metadata, optical exposure settings, dimensions, and dominant architectural palettes are extracted automatically."
                maxWidth="max-w-3xl"
            >
                <form
                    onSubmit={handleUploadSubmit}
                    className="space-y-4 font-mono text-xs"
                >
                    {/* Drag and Drop Container */}
                    <div
                        onDragEnter={handleDragEnter}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative cursor-pointer border-2 border-dashed p-8 text-center transition-all duration-200 ${
                            isDragging
                                ? 'scale-[0.99] border-[#f3f4f6] bg-[#1a1a1a]'
                                : 'border-[#262626] bg-[#111111] hover:border-[#404040]'
                        }`}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            onChange={handleFilesSelected}
                            className="hidden"
                        />
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#262626] bg-[#171717]">
                            <Upload
                                className={`h-5 w-5 transition-transform ${isDragging ? '-translate-y-1 text-[#f3f4f6]' : 'text-[#737373]'}`}
                            />
                        </div>
                        <div className="mb-1 text-sm font-medium text-[#f3f4f6]">
                            {isDragging
                                ? 'Release files to drop into archive queue'
                                : 'Drag & drop multiple photographs here, or click to browse'}
                        </div>
                        <div className="text-[10px] text-[#525252]">
                            Supports multiple JPEG, PNG, WebP, AVIF up to 25MB
                            each · Originals preserved · GPS &amp; private EXIF
                            stripped from public copies
                        </div>
                    </div>

                    {/* Queued Image Thumbnails Visual Grid */}
                    {filePreviews.length > 0 && (
                        <div className="space-y-3 border border-[#1f1f1f] bg-[#111111] p-4">
                            <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2 text-[11px]">
                                <div className="flex items-center gap-2 text-[#f3f4f6]">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                                    <span className="font-semibold">
                                        {filePreviews.length} photograph(s)
                                        queued
                                    </span>
                                    <span className="text-[#737373]">
                                        (
                                        {formatBytes(
                                            uploadForm.data.files.reduce(
                                                (acc, f) => acc + f.size,
                                                0,
                                            ),
                                        )}{' '}
                                        total)
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="border border-[#262626] bg-[#171717] px-2 py-1 text-[10px] tracking-wider text-[#a3a3a3] uppercase hover:text-[#f3f4f6]"
                                    >
                                        + Add More
                                    </button>
                                    <button
                                        type="button"
                                        onClick={clearQueuedFiles}
                                        className="border border-[#262626] bg-[#171717] px-2 py-1 text-[10px] tracking-wider text-red-400 uppercase hover:text-red-300"
                                    >
                                        Clear Queue
                                    </button>
                                </div>
                            </div>

                            <div className="grid max-h-56 grid-cols-3 gap-2.5 overflow-y-auto p-1 sm:grid-cols-4 md:grid-cols-6">
                                {filePreviews.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="group relative aspect-3/2 overflow-hidden border border-[#242424] bg-[#0c0c0c]"
                                    >
                                        <img
                                            src={item.previewUrl}
                                            alt={item.name}
                                            className="h-full w-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeQueuedFile(idx);
                                            }}
                                            className="absolute top-1 right-1 bg-black/80 p-1 text-[#a3a3a3] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-950/90 hover:text-red-400"
                                            title="Remove from upload queue"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                        <div className="absolute inset-x-0 bottom-0 truncate bg-black/80 p-1 text-[9px] text-[#a3a3a3]">
                                            {item.name}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Comprehensive Upload Progress HUD */}
                    {uploadForm.processing && (
                        <div className="animate-in space-y-2.5 border border-[#262626] bg-[#141414] p-4 font-mono duration-150 fade-in">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="flex items-center gap-2 font-medium text-[#f3f4f6]">
                                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                                    <span>
                                        {uploadForm.progress?.percentage &&
                                        uploadForm.progress.percentage < 100
                                            ? `Uploading ${uploadForm.data.files.length} master photographs...`
                                            : 'Processing master files: Extracting EXIF & sampling palettes...'}
                                    </span>
                                </span>
                                <span className="font-semibold text-[#f3f4f6]">
                                    {uploadForm.progress
                                        ? `${uploadForm.progress.percentage}%`
                                        : 'Processing...'}
                                </span>
                            </div>

                            {/* Architectural High-Contrast Progress Track */}
                            <div className="h-2 w-full overflow-hidden border border-[#242424] bg-[#0c0c0c] p-0.5">
                                <div
                                    className="h-full bg-[#f3f4f6] transition-all duration-200"
                                    style={{
                                        width: `${uploadForm.progress?.percentage || (uploadForm.processing ? 100 : 0)}%`,
                                    }}
                                />
                            </div>

                            <div className="flex items-center justify-between text-[10px] text-[#737373]">
                                <span>
                                    {uploadForm.progress
                                        ? `${formatBytes(uploadForm.progress.loaded ?? 0)} of ${formatBytes(uploadForm.progress.total ?? 0)} transferred`
                                        : 'Awaiting server telemetry...'}
                                </span>
                                <span>
                                    Do not close this window during extraction
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Batch Attributes */}
                    <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                        <FormSelect
                            label="Assign to Collection"
                            value={uploadForm.data.collection_slug}
                            onChange={(e) =>
                                uploadForm.setData(
                                    'collection_slug',
                                    e.target.value,
                                )
                            }
                            options={[
                                {
                                    value: '',
                                    label: 'None (Loose Asset / Unassigned)',
                                },
                                ...collections.map((c) => ({
                                    value: c.slug,
                                    label: `${c.title} (${c.photographs_count ?? 0} photos)`,
                                })),
                            ]}
                        />

                        <FormInput
                            label="Category"
                            value={uploadForm.data.category}
                            onChange={(e) =>
                                uploadForm.setData('category', e.target.value)
                            }
                            placeholder="e.g. Documentary, Architecture"
                        />

                        <FormInput
                            label="Location"
                            value={uploadForm.data.location}
                            onChange={(e) =>
                                uploadForm.setData('location', e.target.value)
                            }
                            placeholder="e.g. Harbin, China"
                        />

                        <FormInput
                            label="Tags (comma-separated)"
                            value={uploadForm.data.tags}
                            onChange={(e) =>
                                uploadForm.setData('tags', e.target.value)
                            }
                            placeholder="35mm, monochrome, winter"
                        />
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                        <FormCheckbox
                            label="Publish immediately to public portfolio"
                            checked={uploadForm.data.is_published}
                            onChange={(e) =>
                                uploadForm.setData(
                                    'is_published',
                                    e.target.checked,
                                )
                            }
                        />
                        <FormCheckbox
                            label="Mark as Featured Hero"
                            checked={uploadForm.data.is_featured}
                            onChange={(e) =>
                                uploadForm.setData(
                                    'is_featured',
                                    e.target.checked,
                                )
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#1f1f1f] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsUploadOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={uploadForm.processing}
                            disabled={
                                uploadForm.data.files.length === 0 ||
                                uploadForm.processing
                            }
                        >
                            {uploadForm.processing
                                ? `Importing... (${uploadForm.progress?.percentage || 100}%)`
                                : `Start Import (${uploadForm.data.files.length})`}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* MODAL 2: DARKROOM ASSET INSPECTOR HUD */}
            <Modal
                isOpen={!!inspectorPhoto}
                onClose={() => setInspectorPhoto(null)}
                title={inspectorPhoto?.title || 'Technical Asset Inspector'}
                subtitle={`Dimensions: ${inspectorPhoto?.dimensions_label || '—'} · Format: ${inspectorPhoto?.mime_type || 'image/jpeg'} · File: ${inspectorPhoto?.formatted_file_size || '—'}`}
                maxWidth="max-w-4xl"
            >
                {inspectorPhoto && (
                    <div className="space-y-6 font-mono text-xs">
                        {/* High-Resolution Preview Banner with 1:1 Pixel Zoom Toggle */}
                        <div
                            className={`relative flex w-full items-center justify-center overflow-hidden border border-[#242424] bg-[#080808] transition-all ${
                                inspectorZoom === 'actual'
                                    ? 'h-125 cursor-zoom-out overflow-auto'
                                    : 'aspect-16/10 cursor-zoom-in'
                            }`}
                            onClick={() =>
                                setInspectorZoom((prev) =>
                                    prev === 'fit' ? 'actual' : 'fit',
                                )
                            }
                        >
                            <img
                                src={
                                    inspectorZoom === 'actual'
                                        ? inspectorPhoto.src
                                        : inspectorPhoto.optimized_url ||
                                          inspectorPhoto.variants?.large ||
                                          inspectorPhoto.variants?.medium ||
                                          inspectorPhoto.src
                                }
                                alt={inspectorPhoto.title}
                                className={`transition-all duration-200 ${
                                    inspectorZoom === 'actual'
                                        ? 'h-auto w-auto max-w-none object-none'
                                        : 'max-h-full max-w-full object-contain'
                                }`}
                            />

                            <div className="pointer-events-none absolute bottom-3 left-3 border border-[#333333] bg-black/80 px-2.5 py-1 text-[11px] text-[#f3f4f6] backdrop-blur-sm">
                                {inspectorPhoto.dimensions_label} (
                                {inspectorPhoto.aspect_ratio ||
                                    inspectorPhoto.orientation}
                                )
                            </div>

                            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setInspectorZoom((prev) =>
                                            prev === 'fit' ? 'actual' : 'fit',
                                        );
                                    }}
                                    className="border border-[#333333] bg-black/80 px-2 py-1 font-mono text-[10px] text-[#f3f4f6] transition-colors hover:bg-[#202020]"
                                >
                                    {inspectorZoom === 'actual'
                                        ? 'FIT TO VIEW'
                                        : '1:1 ACTUAL PIXELS'}
                                </button>
                                <a
                                    href={inspectorPhoto.src}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="border border-[#333333] bg-black/80 p-1.5 text-[#f3f4f6] transition-colors hover:bg-[#202020]"
                                    title="Open full resolution in new tab"
                                >
                                    <Maximize2 className="h-3.5 w-3.5" />
                                </a>
                            </div>
                        </div>

                        {/* Architectural Color Palette Swatches */}
                        {inspectorPhoto.color_palette &&
                            inspectorPhoto.color_palette.length > 0 && (
                                <div>
                                    <div className="mb-2 text-[10px] tracking-wider text-[#737373] uppercase">
                                        Dominant Architectural Color Palette
                                        (Click swatch to copy hex)
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {inspectorPhoto.color_palette.map(
                                            (hex, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() =>
                                                        copyToClipboard(
                                                            hex,
                                                            `hex-${i}`,
                                                        )
                                                    }
                                                    className="group relative h-9 flex-1 rounded-none border border-[#2e2e2e] transition-transform hover:scale-105"
                                                    style={{
                                                        backgroundColor: hex,
                                                    }}
                                                    title={`Copy ${hex}`}
                                                >
                                                    <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-[9px] text-white opacity-0 group-hover:opacity-100">
                                                        {copiedSnippet ===
                                                        `hex-${i}`
                                                            ? 'COPIED'
                                                            : hex}
                                                    </span>
                                                </button>
                                            ),
                                        )}
                                    </div>
                                </div>
                            )}

                        {/* Technical EXIF HUD Grid */}
                        <div className="grid grid-cols-2 gap-3 border border-[#1f1f1f] bg-[#111111] p-4 sm:grid-cols-5">
                            <div>
                                <div className="mb-0.5 text-[10px] tracking-wider text-[#737373] uppercase">
                                    Camera Body
                                </div>
                                <div className="font-sans text-xs font-medium text-[#f3f4f6]">
                                    {inspectorPhoto.camera || 'Fujifilm X-T5'}
                                </div>
                            </div>
                            <div>
                                <div className="mb-0.5 text-[10px] tracking-wider text-[#737373] uppercase">
                                    Lens Specification
                                </div>
                                <div className="font-sans text-xs font-medium text-[#f3f4f6]">
                                    {inspectorPhoto.lens || 'XF 35mm f/1.4 R'}
                                </div>
                            </div>
                            <div>
                                <div className="mb-0.5 text-[10px] tracking-wider text-[#737373] uppercase">
                                    Optical Exposure
                                </div>
                                <div className="text-xs text-[#f3f4f6]">
                                    {[
                                        inspectorPhoto.focal_length,
                                        inspectorPhoto.aperture,
                                        inspectorPhoto.shutter_speed,
                                        inspectorPhoto.iso,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </div>
                            </div>
                            <div>
                                <div className="mb-0.5 text-[10px] tracking-wider text-[#737373] uppercase">
                                    Location & Date
                                </div>
                                <div className="text-xs text-[#f3f4f6]">
                                    {inspectorPhoto.location || 'Field Archive'}{' '}
                                    ({inspectorPhoto.date || '2024'})
                                </div>
                            </div>
                            <div>
                                <div className="mb-0.5 text-[10px] tracking-wider text-[#737373] uppercase">
                                    Collection Series
                                </div>
                                {inspectorPhoto.collection ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const slug =
                                                inspectorPhoto.collection!.slug;
                                            setInspectorPhoto(null);
                                            setSelectedCollection(slug);
                                            applyFilters({ collection: slug });
                                        }}
                                        className="flex cursor-pointer items-center gap-1 truncate text-left text-xs text-[#f3f4f6] hover:underline"
                                        title={`Filter library by ${inspectorPhoto.collection.title}`}
                                    >
                                        <Folder className="h-3 w-3 shrink-0 text-[#737373]" />
                                        <span className="truncate">
                                            {inspectorPhoto.collection.title}
                                        </span>
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInspectorPhoto(null);
                                            setSelectedCollection(
                                                'uncategorized',
                                            );
                                            applyFilters({
                                                collection: 'uncategorized',
                                            });
                                        }}
                                        className="flex cursor-pointer items-center gap-1 text-left text-xs text-[#737373] hover:text-amber-400 hover:underline"
                                        title="Filter library by unassigned assets"
                                    >
                                        <Folder className="h-3 w-3 shrink-0 text-[#525252]" />
                                        <span>Unassigned</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Preserved Extended Photographic Metadata (Stored Separately in DB) */}
                        {inspectorPhoto.metadata &&
                            (inspectorPhoto.metadata.focal_length_35mm ||
                                inspectorPhoto.metadata.exposure_bias ||
                                inspectorPhoto.metadata.metering_mode ||
                                inspectorPhoto.metadata.white_balance ||
                                inspectorPhoto.metadata.color_space ||
                                inspectorPhoto.metadata.flash ||
                                inspectorPhoto.metadata.captured_at) && (
                                <div className="border border-[#1f1f1f] bg-[#0e0e0e] px-4 py-3">
                                    <div className="mb-2 text-[10px] tracking-wider text-[#737373] uppercase">
                                        Preserved Database Photographic Metadata
                                        (GPS &amp; Private EXIF Stripped)
                                    </div>
                                    <div className="flex flex-wrap gap-2 font-mono text-[10px]">
                                        {inspectorPhoto.metadata
                                            .focal_length_35mm && (
                                            <span className="border border-[#262626] bg-[#161616] px-2 py-0.5 text-[#d4d4d4]">
                                                35mm Eq:{' '}
                                                {
                                                    inspectorPhoto.metadata
                                                        .focal_length_35mm
                                                }
                                            </span>
                                        )}
                                        {inspectorPhoto.metadata
                                            .exposure_bias && (
                                            <span className="border border-[#262626] bg-[#161616] px-2 py-0.5 text-[#d4d4d4]">
                                                Bias:{' '}
                                                {
                                                    inspectorPhoto.metadata
                                                        .exposure_bias
                                                }
                                            </span>
                                        )}
                                        {inspectorPhoto.metadata
                                            .metering_mode && (
                                            <span className="border border-[#262626] bg-[#161616] px-2 py-0.5 text-[#d4d4d4]">
                                                Metering:{' '}
                                                {
                                                    inspectorPhoto.metadata
                                                        .metering_mode
                                                }
                                            </span>
                                        )}
                                        {inspectorPhoto.metadata
                                            .white_balance && (
                                            <span className="border border-[#262626] bg-[#161616] px-2 py-0.5 text-[#d4d4d4]">
                                                WB:{' '}
                                                {
                                                    inspectorPhoto.metadata
                                                        .white_balance
                                                }
                                            </span>
                                        )}
                                        {inspectorPhoto.metadata
                                            .color_space && (
                                            <span className="border border-[#262626] bg-[#161616] px-2 py-0.5 text-[#d4d4d4]">
                                                Color:{' '}
                                                {
                                                    inspectorPhoto.metadata
                                                        .color_space
                                                }
                                            </span>
                                        )}
                                        {inspectorPhoto.metadata.flash && (
                                            <span className="border border-[#262626] bg-[#161616] px-2 py-0.5 text-[#d4d4d4]">
                                                Flash:{' '}
                                                {inspectorPhoto.metadata.flash}
                                            </span>
                                        )}
                                        {inspectorPhoto.metadata
                                            .captured_at && (
                                            <span className="border border-[#262626] bg-[#161616] px-2 py-0.5 text-[#a3a3a3]">
                                                Captured:{' '}
                                                {inspectorPhoto.metadata.captured_at
                                                    .replace('T', ' ')
                                                    .slice(0, 19)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}

                        {/* Separated Original, Thumbnail & Optimized Copy Storage */}
                        {inspectorPhoto.variants &&
                            Object.keys(inspectorPhoto.variants).length > 0 && (
                                <div>
                                    <div className="mb-2 text-[10px] tracking-wider text-[#737373] uppercase">
                                        Separated Storage Layers (Original
                                        Preserved · Thumbnails &amp; Optimized
                                        Copies Isolated)
                                    </div>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                copyToClipboard(
                                                    inspectorPhoto.src,
                                                    'layer-original',
                                                )
                                            }
                                            className="border border-[#262626] bg-[#111111] p-2.5 text-left transition-colors hover:bg-[#181818]"
                                            title={inspectorPhoto.src}
                                        >
                                            <div className="mb-1 flex items-center justify-between">
                                                <span className="border border-amber-800/40 bg-amber-950/60 px-1.5 py-0.5 text-[9px] tracking-wider text-amber-300 uppercase">
                                                    Original
                                                </span>
                                                <Copy className="h-3 w-3 text-[#737373]" />
                                            </div>
                                            <div className="truncate text-[10px] text-[#a3a3a3]">
                                                {inspectorPhoto.src}
                                            </div>
                                        </button>
                                        {inspectorPhoto.variants.thumbnail && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    copyToClipboard(
                                                        inspectorPhoto.variants!
                                                            .thumbnail!,
                                                        'layer-thumb',
                                                    )
                                                }
                                                className="border border-[#262626] bg-[#111111] p-2.5 text-left transition-colors hover:bg-[#181818]"
                                                title={
                                                    inspectorPhoto.variants
                                                        .thumbnail
                                                }
                                            >
                                                <div className="mb-1 flex items-center justify-between">
                                                    <span className="border border-emerald-800/40 bg-emerald-950/60 px-1.5 py-0.5 text-[9px] tracking-wider text-emerald-300 uppercase">
                                                        Thumbnail · 400w
                                                    </span>
                                                    <Copy className="h-3 w-3 text-[#737373]" />
                                                </div>
                                                <div className="truncate text-[10px] text-[#a3a3a3]">
                                                    {
                                                        inspectorPhoto.variants
                                                            .thumbnail
                                                    }
                                                </div>
                                            </button>
                                        )}
                                        {inspectorPhoto.variants.medium && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    copyToClipboard(
                                                        inspectorPhoto.variants!
                                                            .medium!,
                                                        'layer-medium',
                                                    )
                                                }
                                                className="border border-[#262626] bg-[#111111] p-2.5 text-left transition-colors hover:bg-[#181818]"
                                                title={
                                                    inspectorPhoto.variants
                                                        .medium
                                                }
                                            >
                                                <div className="mb-1 flex items-center justify-between">
                                                    <span className="border border-sky-800/40 bg-sky-950/60 px-1.5 py-0.5 text-[9px] tracking-wider text-sky-300 uppercase">
                                                        Optimized · 800w
                                                    </span>
                                                    <Copy className="h-3 w-3 text-[#737373]" />
                                                </div>
                                                <div className="truncate text-[10px] text-[#a3a3a3]">
                                                    {
                                                        inspectorPhoto.variants
                                                            .medium
                                                    }
                                                </div>
                                            </button>
                                        )}
                                        {inspectorPhoto.variants.large && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    copyToClipboard(
                                                        inspectorPhoto.variants!
                                                            .large!,
                                                        'layer-large',
                                                    )
                                                }
                                                className="border border-[#262626] bg-[#111111] p-2.5 text-left transition-colors hover:bg-[#181818]"
                                                title={
                                                    inspectorPhoto.variants
                                                        .large
                                                }
                                            >
                                                <div className="mb-1 flex items-center justify-between">
                                                    <span className="border border-sky-800/40 bg-sky-950/60 px-1.5 py-0.5 text-[9px] tracking-wider text-sky-300 uppercase">
                                                        Optimized · 1600w
                                                    </span>
                                                    <Copy className="h-3 w-3 text-[#737373]" />
                                                </div>
                                                <div className="truncate text-[10px] text-[#a3a3a3]">
                                                    {
                                                        inspectorPhoto.variants
                                                            .large
                                                    }
                                                </div>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}

                        {/* Quick Embed Snippets */}
                        <div>
                            <div className="mb-2 text-[10px] tracking-wider text-[#737373] uppercase">
                                Embed & Copy Snippets
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                <button
                                    onClick={() =>
                                        copyToClipboard(
                                            inspectorPhoto.src,
                                            'url',
                                        )
                                    }
                                    className="flex items-center justify-between border border-[#242424] bg-[#141414] p-2.5 text-left transition-colors hover:bg-[#1a1a1a]"
                                >
                                    <div>
                                        <div className="text-[10px] text-[#737373]">
                                            Public Asset URL
                                        </div>
                                        <div className="max-w-45 truncate text-xs text-[#f3f4f6]">
                                            {inspectorPhoto.src}
                                        </div>
                                    </div>
                                    <Copy className="h-3.5 w-3.5 text-[#737373]" />
                                </button>

                                <button
                                    onClick={() =>
                                        copyToClipboard(
                                            `![${inspectorPhoto.title}](${inspectorPhoto.src})`,
                                            'md',
                                        )
                                    }
                                    className="flex items-center justify-between border border-[#242424] bg-[#141414] p-2.5 text-left transition-colors hover:bg-[#1a1a1a]"
                                >
                                    <div>
                                        <div className="text-[10px] text-[#737373]">
                                            Markdown Embed
                                        </div>
                                        <div className="max-w-45 truncate text-xs text-[#f3f4f6]">
                                            ![{inspectorPhoto.title}](
                                            {inspectorPhoto.src})
                                        </div>
                                    </div>
                                    <Copy className="h-3.5 w-3.5 text-[#737373]" />
                                </button>

                                <button
                                    onClick={() =>
                                        copyToClipboard(
                                            `<img src="${inspectorPhoto.src}" alt="${inspectorPhoto.title}" />`,
                                            'html',
                                        )
                                    }
                                    className="flex items-center justify-between border border-[#242424] bg-[#141414] p-2.5 text-left transition-colors hover:bg-[#1a1a1a]"
                                >
                                    <div>
                                        <div className="text-[10px] text-[#737373]">
                                            HTML Tag
                                        </div>
                                        <div className="max-w-45 truncate text-xs text-[#f3f4f6]">
                                            &lt;img src="..." /&gt;
                                        </div>
                                    </div>
                                    <Copy className="h-3.5 w-3.5 text-[#737373]" />
                                </button>
                            </div>
                            {copiedSnippet && (
                                <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-400">
                                    <Check className="h-3 w-3" />
                                    <span>
                                        Snippet copied to clipboard
                                        successfully.
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Active Usage References */}
                        <div>
                            <div className="mb-2 text-[10px] tracking-wider text-[#737373] uppercase">
                                Active Live Website Usage References
                            </div>
                            {inspectorPhoto.usage_references &&
                            inspectorPhoto.usage_references.length > 0 ? (
                                <div className="space-y-1.5">
                                    {inspectorPhoto.usage_references.map(
                                        (ref, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center justify-between border border-[#242424] bg-[#141414] p-2"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className="bg-[#202020] px-1.5 py-0.5 text-[9px] tracking-wider text-[#a3a3a3] uppercase">
                                                        {ref.type}
                                                    </span>
                                                    <span className="text-xs font-medium text-[#f3f4f6]">
                                                        {ref.name}
                                                    </span>
                                                </div>
                                                <a
                                                    href={ref.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-1 text-[10px] text-[#737373] hover:text-[#f3f4f6]"
                                                >
                                                    <span>View Live</span>
                                                    <ExternalLink className="h-2.5 w-2.5" />
                                                </a>
                                            </div>
                                        ),
                                    )}
                                </div>
                            ) : (
                                <div className="border border-[#1f1f1f] bg-[#111111] p-3 text-[10px] text-[#737373]">
                                    No public collections, project cases, or
                                    profiles are currently referencing this
                                    exact file path.
                                </div>
                            )}
                        </div>

                        {/* Actions Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1f1f1f] pt-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    variant="primary"
                                    onClick={() => {
                                        const p = inspectorPhoto;
                                        setInspectorPhoto(null);
                                        handleOpenEditModal(p);
                                    }}
                                >
                                    <Sliders className="mr-1 h-3.5 w-3.5" />
                                    <span>Edit Metadata</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => {
                                        const p = inspectorPhoto;
                                        setInspectorPhoto(null);
                                        handleOpenCoverModal(p);
                                    }}
                                >
                                    <Layers className="mr-1 h-3.5 w-3.5" />
                                    <span>Set as Cover</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() =>
                                        handleToggleFeatured(inspectorPhoto)
                                    }
                                >
                                    <Star
                                        className={`mr-1 h-3.5 w-3.5 ${inspectorPhoto.is_featured ? 'fill-amber-400 text-amber-400' : ''}`}
                                    />
                                    <span>
                                        {inspectorPhoto.is_featured
                                            ? 'Unfeature Hero'
                                            : 'Feature as Hero'}
                                    </span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() =>
                                        handleOpenReplaceModal(inspectorPhoto)
                                    }
                                >
                                    <ArrowLeftRight className="mr-1 h-3.5 w-3.5" />
                                    <span>Replace Asset</span>
                                </Button>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="danger"
                                    onClick={() =>
                                        setBulkDeleteTarget([inspectorPhoto.id])
                                    }
                                >
                                    Delete Asset
                                </Button>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setInspectorPhoto(null)}
                                >
                                    Close Inspector
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* MODAL 3: BULK TAG ASSIGNMENT */}
            <Modal
                isOpen={isBulkTagOpen}
                onClose={() => setIsBulkTagOpen(false)}
                title="Batch Tag Assignment"
                subtitle={`Append tags to ${selectedIds.length} selected photograph(s).`}
            >
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        bulkTagForm.post('/admin/media/bulk-update', {
                            onSuccess: () => {
                                setIsBulkTagOpen(false);
                                setSelectedIds([]);
                                bulkTagForm.reset();
                            },
                        });
                    }}
                    className="space-y-4 font-mono text-xs"
                >
                    <FormInput
                        label="Tags to Add (comma-separated)"
                        value={bulkTagForm.data.tags}
                        onChange={(e) =>
                            bulkTagForm.setData('tags', e.target.value)
                        }
                        placeholder="e.g. 35mm, monochrome, exhibition"
                        required
                    />

                    <div className="flex justify-end gap-3 border-t border-[#1f1f1f] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsBulkTagOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={bulkTagForm.processing}
                        >
                            Apply Tags
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* MODAL 4: BULK COLLECTION ASSIGNMENT */}
            <Modal
                isOpen={isBulkCollectionOpen}
                onClose={() => setIsBulkCollectionOpen(false)}
                title="Batch Collection Assignment"
                subtitle={`Move ${selectedIds.length} photograph(s) to a collection.`}
            >
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        bulkCollectionForm.post('/admin/media/bulk-update', {
                            onSuccess: () => {
                                setIsBulkCollectionOpen(false);
                                setSelectedIds([]);
                            },
                        });
                    }}
                    className="space-y-4 font-mono text-xs"
                >
                    <FormSelect
                        label="Target Collection"
                        value={bulkCollectionForm.data.collection_slug}
                        onChange={(e) =>
                            bulkCollectionForm.setData(
                                'collection_slug',
                                e.target.value,
                            )
                        }
                        options={[
                            ...collections.map((c) => ({
                                value: c.slug,
                                label: `${c.title} (${c.photographs_count ?? 0} photos)`,
                            })),
                            {
                                value: 'none',
                                label: '— Unassign from Collection (Loose Asset) —',
                            },
                        ]}
                        required
                    />

                    <div className="flex justify-end gap-3 border-t border-[#1f1f1f] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsBulkCollectionOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={bulkCollectionForm.processing}
                        >
                            Assign to Collection
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* MODAL 5: REPLACE IMAGE ASSET MODAL */}
            <Modal
                isOpen={!!replaceTargetPhoto}
                onClose={handleCloseReplaceModal}
                title={`Replace Asset — ${replaceTargetPhoto?.title || ''}`}
                subtitle={`Preserves Photograph ID #${replaceTargetPhoto?.id}, collection assignments, and live website links.`}
                maxWidth="max-w-3xl"
            >
                {replaceTargetPhoto && (
                    <form
                        onSubmit={handleSubmitReplacement}
                        className="space-y-5 font-mono text-xs"
                    >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* CURRENT ASSET CARD */}
                            <div className="flex flex-col justify-between border border-[#1f1f1f] bg-[#111111] p-3.5">
                                <div>
                                    <div className="mb-2 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                                        <span>Current Active File</span>
                                        <span className="bg-[#1f1f1f] px-1.5 py-0.5 text-[9px] text-[#a3a3a3]">
                                            ORIGINAL
                                        </span>
                                    </div>
                                    <div className="mb-3 flex aspect-4/3 items-center justify-center overflow-hidden border border-[#242424] bg-[#080808]">
                                        <img
                                            src={replaceTargetPhoto.src}
                                            alt={replaceTargetPhoto.title}
                                            className="max-h-full max-w-full object-contain"
                                        />
                                    </div>
                                    <div className="space-y-1.5 text-[11px]">
                                        <div
                                            className="truncate font-medium text-[#f3f4f6]"
                                            title={
                                                replaceTargetPhoto.original_filename ||
                                                replaceTargetPhoto.src
                                            }
                                        >
                                            {replaceTargetPhoto.original_filename ||
                                                replaceTargetPhoto.src
                                                    .split('/')
                                                    .pop()}
                                        </div>
                                        <div className="flex items-center justify-between text-[#737373]">
                                            <span>Resolution:</span>
                                            <span className="text-[#a3a3a3]">
                                                {
                                                    replaceTargetPhoto.dimensions_label
                                                }
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-[#737373]">
                                            <span>File Size:</span>
                                            <span className="text-[#a3a3a3]">
                                                {
                                                    replaceTargetPhoto.formatted_file_size
                                                }
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-[#737373]">
                                            <span>Format:</span>
                                            <span className="text-[#a3a3a3]">
                                                {replaceTargetPhoto.mime_type ||
                                                    'image/jpeg'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* REPLACEMENT ASSET DROPZONE / PREVIEW */}
                            <div className="flex flex-col justify-between border border-[#1f1f1f] bg-[#111111] p-3.5">
                                <div>
                                    <div className="mb-2 flex items-center justify-between text-[10px] tracking-wider text-[#737373] uppercase">
                                        <span>Replacement Binary File</span>
                                        <span className="border border-amber-900/40 bg-amber-950/60 px-1.5 py-0.5 text-[9px] text-amber-400">
                                            NEW
                                        </span>
                                    </div>

                                    {replacePreviewUrl &&
                                    replaceForm.data.file ? (
                                        <div>
                                            <div className="group relative mb-3 flex aspect-4/3 items-center justify-center overflow-hidden border border-amber-500/40 bg-[#080808]">
                                                <img
                                                    src={replacePreviewUrl}
                                                    alt="Replacement preview"
                                                    className="max-h-full max-w-full object-contain"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (replacePreviewUrl)
                                                            URL.revokeObjectURL(
                                                                replacePreviewUrl,
                                                            );
                                                        setReplacePreviewUrl(
                                                            null,
                                                        );
                                                        replaceForm.setData(
                                                            'file',
                                                            null,
                                                        );
                                                    }}
                                                    className="absolute top-2 right-2 border border-[#333333] bg-black/80 p-1.5 text-[#a3a3a3] transition-colors hover:bg-black hover:text-[#f3f4f6]"
                                                    title="Remove selected replacement file"
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                            <div className="space-y-1.5 text-[11px]">
                                                <div
                                                    className="truncate font-medium text-emerald-400"
                                                    title={
                                                        replaceForm.data.file
                                                            .name
                                                    }
                                                >
                                                    {replaceForm.data.file.name}
                                                </div>
                                                <div className="flex items-center justify-between text-[#737373]">
                                                    <span>New File Size:</span>
                                                    <span className="text-[#f3f4f6]">
                                                        {formatBytes(
                                                            replaceForm.data
                                                                .file.size,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between text-[#737373]">
                                                    <span>Status:</span>
                                                    <span className="text-emerald-400">
                                                        Ready for replacement
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() =>
                                                replaceInputRef.current?.click()
                                            }
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                            }}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                if (
                                                    e.dataTransfer.files &&
                                                    e.dataTransfer.files[0]
                                                ) {
                                                    handleSelectReplacementFile(
                                                        e.dataTransfer.files[0],
                                                    );
                                                }
                                            }}
                                            className="flex aspect-4/3 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[#2e2e2e] bg-[#0d0d0d] p-4 text-center transition-colors hover:border-[#525252]"
                                        >
                                            <Upload className="mb-2 h-6 w-6 text-[#737373]" />
                                            <span className="mb-1 text-xs font-medium text-[#f3f4f6]">
                                                Select or Drop New File
                                            </span>
                                            <span className="text-[10px] text-[#525252]">
                                                JPEG, PNG, WebP, AVIF up to 25MB
                                            </span>
                                            <input
                                                ref={replaceInputRef}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp,image/avif"
                                                className="hidden"
                                                onChange={(e) => {
                                                    if (
                                                        e.target.files &&
                                                        e.target.files[0]
                                                    ) {
                                                        handleSelectReplacementFile(
                                                            e.target.files[0],
                                                        );
                                                    }
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* NOTICE HUD */}
                        <div className="flex items-start gap-3 border border-[#242424] bg-[#141414] p-3">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                            <div className="text-[11px] leading-relaxed text-[#a3a3a3]">
                                <span className="font-medium text-[#f3f4f6]">
                                    Automatic EXIF & Reference Integrity:{' '}
                                </span>
                                Replacing this asset will re-index technical
                                EXIF metadata (shutter, aperture, ISO, focal
                                length), compute new dimensions, regenerate the
                                dominant architectural 5-color palette, and
                                cascade file path updates across any referencing
                                collection covers or project showcases without
                                breaking live links.
                            </div>
                        </div>

                        {/* UPLOAD PROGRESS HUD */}
                        {replaceForm.processing && (
                            <div className="space-y-2 border border-[#2e2e2e] bg-[#171717] p-3">
                                <div className="flex items-center justify-between text-xs text-[#f3f4f6]">
                                    <span className="flex items-center gap-1.5">
                                        <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-400" />
                                        <span>
                                            Uploading asset and re-indexing
                                            EXIF...
                                        </span>
                                    </span>
                                    <span>
                                        {replaceForm.progress?.percentage ||
                                            100}
                                        %
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden bg-[#0d0d0d]">
                                    <div
                                        className="h-full bg-[#f3f4f6] transition-all duration-300"
                                        style={{
                                            width: `${replaceForm.progress?.percentage || 100}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 border-t border-[#1f1f1f] pt-4">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleCloseReplaceModal}
                                disabled={replaceForm.processing}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={replaceForm.processing}
                                disabled={
                                    !replaceForm.data.file ||
                                    replaceForm.processing
                                }
                            >
                                {replaceForm.processing
                                    ? 'Replacing File...'
                                    : 'Confirm & Replace File'}
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* MODAL 6: IMAGE METADATA & EXIF EDITOR */}
            <Modal
                isOpen={!!editingPhoto}
                onClose={() => setEditingPhoto(null)}
                title="Image Metadata & Optical Parameters Editor"
                subtitle={
                    editingPhoto
                        ? `Editing: ${editingPhoto.title} · ${editingPhoto.dimensions_label} · ${editingPhoto.formatted_file_size}`
                        : ''
                }
                maxWidth="max-w-4xl"
            >
                {editingPhoto && (
                    <form
                        onSubmit={handleEditSubmit}
                        className="space-y-5 font-mono text-xs"
                    >
                        {/* HEADER BANNER WITH ASSET THUMBNAIL */}
                        <div className="flex flex-wrap items-center gap-4 border border-[#1f1f1f] bg-[#111111] p-3 sm:flex-nowrap">
                            <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden border border-[#242424] bg-[#080808]">
                                <img
                                    src={editingPhoto.src}
                                    alt={editingPhoto.title}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                                <div
                                    className="truncate font-sans text-sm font-medium text-[#f3f4f6]"
                                    title={editingPhoto.title}
                                >
                                    {editingPhoto.title}
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#737373]">
                                    <span>
                                        Resolution:{' '}
                                        <span className="text-[#a3a3a3]">
                                            {editingPhoto.dimensions_label}
                                        </span>
                                    </span>
                                    <span>
                                        File:{' '}
                                        <span className="text-[#a3a3a3]">
                                            {editingPhoto.formatted_file_size}
                                        </span>
                                    </span>
                                    <span>
                                        Ratio:{' '}
                                        <span className="text-[#a3a3a3]">
                                            {editingPhoto.aspect_ratio ||
                                                editingPhoto.orientation}
                                        </span>
                                    </span>
                                    <span>
                                        Format:{' '}
                                        <span className="text-[#a3a3a3]">
                                            {editingPhoto.mime_type ||
                                                'image/jpeg'}
                                        </span>
                                    </span>
                                </div>
                                <div
                                    className="truncate text-[10px] text-[#525252]"
                                    title={
                                        editingPhoto.original_filename ||
                                        editingPhoto.src
                                    }
                                >
                                    Path: {editingPhoto.src}
                                </div>
                            </div>
                        </div>

                        {/* TAB NAVIGATION */}
                        <div className="flex items-center gap-1 border-b border-[#242424] text-xs">
                            <button
                                type="button"
                                onClick={() => setEditActiveTab('editorial')}
                                className={`border-b-2 px-4 py-2 font-medium transition-colors ${
                                    editActiveTab === 'editorial'
                                        ? 'border-[#f3f4f6] text-[#f3f4f6]'
                                        : 'border-transparent text-[#737373] hover:text-[#a3a3a3]'
                                }`}
                            >
                                Editorial & Story
                            </button>
                            <button
                                type="button"
                                onClick={() => setEditActiveTab('optics')}
                                className={`border-b-2 px-4 py-2 font-medium transition-colors ${
                                    editActiveTab === 'optics'
                                        ? 'border-[#f3f4f6] text-[#f3f4f6]'
                                        : 'border-transparent text-[#737373] hover:text-[#a3a3a3]'
                                }`}
                            >
                                Technical & Optical EXIF
                            </button>
                            <button
                                type="button"
                                onClick={() => setEditActiveTab('curation')}
                                className={`border-b-2 px-4 py-2 font-medium transition-colors ${
                                    editActiveTab === 'curation'
                                        ? 'border-[#f3f4f6] text-[#f3f4f6]'
                                        : 'border-transparent text-[#737373] hover:text-[#a3a3a3]'
                                }`}
                            >
                                Curation & Taxonomy
                            </button>
                        </div>

                        {/* TAB 1: EDITORIAL & STORY */}
                        {editActiveTab === 'editorial' && (
                            <div className="animate-in space-y-4 duration-150 fade-in">
                                <FormInput
                                    label="Photograph Title *"
                                    value={editForm.data.title}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    error={editForm.errors.title}
                                    placeholder="e.g. Songhua River Bridge"
                                    required
                                />

                                <FormInput
                                    label="Alt Text (Accessibility & SEO Description)"
                                    value={editForm.data.alt_text}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'alt_text',
                                            e.target.value,
                                        )
                                    }
                                    error={editForm.errors.alt_text}
                                    placeholder="Descriptive text for screen readers (e.g. Silhouette of iron cantilever bridge against winter fog)"
                                />

                                <FormTextarea
                                    label="Curatorial Caption / Story Notes"
                                    value={editForm.data.caption}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'caption',
                                            e.target.value,
                                        )
                                    }
                                    error={editForm.errors.caption}
                                    placeholder="Monograph context, poetic notes, exhibition commentary..."
                                    rows={3}
                                />

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormSelect
                                        label="Collection Assignment"
                                        value={editForm.data.collection_slug}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'collection_slug',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.collection_slug}
                                    >
                                        <option value="none">
                                            Unassigned / Loose Asset
                                        </option>
                                        {collections.map((c) => (
                                            <option key={c.id} value={c.slug}>
                                                {c.title}
                                            </option>
                                        ))}
                                    </FormSelect>

                                    <FormInput
                                        label="Artistic Category"
                                        value={editForm.data.category}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'category',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.category}
                                        placeholder="e.g. Monochrome, Documentary, Urban"
                                    />
                                </div>
                            </div>
                        )}

                        {/* TAB 2: TECHNICAL & OPTICAL EXIF */}
                        {editActiveTab === 'optics' && (
                            <div className="animate-in space-y-4 duration-150 fade-in">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormInput
                                        label="Camera Body"
                                        value={editForm.data.camera}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'camera',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.camera}
                                        placeholder="e.g. Fujifilm X-T5"
                                    />
                                    <FormInput
                                        label="Lens Model"
                                        value={editForm.data.lens}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'lens',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.lens}
                                        placeholder="e.g. XF 35mm f/1.4 R"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <FormInput
                                        label="Focal Length"
                                        value={editForm.data.focal_length}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'focal_length',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.focal_length}
                                        placeholder="35mm"
                                    />
                                    <FormInput
                                        label="Aperture"
                                        value={editForm.data.aperture}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'aperture',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.aperture}
                                        placeholder="f/2.8"
                                    />
                                    <FormInput
                                        label="Shutter Speed"
                                        value={editForm.data.shutter_speed}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'shutter_speed',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.shutter_speed}
                                        placeholder="1/250s"
                                    />
                                    <FormInput
                                        label="ISO"
                                        value={editForm.data.iso}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'iso',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.iso}
                                        placeholder="160"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormInput
                                        label="Field Location"
                                        value={editForm.data.location}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'location',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.location}
                                        placeholder="e.g. Harbin, China"
                                    />
                                    <FormInput
                                        label="Capture Date / Period"
                                        value={editForm.data.date}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'date',
                                                e.target.value,
                                            )
                                        }
                                        error={editForm.errors.date}
                                        placeholder="e.g. 2024-11 or November 2024"
                                    />
                                </div>
                            </div>
                        )}

                        {/* TAB 3: CURATION & TAXONOMY */}
                        {editActiveTab === 'curation' && (
                            <div className="animate-in space-y-4 duration-150 fade-in">
                                <FormInput
                                    label="Descriptive Tags (Comma-separated)"
                                    value={editForm.data.tags}
                                    onChange={(e) =>
                                        editForm.setData('tags', e.target.value)
                                    }
                                    error={editForm.errors.tags}
                                    placeholder="35mm, winter, architecture, monochrome, documentary"
                                />

                                <FormInput
                                    label="Sort Order Index"
                                    type="number"
                                    value={editForm.data.sort_order}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'sort_order',
                                            parseInt(e.target.value) || 0,
                                        )
                                    }
                                    error={editForm.errors.sort_order}
                                />

                                <div className="space-y-3 border border-[#242424] bg-[#141414] p-4">
                                    <div className="mb-1 text-[10px] font-medium tracking-wider text-[#737373] uppercase">
                                        Visibility & Curation Flags
                                    </div>
                                    <label className="flex cursor-pointer items-center gap-3">
                                        <input
                                            type="checkbox"
                                            checked={editForm.data.is_published}
                                            onChange={(e) =>
                                                editForm.setData(
                                                    'is_published',
                                                    e.target.checked,
                                                )
                                            }
                                            className="h-4 w-4 rounded border-[#333333] bg-[#1f1f1f] text-[#f3f4f6] focus:ring-0 focus:ring-offset-0"
                                        />
                                        <div>
                                            <div className="text-xs font-medium text-[#f3f4f6]">
                                                Published in Public Portfolio
                                            </div>
                                            <div className="text-[10px] text-[#737373]">
                                                Asset will be rendered across
                                                public photography collection
                                                galleries.
                                            </div>
                                        </div>
                                    </label>
                                    <label className="flex cursor-pointer items-center gap-3">
                                        <input
                                            type="checkbox"
                                            checked={editForm.data.is_featured}
                                            onChange={(e) =>
                                                editForm.setData(
                                                    'is_featured',
                                                    e.target.checked,
                                                )
                                            }
                                            className="h-4 w-4 rounded border-[#333333] bg-[#1f1f1f] text-[#f3f4f6] focus:ring-0 focus:ring-offset-0"
                                        />
                                        <div>
                                            <div className="text-xs font-medium text-[#f3f4f6]">
                                                Featured Hero Monograph
                                            </div>
                                            <div className="text-[10px] text-[#737373]">
                                                Prioritized in top-level hero
                                                showcases and featured
                                                monographs.
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 border-t border-[#1f1f1f] pt-4">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setEditingPhoto(null)}
                                disabled={editForm.processing}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={editForm.processing}
                            >
                                {editForm.processing
                                    ? 'Saving Metadata...'
                                    : 'Save Metadata Changes'}
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* MODAL 7: COVER IMAGE SELECTION MODAL */}
            <Modal
                isOpen={!!coverTargetPhoto}
                onClose={() => setCoverTargetPhoto(null)}
                title="Designate Cover Asset"
                subtitle="Designate this photograph as the primary cover for a collection, project showcase, or public profile portrait."
                maxWidth="max-w-xl"
            >
                {coverTargetPhoto && (
                    <form
                        onSubmit={handleCoverSubmit}
                        className="space-y-4 font-mono text-xs"
                    >
                        {/* SELECTED ASSET HUD */}
                        <div className="flex items-center gap-3.5 border border-[#1f1f1f] bg-[#111111] p-3">
                            <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden border border-[#242424] bg-[#080808]">
                                <img
                                    src={coverTargetPhoto.src}
                                    alt={coverTargetPhoto.title}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div
                                    className="truncate font-sans text-xs font-medium text-[#f3f4f6]"
                                    title={coverTargetPhoto.title}
                                >
                                    {coverTargetPhoto.title}
                                </div>
                                <div className="mt-0.5 text-[10px] text-[#737373]">
                                    {coverTargetPhoto.dimensions_label} ·{' '}
                                    {coverTargetPhoto.formatted_file_size}
                                </div>
                                <div className="mt-0.5 font-mono text-[10px] text-amber-400">
                                    Ready to designate as system cover
                                </div>
                            </div>
                        </div>

                        {/* TARGET SELECTION TILES */}
                        <div>
                            <div className="mb-2 text-[10px] font-medium tracking-wider text-[#737373] uppercase">
                                Target Destination
                            </div>
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        coverForm.setData({
                                            target_type: 'collection',
                                            target_id:
                                                coverTargetPhoto.collection_id ||
                                                (collections[0]?.id ?? ''),
                                        });
                                    }}
                                    className={`flex flex-col justify-between border p-3 text-left transition-all ${
                                        coverForm.data.target_type ===
                                        'collection'
                                            ? 'border-[#f3f4f6] bg-[#1c1c1c] text-[#f3f4f6]'
                                            : 'border-[#242424] bg-[#111111] text-[#737373] hover:border-[#333333] hover:text-[#a3a3a3]'
                                    }`}
                                >
                                    <Folder
                                        className={`mb-2 h-4 w-4 ${coverForm.data.target_type === 'collection' ? 'text-amber-400' : 'text-[#737373]'}`}
                                    />
                                    <div>
                                        <div className="text-xs font-medium text-[#f3f4f6]">
                                            Collection
                                        </div>
                                        <div className="mt-0.5 text-[10px] text-[#737373]">
                                            Series Monograph
                                        </div>
                                    </div>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        coverForm.setData({
                                            target_type: 'project',
                                            target_id: projects[0]?.id ?? '',
                                        });
                                    }}
                                    className={`flex flex-col justify-between border p-3 text-left transition-all ${
                                        coverForm.data.target_type === 'project'
                                            ? 'border-[#f3f4f6] bg-[#1c1c1c] text-[#f3f4f6]'
                                            : 'border-[#242424] bg-[#111111] text-[#737373] hover:border-[#333333] hover:text-[#a3a3a3]'
                                    }`}
                                >
                                    <Layers
                                        className={`mb-2 h-4 w-4 ${coverForm.data.target_type === 'project' ? 'text-amber-400' : 'text-[#737373]'}`}
                                    />
                                    <div>
                                        <div className="text-xs font-medium text-[#f3f4f6]">
                                            Project
                                        </div>
                                        <div className="mt-0.5 text-[10px] text-[#737373]">
                                            Showcase Banner
                                        </div>
                                    </div>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        coverForm.setData({
                                            target_type: 'profile',
                                            target_id: '',
                                        });
                                    }}
                                    className={`flex flex-col justify-between border p-3 text-left transition-all ${
                                        coverForm.data.target_type === 'profile'
                                            ? 'border-[#f3f4f6] bg-[#1c1c1c] text-[#f3f4f6]'
                                            : 'border-[#242424] bg-[#111111] text-[#737373] hover:border-[#333333] hover:text-[#a3a3a3]'
                                    }`}
                                >
                                    <User
                                        className={`mb-2 h-4 w-4 ${coverForm.data.target_type === 'profile' ? 'text-amber-400' : 'text-[#737373]'}`}
                                    />
                                    <div>
                                        <div className="text-xs font-medium text-[#f3f4f6]">
                                            Profile
                                        </div>
                                        <div className="mt-0.5 text-[10px] text-[#737373]">
                                            Author Portrait
                                        </div>
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* DYNAMIC TARGET FORM CONTROL */}
                        {coverForm.data.target_type === 'collection' && (
                            <div className="space-y-3 border border-[#242424] bg-[#111111] p-3.5">
                                <FormSelect
                                    label="Select Target Photography Collection"
                                    value={coverForm.data.target_id}
                                    onChange={(e) =>
                                        coverForm.setData(
                                            'target_id',
                                            Number(e.target.value),
                                        )
                                    }
                                >
                                    {collections.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.title} (
                                            {c.photographs_count ?? 0} photos)
                                        </option>
                                    ))}
                                </FormSelect>
                                {(() => {
                                    const selectedColl = collections.find(
                                        (c) =>
                                            c.id ===
                                            Number(coverForm.data.target_id),
                                    );
                                    if (
                                        selectedColl &&
                                        selectedColl.cover_image
                                    ) {
                                        return (
                                            <div className="flex items-center gap-2 border-t border-[#1f1f1f] pt-2 text-[11px] text-[#737373]">
                                                <span>Current Cover:</span>
                                                <img
                                                    src={
                                                        selectedColl.cover_image
                                                    }
                                                    alt="Current cover"
                                                    className="h-7 w-10 border border-[#333333] bg-black object-cover"
                                                />
                                                <span className="truncate font-mono text-[#a3a3a3]">
                                                    {selectedColl.cover_image}
                                                </span>
                                            </div>
                                        );
                                    }
                                    return (
                                        <div className="text-[10px] text-amber-400">
                                            No cover currently set for this
                                            collection.
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {coverForm.data.target_type === 'project' && (
                            <div className="space-y-3 border border-[#242424] bg-[#111111] p-3.5">
                                {projects.length > 0 ? (
                                    <>
                                        <FormSelect
                                            label="Select Target Development Project"
                                            value={coverForm.data.target_id}
                                            onChange={(e) =>
                                                coverForm.setData(
                                                    'target_id',
                                                    Number(e.target.value),
                                                )
                                            }
                                        >
                                            {projects.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.title}
                                                </option>
                                            ))}
                                        </FormSelect>
                                        {(() => {
                                            const selectedProj = projects.find(
                                                (p) =>
                                                    p.id ===
                                                    Number(
                                                        coverForm.data
                                                            .target_id,
                                                    ),
                                            );
                                            if (
                                                selectedProj &&
                                                selectedProj.image
                                            ) {
                                                return (
                                                    <div className="flex items-center gap-2 border-t border-[#1f1f1f] pt-2 text-[11px] text-[#737373]">
                                                        <span>
                                                            Current Showcase:
                                                        </span>
                                                        <img
                                                            src={
                                                                selectedProj.image
                                                            }
                                                            alt="Current showcase"
                                                            className="h-7 w-10 border border-[#333333] bg-black object-cover"
                                                        />
                                                        <span className="truncate font-mono text-[#a3a3a3]">
                                                            {selectedProj.image}
                                                        </span>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        })()}
                                    </>
                                ) : (
                                    <div className="text-[11px] text-[#737373]">
                                        No projects available to assign cover.
                                    </div>
                                )}
                            </div>
                        )}

                        {coverForm.data.target_type === 'profile' && (
                            <div className="flex items-start gap-3 border border-[#242424] bg-[#141414] p-3.5">
                                <User className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                <div className="text-[11px] leading-relaxed text-[#a3a3a3]">
                                    <span className="font-medium text-[#f3f4f6]">
                                        Public Author Portrait:{' '}
                                    </span>
                                    This asset will immediately become your
                                    official public portrait across the
                                    portfolio (About Me page, hero introduction,
                                    and author bio).
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-3 border-t border-[#1f1f1f] pt-4">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setCoverTargetPhoto(null)}
                                disabled={coverForm.processing}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={coverForm.processing}
                            >
                                {coverForm.processing
                                    ? 'Updating Cover...'
                                    : 'Confirm Cover Designation'}
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* CONFIRMATION DIALOG: SAFE DELETE */}
            <ConfirmDialog
                isOpen={!!bulkDeleteTarget}
                onClose={() => setBulkDeleteTarget(null)}
                onConfirm={confirmBulkDelete}
                title={
                    bulkDeleteTarget && bulkDeleteTarget.length === 1
                        ? `Permanently Remove "${photoList.find((p) => p.id === bulkDeleteTarget[0])?.title || 'Photograph'}"?`
                        : `Permanently Remove ${bulkDeleteTarget?.length || 1} Media Assets?`
                }
                message={
                    bulkDeleteTarget && bulkDeleteTarget.length === 1
                        ? `Are you sure you want to delete this photograph? If it is actively designated as a collection cover, project showcase, or profile portrait, deletion will be blocked by system safety guards.`
                        : `Are you sure you want to delete ${bulkDeleteTarget?.length || 1} asset(s)? If any asset is actively used as a collection cover, project showcase, or profile portrait, deletion will be blocked by system safety guards.`
                }
                confirmText={
                    bulkDeleteTarget && bulkDeleteTarget.length === 1
                        ? 'Delete Photograph'
                        : `Delete ${bulkDeleteTarget?.length || 1} Photographs`
                }
                isDestructive={true}
            />
        </ControlRoomLayout>
    );
}
