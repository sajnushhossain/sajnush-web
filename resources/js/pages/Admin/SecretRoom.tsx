import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Modal } from '../../components/admin/Modal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import {
    FormInput,
    FormTextarea,
    FormSelect,
    Button,
} from '../../components/admin/FormControls';
import {
    Lock,
    Plus,
    Edit2,
    Trash2,
    Eye,
    ExternalLink,
    Shield,
    FileText,
} from 'lucide-react';

interface SecretEntry {
    id: number;
    slug: string;
    title: string;
    category: string;
    status: 'private_draft' | 'experimental' | 'archived';
    summary: string | null;
    notes: string | null;
    tags: string[];
    has_asset: boolean;
    asset_url: string | null;
    external_url: string | null;
    updated_at: string | null;
}

interface SecretRoomProps {
    entries: SecretEntry[];
    draftProjects: Array<{
        id: number;
        slug: string;
        title: string;
        category: string;
        publish_status?: string;
    }>;
    draftCollections: Array<{
        id: number;
        slug: string;
        title: string;
        subtitle?: string;
        publish_status?: string;
    }>;
    activeCategory: string;
    categories: string[];
}

export default function SecretRoom({
    entries,
    draftProjects,
    draftCollections,
    activeCategory,
    categories,
}: SecretRoomProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editEntry, setEditEntry] = useState<SecretEntry | null>(null);
    const [deleteEntry, setDeleteEntry] = useState<SecretEntry | null>(null);
    const [inspectEntry, setInspectEntry] = useState<SecretEntry | null>(null);

    const addForm = useForm({
        title: '',
        category: categories[0] || 'Experimental 3D',
        status: 'experimental' as 'private_draft' | 'experimental' | 'archived',
        summary: '',
        notes: '',
        tags: '',
        external_url: '',
        asset_file: null as File | null,
    });

    const editForm = useForm({
        _method: 'PUT',
        title: '',
        category: '',
        status: 'experimental' as 'private_draft' | 'experimental' | 'archived',
        summary: '',
        notes: '',
        tags: '',
        external_url: '',
        asset_file: null as File | null,
    });

    const deleteForm = useForm();

    const openEdit = (entry: SecretEntry) => {
        setEditEntry(entry);
        editForm.setData({
            _method: 'PUT',
            title: entry.title,
            category: entry.category,
            status: entry.status,
            summary: entry.summary || '',
            notes: entry.notes || '',
            tags: (entry.tags || []).join(', '),
            external_url: entry.external_url || '',
            asset_file: null,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/secret-room', {
            forceFormData: true,
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editEntry) return;
        editForm.post(`/admin/secret-room/${editEntry.id}`, {
            forceFormData: true,
            onSuccess: () => setEditEntry(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteEntry) return;
        deleteForm.delete(`/admin/secret-room/${deleteEntry.id}`, {
            onSuccess: () => setDeleteEntry(null),
        });
    };

    return (
        <ControlRoomLayout
            title="The Secret Room · Private Vault"
            subtitle="Restricted architectural archive for experimental studies, prototypes, and unpublished work. Protected by server-side Laravel authorization — never exposed publicly."
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Seal New Study
                </Button>
            }
        >
            <Head title="Secret Room — Sajnush Control Room" />

            <div className="space-y-6">
                {/* Security Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#2a2926] bg-[#0d0d0c] p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                        <Shield
                            size={18}
                            className="mt-0.5 shrink-0 text-[#e6e1d7]"
                        />
                        <div className="space-y-0.5 font-mono">
                            <div className="text-xs font-semibold tracking-wider text-bone uppercase">
                                Zero-Leak Private Vault Active
                            </div>
                            <p className="text-[11px] text-muted-stone">
                                Assets uploaded here are stored on
                                Laravel&apos;s private disk and streamed
                                exclusively to verified administrators. Public
                                routes and APIs never query this archive.
                            </p>
                        </div>
                    </div>
                    <span className="border border-[#32312d] bg-[#161614] px-2.5 py-1 font-mono text-[10px] text-[#d4d0c8] uppercase">
                        {entries.length} Sealed Entries
                    </span>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            router.get(
                                '/admin/secret-room',
                                {},
                                { preserveState: true },
                            )
                        }
                        className={`rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
                            activeCategory === 'all'
                                ? 'border-[#f4f4f5] bg-[#f4f4f5] font-semibold text-[#080808]'
                                : 'border-[#242424] bg-[#111111] text-[#8e8e93] hover:text-white'
                        }`}
                    >
                        All Vault Studies
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() =>
                                router.get(
                                    '/admin/secret-room',
                                    { category: cat },
                                    { preserveState: true },
                                )
                            }
                            className={`rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
                                activeCategory === cat
                                    ? 'border-[#f4f4f5] bg-[#f4f4f5] font-semibold text-[#080808]'
                                    : 'border-[#242424] bg-[#111111] text-[#8e8e93] hover:text-white'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Private Vault Entries Grid */}
                {entries.length === 0 ? (
                    <div className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-12 text-center">
                        <Lock size={26} className="mx-auto text-[#555555]" />
                        <h3 className="font-serif text-xl text-[#f4f4f5]">
                            Vault Chamber Empty
                        </h3>
                        <p className="mx-auto max-w-md font-mono text-xs text-[#777777]">
                            Store experimental 3D shader studies, private
                            software prototypes, or unpublished photographic
                            monographs safely behind admin authentication.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {entries.map((entry) => (
                            <div
                                key={entry.id}
                                className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#242320] bg-[#0e0e0d] transition-all hover:border-[#4b4944]"
                            >
                                {entry.has_asset && entry.asset_url && (
                                    <div className="h-44 overflow-hidden border-b border-[#1f1e1c] bg-obsidian">
                                        <img
                                            src={entry.asset_url}
                                            alt={entry.title}
                                            loading="lazy"
                                            className="h-full w-full object-cover contrast-[1.06] grayscale filter transition-all duration-500 hover:filter-none"
                                        />
                                    </div>
                                )}

                                <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase">
                                            <span className="text-muted-stone">
                                                {entry.category}
                                            </span>
                                            <span className="rounded border border-[#2d2c28] bg-[#181816] px-2 py-0.5 text-[#dcd8d0]">
                                                {entry.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <h3 className="font-serif text-xl wrap-break-word text-bone">
                                            {entry.title}
                                        </h3>
                                        {entry.summary && (
                                            <p className="font-mono text-xs leading-relaxed text-[#9c9890]">
                                                {entry.summary}
                                            </p>
                                        )}
                                        {entry.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {entry.tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="border border-[#262522] bg-[#151513] px-2 py-0.5 font-mono text-[10px] text-[#b4b0a8]"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1c1b19] pt-3">
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setInspectEntry(entry)
                                                }
                                                className="inline-flex items-center gap-1 rounded border border-[#2c2b27] bg-[#171715] px-2.5 py-1 font-mono text-[10px] text-[#e6e1d7] hover:bg-[#22211e]"
                                            >
                                                <FileText size={11} />
                                                <span>Dossier</span>
                                            </button>
                                            {entry.external_url && (
                                                <a
                                                    href={entry.external_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 rounded border border-[#2c2b27] bg-[#171715] px-2 py-1 font-mono text-[10px] text-[#a39f97] hover:text-white"
                                                >
                                                    <ExternalLink size={11} />
                                                    <span>Link</span>
                                                </a>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(entry)}
                                                className="rounded border border-[#282723] bg-[#171715] p-1.5 text-[#a39f97] hover:bg-[#242320] hover:text-white"
                                                title="Edit Entry"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeleteEntry(entry)
                                                }
                                                className="rounded border border-[#282723] bg-[#171715] p-1.5 text-[#a39f97] hover:bg-rose-950/60 hover:text-rose-400"
                                                title="Delete Entry"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Unpublished CMS Drafts Staging Shelf */}
                {(draftProjects.length > 0 || draftCollections.length > 0) && (
                    <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5 sm:p-6">
                        <div className="flex items-center justify-between border-b border-[#202020] pb-3">
                            <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                Unpublished Portfolio Drafts (Private Staging)
                            </h2>
                            <span className="font-mono text-[10px] text-[#777777]">
                                Hidden from all public routes
                            </span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {draftProjects.map((p) => (
                                <div
                                    key={`dp-${p.id}`}
                                    className="flex items-center justify-between gap-2 rounded border border-[#242424] bg-[#151515] p-3.5 font-mono"
                                >
                                    <div className="min-w-0">
                                        <span className="block text-[10px] text-[#777777] uppercase">
                                            Draft Project · {p.category}
                                        </span>
                                        <span className="block truncate text-xs text-[#f4f4f5]">
                                            {p.title}
                                        </span>
                                    </div>
                                    <a
                                        href={`/admin/preview/project/${p.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex shrink-0 items-center gap-1 rounded border border-[#2e2e2e] bg-[#1c1c1c] px-2.5 py-1 text-[10px] text-[#d4d4d8] hover:text-white"
                                    >
                                        <Eye size={11} />
                                        <span>Preview</span>
                                    </a>
                                </div>
                            ))}
                            {draftCollections.map((c) => (
                                <div
                                    key={`dc-${c.id}`}
                                    className="flex items-center justify-between gap-2 rounded border border-[#242424] bg-[#151515] p-3.5 font-mono"
                                >
                                    <div className="min-w-0">
                                        <span className="block text-[10px] text-[#777777] uppercase">
                                            Draft Collection
                                        </span>
                                        <span className="block truncate text-xs text-[#f4f4f5]">
                                            {c.title}
                                        </span>
                                    </div>
                                    <a
                                        href={`/admin/preview/collection/${c.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex shrink-0 items-center gap-1 rounded border border-[#2e2e2e] bg-[#1c1c1c] px-2.5 py-1 text-[10px] text-[#d4d4d8] hover:text-white"
                                    >
                                        <Eye size={11} />
                                        <span>Preview</span>
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Add Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Seal Private Archive Entry"
                subtitle="Store experimental work or unpublished studies strictly inside the authenticated Secret Room."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Study / Prototype Title"
                        value={addForm.data.title}
                        onChange={(e) =>
                            addForm.setData('title', e.target.value)
                        }
                        error={addForm.errors.title}
                        required
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormSelect
                            label="Category"
                            value={addForm.data.category}
                            onChange={(e) =>
                                addForm.setData('category', e.target.value)
                            }
                            options={categories.map((c) => ({
                                value: c,
                                label: c,
                            }))}
                        />
                        <FormSelect
                            label="Vault Status"
                            value={addForm.data.status}
                            onChange={(e) =>
                                addForm.setData(
                                    'status',
                                    e.target.value as
                                        | 'private_draft'
                                        | 'experimental'
                                        | 'archived',
                                )
                            }
                            options={[
                                {
                                    value: 'experimental',
                                    label: 'Experimental',
                                },
                                {
                                    value: 'private_draft',
                                    label: 'Private Draft',
                                },
                                { value: 'archived', label: 'Archived Study' },
                            ]}
                        />
                    </div>
                    <FormTextarea
                        label="Summary"
                        rows={2}
                        value={addForm.data.summary}
                        onChange={(e) =>
                            addForm.setData('summary', e.target.value)
                        }
                    />
                    <FormTextarea
                        label="Private Research / Architecture Notes"
                        rows={5}
                        value={addForm.data.notes}
                        onChange={(e) =>
                            addForm.setData('notes', e.target.value)
                        }
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Tags (comma-separated)"
                            value={addForm.data.tags}
                            onChange={(e) =>
                                addForm.setData('tags', e.target.value)
                            }
                            placeholder="glsl, webgl, monograph"
                        />
                        <FormInput
                            label="Private Reference URL (optional)"
                            value={addForm.data.external_url}
                            onChange={(e) =>
                                addForm.setData('external_url', e.target.value)
                            }
                            placeholder="https://..."
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="block font-mono text-[11px] tracking-wider text-[#8e8e93] uppercase">
                            Private Attachment (Image or PDF — stored off public
                            webroot)
                        </label>
                        <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) =>
                                addForm.setData(
                                    'asset_file',
                                    e.target.files?.[0] || null,
                                )
                            }
                            className="w-full rounded border border-[#262626] bg-[#151515] p-2 font-mono text-xs text-[#a1a1aa]"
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
                            Seal in Vault
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={!!editEntry}
                onClose={() => setEditEntry(null)}
                title="Edit Sealed Study"
                subtitle="A revision snapshot is captured automatically before saving changes."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Study Title"
                        value={editForm.data.title}
                        onChange={(e) =>
                            editForm.setData('title', e.target.value)
                        }
                        required
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormSelect
                            label="Category"
                            value={editForm.data.category}
                            onChange={(e) =>
                                editForm.setData('category', e.target.value)
                            }
                            options={categories.map((c) => ({
                                value: c,
                                label: c,
                            }))}
                        />
                        <FormSelect
                            label="Vault Status"
                            value={editForm.data.status}
                            onChange={(e) =>
                                editForm.setData(
                                    'status',
                                    e.target.value as
                                        | 'private_draft'
                                        | 'experimental'
                                        | 'archived',
                                )
                            }
                            options={[
                                {
                                    value: 'experimental',
                                    label: 'Experimental',
                                },
                                {
                                    value: 'private_draft',
                                    label: 'Private Draft',
                                },
                                { value: 'archived', label: 'Archived Study' },
                            ]}
                        />
                    </div>
                    <FormTextarea
                        label="Summary"
                        rows={2}
                        value={editForm.data.summary}
                        onChange={(e) =>
                            editForm.setData('summary', e.target.value)
                        }
                    />
                    <FormTextarea
                        label="Private Research Notes"
                        rows={5}
                        value={editForm.data.notes}
                        onChange={(e) =>
                            editForm.setData('notes', e.target.value)
                        }
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Tags (comma-separated)"
                            value={editForm.data.tags}
                            onChange={(e) =>
                                editForm.setData('tags', e.target.value)
                            }
                        />
                        <FormInput
                            label="Private Reference URL"
                            value={editForm.data.external_url}
                            onChange={(e) =>
                                editForm.setData('external_url', e.target.value)
                            }
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="block font-mono text-[11px] tracking-wider text-[#8e8e93] uppercase">
                            Replace Private Attachment (optional)
                        </label>
                        <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) =>
                                editForm.setData(
                                    'asset_file',
                                    e.target.files?.[0] || null,
                                )
                            }
                            className="w-full rounded border border-[#262626] bg-[#151515] p-2 font-mono text-xs text-[#a1a1aa]"
                        />
                    </div>
                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditEntry(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Entry
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Private Dossier Reader Modal */}
            <Modal
                isOpen={!!inspectEntry}
                onClose={() => setInspectEntry(null)}
                title={inspectEntry?.title || 'Private Dossier'}
                subtitle={
                    inspectEntry
                        ? `${inspectEntry.category} · ${inspectEntry.status}`
                        : undefined
                }
                maxWidth="xl"
            >
                {inspectEntry && (
                    <div className="space-y-4 font-mono">
                        {inspectEntry.has_asset && inspectEntry.asset_url && (
                            <div className="overflow-hidden border border-[#242320] bg-[#060606]">
                                <img
                                    src={inspectEntry.asset_url}
                                    alt={inspectEntry.title}
                                    className="max-h-80 w-full object-contain"
                                />
                            </div>
                        )}
                        {inspectEntry.summary && (
                            <p className="text-xs leading-relaxed text-[#e6e1d7]">
                                {inspectEntry.summary}
                            </p>
                        )}
                        {inspectEntry.notes && (
                            <div className="border border-[#1f1e1c] bg-[#0a0a0a] p-4 text-xs leading-relaxed whitespace-pre-line text-[#a39f97]">
                                {inspectEntry.notes}
                            </div>
                        )}
                        <div className="flex justify-end border-t border-[#242424] pt-3">
                            <Button
                                variant="secondary"
                                onClick={() => setInspectEntry(null)}
                            >
                                Close Dossier
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                isOpen={!!deleteEntry}
                onClose={() => setDeleteEntry(null)}
                onConfirm={handleDeleteConfirm}
                title="Remove Private Vault Entry"
                message={`Permanently delete [${deleteEntry?.title}] and any attached private file from the Secret Room?`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
