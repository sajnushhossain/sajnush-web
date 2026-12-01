import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Modal } from '../../components/admin/Modal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import {
    FormInput,
    FormTextarea,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import { Plus, Edit2, Trash2, Image as ImageIcon, Eye } from 'lucide-react';
import { PublishStatusControl } from '../../components/admin/PublishStatusControl';

interface Collection {
    id: number;
    slug: string;
    title: string;
    subtitle: string | null;
    cover_image: string | null;
    description: string | null;
    publish_status?: string;
    is_published: boolean;
    sort_order: number;
    photographs_count?: number;
    referenced_photos_count?: number;
}

interface CollectionsProps {
    collections: Collection[];
}

export default function Collections({ collections }: CollectionsProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editCol, setEditCol] = useState<Collection | null>(null);
    const [deleteCol, setDeleteCol] = useState<Collection | null>(null);

    const addForm = useForm({
        title: '',
        subtitle: '',
        cover_image: '/images/photography/harbin/cover-harbin.jpg',
        description: '',
        is_published: true,
    });

    const editForm = useForm({
        title: '',
        subtitle: '',
        cover_image: '',
        description: '',
        is_published: true,
    });

    const deleteForm = useForm();

    const openEdit = (col: Collection) => {
        setEditCol(col);
        editForm.setData({
            title: col.title,
            subtitle: col.subtitle || '',
            cover_image: col.cover_image || '',
            description: col.description || '',
            is_published: col.is_published,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/collections', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editCol) return;
        editForm.put(`/admin/collections/${editCol.id}`, {
            onSuccess: () => setEditCol(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteCol) return;
        deleteForm.delete(`/admin/collections/${deleteCol.id}`, {
            onSuccess: () => setDeleteCol(null),
        });
    };

    return (
        <ControlRoomLayout
            title="Curated Collections"
            subtitle={`Managing ${collections.length} monograph series archives.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Create Collection
                </Button>
            }
        >
            <Head title="Collections — Sajnush Control Room" />

            {/* Collection Cards Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
                {collections.map((col) => (
                    <div
                        key={col.id}
                        className="group flex flex-col overflow-hidden rounded-lg border border-[#242424] bg-[#111111] transition-all hover:border-[#383838]"
                    >
                        {/* Cover Image */}
                        <div className="relative h-44 overflow-hidden bg-[#171717]">
                            {col.cover_image ? (
                                <img
                                    src={col.cover_image}
                                    alt={col.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-[#555555]">
                                    <ImageIcon size={32} />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-linear-to-t from-[#111111] via-transparent to-transparent" />
                            <div className="absolute top-3 right-3 flex items-center gap-2">
                                <PublishStatusControl
                                    type="collection"
                                    id={col.id}
                                    status={col.publish_status}
                                    isPublishedFallback={col.is_published}
                                />
                            </div>
                        </div>

                        {/* Details */}
                        <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                            <div>
                                <div className="font-mono text-[10px] tracking-widest text-[#8e8e93] uppercase">
                                    Slug: {col.slug}
                                </div>
                                <h3 className="mt-1 font-mono text-base font-medium text-[#f4f4f5]">
                                    {col.title}
                                </h3>
                                {col.subtitle && (
                                    <p className="mt-0.5 font-mono text-xs text-[#8e8e93]">
                                        {col.subtitle}
                                    </p>
                                )}
                                {col.description && (
                                    <p className="mt-2 line-clamp-2 font-mono text-xs text-[#666666]">
                                        {col.description}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-between border-t border-[#1e1e1e] pt-4 font-mono text-xs">
                                <span className="text-[#8e8e93]">
                                    {col.photographs_count || 0} Photographs
                                </span>
                                <div className="flex items-center gap-2">
                                    <a
                                        href={`/admin/preview/collection/${col.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1 rounded border border-[#262626] bg-[#1c1c1c] px-2 py-1 text-[10px] text-[#d4d4d8] transition-colors hover:bg-[#252525] hover:text-white"
                                        title="Preview Collection Before Publishing"
                                    >
                                        <Eye size={12} />
                                        <span>Preview</span>
                                    </a>
                                    <button
                                        onClick={() => openEdit(col)}
                                        className="rounded border border-[#262626] bg-[#1c1c1c] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#252525] hover:text-[#f4f4f5]"
                                        title="Edit Collection"
                                    >
                                        <Edit2 size={13} />
                                    </button>
                                    <button
                                        onClick={() => setDeleteCol(col)}
                                        className="rounded border border-[#262626] bg-[#1c1c1c] p-1.5 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                        title="Delete Collection"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Collection Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Create Photo Monograph Series"
                subtitle="Curate a new photographic collection with archival notes."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Collection Title"
                        value={addForm.data.title}
                        onChange={(e) =>
                            addForm.setData('title', e.target.value)
                        }
                        placeholder="e.g. Northern Solitude"
                        required
                    />

                    <FormInput
                        label="Subtitle / Monograph Theme"
                        value={addForm.data.subtitle}
                        onChange={(e) =>
                            addForm.setData('subtitle', e.target.value)
                        }
                        placeholder="e.g. Architectural Silence & Winter Fog"
                    />

                    <FormInput
                        label="Cover Image Path or URL"
                        value={addForm.data.cover_image}
                        onChange={(e) =>
                            addForm.setData('cover_image', e.target.value)
                        }
                        placeholder="/images/photography/..."
                    />

                    <FormTextarea
                        label="Curator Statement & Exhibition Notes"
                        value={addForm.data.description}
                        onChange={(e) =>
                            addForm.setData('description', e.target.value)
                        }
                        placeholder="Thematic intent, photographic technique, environmental conditions..."
                    />

                    <FormCheckbox
                        label="Publish Collection"
                        description="Expose on public portfolio galleries."
                        checked={addForm.data.is_published}
                        onChange={(e) =>
                            addForm.setData('is_published', e.target.checked)
                        }
                    />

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
                            Create Series
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Collection Modal */}
            <Modal
                isOpen={!!editCol}
                onClose={() => setEditCol(null)}
                title="Edit Monograph Series"
                subtitle="Modify collection metadata, cover asset, or visibility."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Collection Title"
                        value={editForm.data.title}
                        onChange={(e) =>
                            editForm.setData('title', e.target.value)
                        }
                        required
                    />

                    <FormInput
                        label="Subtitle"
                        value={editForm.data.subtitle}
                        onChange={(e) =>
                            editForm.setData('subtitle', e.target.value)
                        }
                    />

                    <FormInput
                        label="Cover Image Path"
                        value={editForm.data.cover_image}
                        onChange={(e) =>
                            editForm.setData('cover_image', e.target.value)
                        }
                    />

                    <FormTextarea
                        label="Curator Statement"
                        value={editForm.data.description}
                        onChange={(e) =>
                            editForm.setData('description', e.target.value)
                        }
                    />

                    <FormCheckbox
                        label="Published"
                        checked={editForm.data.is_published}
                        onChange={(e) =>
                            editForm.setData('is_published', e.target.checked)
                        }
                    />

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditCol(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Series
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteCol}
                onClose={() => setDeleteCol(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Collection"
                message={
                    deleteCol?.referenced_photos_count &&
                    deleteCol.referenced_photos_count > 0
                        ? `Are you sure you want to delete collection [${deleteCol.title}]? None of its photographs or image files will be deleted — all ${deleteCol.photographs_count ?? 0} photograph(s) (including ${deleteCol.referenced_photos_count} used by other published content) will be safely preserved as Uncategorized.`
                        : `Are you sure you want to delete collection [${deleteCol?.title}]? Associated photographs and image files will NOT be deleted and will become Uncategorized.`
                }
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
