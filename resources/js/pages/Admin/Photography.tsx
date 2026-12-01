import React, { useState, useMemo } from 'react';
import { Head, useForm, Link, router } from '@inertiajs/react';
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
import { PublishStatusControl } from '../../components/admin/PublishStatusControl';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Star,
    ArrowUp,
    ArrowDown,
    Eye,
} from 'lucide-react';

interface Photo {
    id: number;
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
    caption: string | null;
    tags?: string[] | null;
    is_featured: boolean;
    is_published: boolean;
    publish_status?: string;
    sort_order?: number;
    collection?: { id: number; title: string; slug: string };
}

interface PhotographyProps {
    photographs:
        | Photo[]
        | {
              data: Photo[];
              current_page?: number;
              last_page?: number;
              total?: number;
              links?: Array<{
                  url: string | null;
                  label: string;
                  active: boolean;
              }>;
          };
    collections: Array<{ id: number; title: string; slug: string }>;
    categories?: string[];
    filters?: { search?: string; collection?: string; status?: string };
}

export default function Photography({
    photographs,
    collections,
    filters,
}: PhotographyProps) {
    const photoList = Array.isArray(photographs)
        ? photographs
        : photographs?.data || [];
    const totalCount = Array.isArray(photographs)
        ? photographs.length
        : photographs?.total || photoList.length;
    const paginationLinks = !Array.isArray(photographs)
        ? photographs?.links || []
        : [];

    const [search, setSearch] = useState(filters?.search || '');
    const [selectedCollection, setSelectedCollection] = useState(
        filters?.collection || 'all',
    );
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editPhoto, setEditPhoto] = useState<Photo | null>(null);
    const [deletePhoto, setDeletePhoto] = useState<Photo | null>(null);
    const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);

    const handleMoveOrder = (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= filteredPhotos.length) return;
        const orderedIds = filteredPhotos.map((p) => p.id);
        const [moved] = orderedIds.splice(index, 1);
        orderedIds.splice(targetIndex, 0, moved);
        router.post(
            '/admin/media/reorder',
            { ids: orderedIds },
            { preserveScroll: true },
        );
    };

    // Add Form
    const addForm = useForm({
        title: '',
        collection_slug: collections[0]?.slug || 'harbin',
        location: 'Jashore, Bangladesh',
        category: 'Documentary',
        date: '2026',
        camera: 'Fujifilm X-T5',
        lens: 'XF 35mm f/1.4 R',
        focal_length: '35mm',
        aperture: 'f/2.8',
        shutter_speed: '1/250s',
        iso: '160',
        src: '',
        tags: '',
        caption: '',
        image_files: [] as File[],
        is_featured: false,
        is_published: true,
    });

    // Edit Form
    const editForm = useForm({
        title: '',
        collection_slug: '',
        location: '',
        category: '',
        date: '',
        camera: '',
        lens: '',
        focal_length: '',
        aperture: '',
        shutter_speed: '',
        iso: '',
        src: '',
        tags: '',
        caption: '',
        is_featured: false,
        is_published: true,
        sort_order: 0,
    });

    const deleteForm = useForm();

    const openEdit = (photo: Photo) => {
        setEditPhoto(photo);
        editForm.setData({
            title: photo.title,
            collection_slug: photo.collection_slug || '',
            location: photo.location || '',
            category: photo.category || '',
            date: photo.date || '',
            camera: photo.camera || '',
            lens: photo.lens || '',
            focal_length: photo.focal_length || '',
            aperture: photo.aperture || '',
            shutter_speed: photo.shutter_speed || '',
            iso: photo.iso || '',
            src: photo.src || '',
            tags: Array.isArray(photo.tags) ? photo.tags.join(', ') : '',
            caption: photo.caption || '',
            is_featured: photo.is_featured,
            is_published: photo.is_published,
            sort_order: photo.sort_order || 0,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/photography', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editPhoto) return;
        editForm.put(`/admin/photography/${editPhoto.id}`, {
            onSuccess: () => setEditPhoto(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deletePhoto) return;
        deleteForm.delete(`/admin/photography/${deletePhoto.id}`, {
            onSuccess: () => setDeletePhoto(null),
        });
    };

    const filteredPhotos = useMemo(() => {
        return photoList.filter((p) => {
            const matchesSearch =
                p.title.toLowerCase().includes(search.toLowerCase()) ||
                (p.camera &&
                    p.camera.toLowerCase().includes(search.toLowerCase())) ||
                (p.location &&
                    p.location.toLowerCase().includes(search.toLowerCase()));
            const matchesCollection =
                selectedCollection === 'all' ||
                p.collection_slug === selectedCollection;
            return matchesSearch && matchesCollection;
        });
    }, [photoList, search, selectedCollection]);

    return (
        <ControlRoomLayout
            title="Photographic Archives"
            subtitle={`Curating ${totalCount} authentic plates across active database collections.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Register Photograph
                </Button>
            }
        >
            <Head title="Photography — Sajnush Control Room" />

            {/* Controls Bar */}
            <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-[#242424] bg-[#111111] p-4 sm:flex-row">
                <div className="relative w-full sm:w-80">
                    <Search
                        size={14}
                        className="absolute top-1/2 left-3 -translate-y-1/2 text-[#666666]"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by title, camera, location..."
                        className="w-full rounded border border-[#262626] bg-[#171717] py-2 pr-3 pl-9 font-mono text-xs text-[#f4f4f5] placeholder-[#555555] focus:border-[#444444] focus:outline-none"
                    />
                </div>

                <div className="flex w-full items-center gap-3 sm:w-auto">
                    <select
                        value={selectedCollection}
                        onChange={(e) => setSelectedCollection(e.target.value)}
                        className="w-full rounded border border-[#262626] bg-[#171717] px-3 py-2 font-mono text-xs text-[#f4f4f5] focus:outline-none sm:w-48"
                    >
                        <option value="all">
                            All Collections ({totalCount})
                        </option>
                        {collections.map((col) => (
                            <option key={col.slug} value={col.slug}>
                                {col.title}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Photographs Table */}
            <div className="overflow-hidden rounded-lg border border-[#242424] bg-[#111111]">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-160 text-left font-mono text-xs">
                        <thead className="border-b border-[#242424] bg-[#141414] text-[10px] tracking-wider text-[#8e8e93] uppercase">
                            <tr>
                                <th className="px-4 py-3">Plate</th>
                                <th className="px-4 py-3">
                                    Title & Collection
                                </th>
                                <th className="hidden px-4 py-3 md:table-cell">
                                    Optics & Body
                                </th>
                                <th className="hidden px-4 py-3 lg:table-cell">
                                    Exposure
                                </th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1e1e1e]">
                            {filteredPhotos.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="py-8 text-center text-[#666666]"
                                    >
                                        No photographs match the active filter
                                        criteria.
                                    </td>
                                </tr>
                            ) : (
                                filteredPhotos.map((photo, index) => (
                                    <tr
                                        key={photo.id}
                                        className="transition-colors hover:bg-[#161616]"
                                    >
                                        <td className="px-4 py-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPreviewPhoto(photo)
                                                }
                                                className="group relative block h-9 w-12 overflow-hidden rounded border border-[#282828] bg-[#1a1a1a]"
                                                title="Preview Photograph"
                                            >
                                                <img
                                                    src={photo.src}
                                                    alt={photo.title}
                                                    className="h-full w-full object-cover"
                                                    onError={(e) => {
                                                        (
                                                            e.target as HTMLElement
                                                        ).style.display =
                                                            'none';
                                                    }}
                                                />
                                            </button>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1.5 font-medium text-[#f4f4f5]">
                                                {photo.title}
                                                {photo.is_featured && (
                                                    <Star
                                                        size={11}
                                                        className="fill-amber-400 text-amber-400"
                                                    />
                                                )}
                                            </div>
                                            <div className="mt-0.5 text-[10px] text-[#777777]">
                                                {photo.collection_slug?.toUpperCase() ||
                                                    'STANDALONE'}{' '}
                                                &middot; {photo.location}
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 text-[#8e8e93] md:table-cell">
                                            <div>{photo.camera}</div>
                                            <div className="text-[10px] text-[#666666]">
                                                {photo.lens}
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 text-[#8e8e93] lg:table-cell">
                                            <div>
                                                {photo.aperture} &middot;{' '}
                                                {photo.shutter_speed}
                                            </div>
                                            <div className="text-[10px] text-[#666666]">
                                                ISO {photo.iso} &middot;{' '}
                                                {photo.focal_length}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <PublishStatusControl
                                                type="photograph"
                                                id={photo.id}
                                                status={photo.publish_status}
                                                isPublishedFallback={
                                                    photo.is_published
                                                }
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleMoveOrder(
                                                            index,
                                                            -1,
                                                        )
                                                    }
                                                    disabled={index === 0}
                                                    className="rounded border border-[#262626] bg-[#1c1c1c] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#252525] hover:text-[#f4f4f5] disabled:opacity-30"
                                                    title="Move Up"
                                                >
                                                    <ArrowUp size={12} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleMoveOrder(
                                                            index,
                                                            1,
                                                        )
                                                    }
                                                    disabled={
                                                        index ===
                                                        filteredPhotos.length -
                                                            1
                                                    }
                                                    className="rounded border border-[#262626] bg-[#1c1c1c] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#252525] hover:text-[#f4f4f5] disabled:opacity-30"
                                                    title="Move Down"
                                                >
                                                    <ArrowDown size={12} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setPreviewPhoto(photo)
                                                    }
                                                    className="rounded border border-[#262626] bg-[#1c1c1c] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#252525] hover:text-[#f4f4f5]"
                                                    title="Preview Plate"
                                                >
                                                    <Eye size={12} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        openEdit(photo)
                                                    }
                                                    className="rounded border border-[#262626] bg-[#1c1c1c] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#252525] hover:text-[#f4f4f5]"
                                                    title="Edit Plate"
                                                >
                                                    <Edit2 size={12} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setDeletePhoto(photo)
                                                    }
                                                    className="rounded border border-[#262626] bg-[#1c1c1c] p-1.5 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                                    title="Delete Plate"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {paginationLinks.length > 3 && (
                    <div className="flex items-center justify-center gap-1 border-t border-[#242424] p-4">
                        {paginationLinks.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    preserveScroll
                                    className={`rounded px-3 py-1 font-mono text-xs ${
                                        link.active
                                            ? 'border border-[#444444] bg-[#2b2b2b] text-white'
                                            : 'text-[#8e8e93] hover:bg-[#1c1c1c] hover:text-white'
                                    }`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ) : (
                                <span
                                    key={idx}
                                    className="px-3 py-1 font-mono text-xs text-[#555555]"
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ),
                        )}
                    </div>
                )}
            </div>

            {/* Add Photograph Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Register New Photograph(s)"
                subtitle="Upload multiple image files or specify camera optics, exposure, and metadata."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Photograph Title (or Base Title for Batch)"
                        value={addForm.data.title}
                        onChange={(e) =>
                            addForm.setData('title', e.target.value)
                        }
                        placeholder="e.g. Frozen Negative Space & Frost"
                        required
                    />

                    {/* Batch Multiple Image Upload */}
                    <div className="space-y-1 rounded border border-[#262626] bg-[#171717] p-3">
                        <label className="block font-mono text-[11px] tracking-wider text-[#a1a1aa] uppercase">
                            Direct Image Upload (Single or Multiple)
                        </label>
                        <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) => {
                                const files = Array.from(e.target.files || []);
                                addForm.setData('image_files', files);
                            }}
                            className="w-full cursor-pointer text-xs text-[#8e8e93] file:mr-3 file:rounded file:border-0 file:bg-[#222222] file:px-3 file:py-1 file:font-mono file:text-xs file:text-[#f4f4f5] hover:file:bg-[#2c2c2c]"
                        />
                        <p className="font-mono text-[10px] text-[#666666]">
                            Select one or more JPG, PNG, or WebP files up to
                            20MB each.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormSelect
                            label="Collection Series"
                            value={addForm.data.collection_slug}
                            onChange={(e) =>
                                addForm.setData(
                                    'collection_slug',
                                    e.target.value,
                                )
                            }
                            options={collections.map((c) => ({
                                value: c.slug,
                                label: c.title,
                            }))}
                        />
                        <FormInput
                            label="Location"
                            value={addForm.data.location}
                            onChange={(e) =>
                                addForm.setData('location', e.target.value)
                            }
                            placeholder="e.g. Songhua River Basin, China"
                        />
                    </div>

                    <FormInput
                        label="Manual Asset Path (if not uploading directly)"
                        value={addForm.data.src}
                        onChange={(e) => addForm.setData('src', e.target.value)}
                        placeholder="/images/photography/..."
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Camera Body"
                            value={addForm.data.camera}
                            onChange={(e) =>
                                addForm.setData('camera', e.target.value)
                            }
                        />
                        <FormInput
                            label="Lens"
                            value={addForm.data.lens}
                            onChange={(e) =>
                                addForm.setData('lens', e.target.value)
                            }
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <FormInput
                            label="Aperture"
                            value={addForm.data.aperture}
                            onChange={(e) =>
                                addForm.setData('aperture', e.target.value)
                            }
                            placeholder="f/2.8"
                        />
                        <FormInput
                            label="Shutter"
                            value={addForm.data.shutter_speed}
                            onChange={(e) =>
                                addForm.setData('shutter_speed', e.target.value)
                            }
                            placeholder="1/250s"
                        />
                        <FormInput
                            label="ISO"
                            value={addForm.data.iso}
                            onChange={(e) =>
                                addForm.setData('iso', e.target.value)
                            }
                            placeholder="160"
                        />
                        <FormInput
                            label="Focal Len"
                            value={addForm.data.focal_length}
                            onChange={(e) =>
                                addForm.setData('focal_length', e.target.value)
                            }
                            placeholder="35mm"
                        />
                    </div>

                    <FormInput
                        label="Tags (Comma separated)"
                        value={addForm.data.tags}
                        onChange={(e) =>
                            addForm.setData('tags', e.target.value)
                        }
                        placeholder="documentary, 35mm, subzero, monochrome"
                    />

                    <FormTextarea
                        label="Caption & Curator Observations"
                        value={addForm.data.caption}
                        onChange={(e) =>
                            addForm.setData('caption', e.target.value)
                        }
                        placeholder="Atmospheric conditions, lighting angle, human element notes..."
                    />

                    <div className="flex items-center gap-6 pt-1">
                        <FormCheckbox
                            label="Featured Exhibition Plate"
                            checked={addForm.data.is_featured}
                            onChange={(e) =>
                                addForm.setData('is_featured', e.target.checked)
                            }
                        />
                        <FormCheckbox
                            label="Published (Live on Public Portfolio)"
                            checked={addForm.data.is_published}
                            onChange={(e) =>
                                addForm.setData(
                                    'is_published',
                                    e.target.checked,
                                )
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsAddOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={addForm.processing}
                        >
                            Save Photograph
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Photograph Modal */}
            <Modal
                isOpen={!!editPhoto}
                onClose={() => setEditPhoto(null)}
                title="Edit Photographic Plate"
                subtitle="Modify optics, exposure values, tags, or publication status."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Photograph Title"
                        value={editForm.data.title}
                        onChange={(e) =>
                            editForm.setData('title', e.target.value)
                        }
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormSelect
                            label="Collection Series"
                            value={editForm.data.collection_slug}
                            onChange={(e) =>
                                editForm.setData(
                                    'collection_slug',
                                    e.target.value,
                                )
                            }
                            options={collections.map((c) => ({
                                value: c.slug,
                                label: c.title,
                            }))}
                        />
                        <FormInput
                            label="Location"
                            value={editForm.data.location}
                            onChange={(e) =>
                                editForm.setData('location', e.target.value)
                            }
                        />
                    </div>

                    <FormInput
                        label="Image Relative Path or URL"
                        value={editForm.data.src}
                        onChange={(e) =>
                            editForm.setData('src', e.target.value)
                        }
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Camera Body"
                            value={editForm.data.camera}
                            onChange={(e) =>
                                editForm.setData('camera', e.target.value)
                            }
                        />
                        <FormInput
                            label="Lens"
                            value={editForm.data.lens}
                            onChange={(e) =>
                                editForm.setData('lens', e.target.value)
                            }
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <FormInput
                            label="Aperture"
                            value={editForm.data.aperture}
                            onChange={(e) =>
                                editForm.setData('aperture', e.target.value)
                            }
                        />
                        <FormInput
                            label="Shutter"
                            value={editForm.data.shutter_speed}
                            onChange={(e) =>
                                editForm.setData(
                                    'shutter_speed',
                                    e.target.value,
                                )
                            }
                        />
                        <FormInput
                            label="ISO"
                            value={editForm.data.iso}
                            onChange={(e) =>
                                editForm.setData('iso', e.target.value)
                            }
                        />
                        <FormInput
                            label="Focal Len"
                            value={editForm.data.focal_length}
                            onChange={(e) =>
                                editForm.setData('focal_length', e.target.value)
                            }
                        />
                    </div>

                    <FormInput
                        label="Tags (Comma separated)"
                        value={editForm.data.tags}
                        onChange={(e) =>
                            editForm.setData('tags', e.target.value)
                        }
                    />

                    <FormTextarea
                        label="Caption"
                        value={editForm.data.caption}
                        onChange={(e) =>
                            editForm.setData('caption', e.target.value)
                        }
                    />

                    <div className="flex items-center gap-6 pt-1">
                        <FormCheckbox
                            label="Featured Plate"
                            checked={editForm.data.is_featured}
                            onChange={(e) =>
                                editForm.setData(
                                    'is_featured',
                                    e.target.checked,
                                )
                            }
                        />
                        <FormCheckbox
                            label="Published (Live on Public Portfolio)"
                            checked={editForm.data.is_published}
                            onChange={(e) =>
                                editForm.setData(
                                    'is_published',
                                    e.target.checked,
                                )
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditPhoto(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Photograph
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Image Preview Modal */}
            <Modal
                isOpen={!!previewPhoto}
                onClose={() => setPreviewPhoto(null)}
                title={previewPhoto?.title || 'Photograph Preview'}
                subtitle={
                    previewPhoto
                        ? `${previewPhoto.camera || ''} ${previewPhoto.lens ? '· ' + previewPhoto.lens : ''} ${previewPhoto.location ? '· ' + previewPhoto.location : ''}`
                        : ''
                }
                maxWidth="2xl"
            >
                {previewPhoto && (
                    <div className="space-y-4">
                        <div className="flex max-h-[60vh] items-center justify-center overflow-hidden rounded border border-[#222222] bg-[#080808]">
                            <img
                                src={previewPhoto.src}
                                alt={previewPhoto.title}
                                className="max-h-[58vh] max-w-full object-contain"
                            />
                        </div>
                        {previewPhoto.caption && (
                            <p className="font-mono text-xs leading-relaxed text-[#a0a0a5]">
                                {previewPhoto.caption}
                            </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#202020] pt-3 font-mono text-[11px] text-[#8e8e93]">
                            <span>
                                {previewPhoto.aperture} &middot;{' '}
                                {previewPhoto.shutter_speed} &middot; ISO{' '}
                                {previewPhoto.iso} &middot;{' '}
                                {previewPhoto.focal_length}
                            </span>
                            <Link
                                href="/admin/media"
                                className="text-[#f4f4f5] hover:underline"
                            >
                                Open in Media Library &rarr;
                            </Link>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deletePhoto}
                onClose={() => setDeletePhoto(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Photograph"
                message={`Are you sure you want to permanently delete [${deletePhoto?.title}] from the database archive? This action cannot be reversed.`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
