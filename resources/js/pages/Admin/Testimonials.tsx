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
import {
    Plus,
    Edit2,
    Trash2,
    CheckCircle,
    AlertCircle,
    Quote,
} from 'lucide-react';
import { PublishStatusControl } from '../../components/admin/PublishStatusControl';

interface Testimonial {
    id: number;
    author: string;
    designation: string | null;
    organization: string | null;
    content: string;
    is_verified: boolean;
    is_featured: boolean;
    created_at: string;
}

interface TestimonialsProps {
    testimonials: Testimonial[];
}

export default function Testimonials({ testimonials }: TestimonialsProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editTestimonial, setEditTestimonial] = useState<Testimonial | null>(
        null,
    );
    const [deleteTestimonial, setDeleteTestimonial] =
        useState<Testimonial | null>(null);

    const addForm = useForm({
        author: '',
        designation: '',
        organization: '',
        content: '',
        is_verified: false,
        is_featured: false,
    });

    const editForm = useForm({
        author: '',
        designation: '',
        organization: '',
        content: '',
        is_verified: false,
        is_featured: false,
    });

    const verifyForm = useForm();
    const deleteForm = useForm();

    const openEdit = (t: Testimonial) => {
        setEditTestimonial(t);
        editForm.setData({
            author: t.author,
            designation: t.designation || '',
            organization: t.organization || '',
            content: t.content,
            is_verified: t.is_verified,
            is_featured: t.is_featured,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/testimonials', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editTestimonial) return;
        editForm.put(`/admin/testimonials/${editTestimonial.id}`, {
            onSuccess: () => setEditTestimonial(null),
        });
    };

    const handleToggleVerify = (id: number) => {
        verifyForm.post(`/admin/testimonials/${id}/toggle-verify`);
    };

    const handleDeleteConfirm = () => {
        if (!deleteTestimonial) return;
        deleteForm.delete(`/admin/testimonials/${deleteTestimonial.id}`, {
            onSuccess: () => setDeleteTestimonial(null),
        });
    };

    return (
        <ControlRoomLayout
            title="Testimonials & Reviews"
            subtitle={`Verification registry for ${testimonials.length} professional appraisals.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Add Testimonial
                </Button>
            }
        >
            <Head title="Testimonials — Sajnush Control Room" />

            {/* Note banner on verification policy */}
            <div className="flex items-start gap-3 rounded-lg border border-[#262626] bg-[#141414] p-4 font-mono text-xs text-[#8e8e93]">
                <AlertCircle
                    className="mt-0.5 shrink-0 text-amber-400"
                    size={16}
                />
                <p>
                    In accordance with the Content Integrity Protocol,
                    testimonials must be marked
                    <strong className="text-[#f4f4f5]">
                        {' '}
                        Verified & Approved
                    </strong>{' '}
                    by an administrator before appearing on the public
                    portfolio.
                </p>
            </div>

            <div className="space-y-4">
                {testimonials.map((t) => (
                    <div
                        key={t.id}
                        className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5 transition-all hover:border-[#333333]"
                    >
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded border border-[#262626] bg-[#171717] text-[#8e8e93]">
                                    <Quote size={14} />
                                </div>
                                <div>
                                    <div className="font-mono text-sm font-medium text-[#f4f4f5]">
                                        {t.author}
                                    </div>
                                    <div className="font-mono text-[11px] text-[#8e8e93]">
                                        {t.designation} &middot;{' '}
                                        {t.organization}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <PublishStatusControl
                                    type="testimonial"
                                    id={t.id}
                                    status={(t as any).publish_status}
                                    isPublishedFallback={
                                        (t as any).is_published
                                    }
                                />
                                <button
                                    onClick={() => handleToggleVerify(t.id)}
                                    className={`flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                                        t.is_verified
                                            ? 'border-emerald-900/60 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/60'
                                            : 'border-amber-900/60 bg-amber-950/40 text-amber-300 hover:bg-amber-900/60'
                                    }`}
                                >
                                    <CheckCircle size={11} />
                                    <span>
                                        {t.is_verified
                                            ? 'Verified'
                                            : 'Click to Verify'}
                                    </span>
                                </button>
                                <button
                                    onClick={() => openEdit(t)}
                                    className="rounded border border-[#262626] bg-[#171717] p-1.5 text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-[#f4f4f5]"
                                    title="Edit Testimonial"
                                >
                                    <Edit2 size={13} />
                                </button>
                                <button
                                    onClick={() => setDeleteTestimonial(t)}
                                    className="rounded border border-[#262626] bg-[#171717] p-1.5 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                    title="Delete Testimonial"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>

                        <p className="font-mono text-xs leading-relaxed text-[#a0a0a5] sm:pl-11">
                            &ldquo;{t.content}&rdquo;
                        </p>
                    </div>
                ))}
            </div>

            {/* Add Testimonial Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Add Testimonial Appraisal"
                subtitle="Record verified feedback from collaborative projects."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Client / Collaborator Name"
                        value={addForm.data.author}
                        onChange={(e) =>
                            addForm.setData('author', e.target.value)
                        }
                        placeholder="e.g. Marcus Vance"
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Designation / Role"
                            value={addForm.data.designation}
                            onChange={(e) =>
                                addForm.setData('designation', e.target.value)
                            }
                            placeholder="e.g. Technical Director"
                        />
                        <FormInput
                            label="Organization"
                            value={addForm.data.organization}
                            onChange={(e) =>
                                addForm.setData('organization', e.target.value)
                            }
                            placeholder="e.g. Vance Digital Works"
                        />
                    </div>

                    <FormTextarea
                        label="Testimonial Quote"
                        value={addForm.data.content}
                        onChange={(e) =>
                            addForm.setData('content', e.target.value)
                        }
                        placeholder="Client statement regarding software architecture or photographic direction..."
                        rows={4}
                        required
                    />

                    <div className="flex items-center gap-6 pt-1">
                        <FormCheckbox
                            label="Verified & Approved"
                            description="Authorize for public display."
                            checked={addForm.data.is_verified}
                            onChange={(e) =>
                                addForm.setData('is_verified', e.target.checked)
                            }
                        />
                        <FormCheckbox
                            label="Featured Review"
                            checked={addForm.data.is_featured}
                            onChange={(e) =>
                                addForm.setData('is_featured', e.target.checked)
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
                            Save Testimonial
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Testimonial Modal */}
            <Modal
                isOpen={!!editTestimonial}
                onClose={() => setEditTestimonial(null)}
                title="Edit Testimonial"
                subtitle="Revise quotation text or verified credentials."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Author"
                        value={editForm.data.author}
                        onChange={(e) =>
                            editForm.setData('author', e.target.value)
                        }
                        required
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <FormInput
                            label="Designation"
                            value={editForm.data.designation}
                            onChange={(e) =>
                                editForm.setData('designation', e.target.value)
                            }
                        />
                        <FormInput
                            label="Organization"
                            value={editForm.data.organization}
                            onChange={(e) =>
                                editForm.setData('organization', e.target.value)
                            }
                        />
                    </div>

                    <FormTextarea
                        label="Content"
                        value={editForm.data.content}
                        onChange={(e) =>
                            editForm.setData('content', e.target.value)
                        }
                        rows={4}
                        required
                    />

                    <div className="flex items-center gap-6 pt-1">
                        <FormCheckbox
                            label="Verified"
                            checked={editForm.data.is_verified}
                            onChange={(e) =>
                                editForm.setData(
                                    'is_verified',
                                    e.target.checked,
                                )
                            }
                        />
                        <FormCheckbox
                            label="Featured"
                            checked={editForm.data.is_featured}
                            onChange={(e) =>
                                editForm.setData(
                                    'is_featured',
                                    e.target.checked,
                                )
                            }
                        />
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditTestimonial(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Testimonial
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteTestimonial}
                onClose={() => setDeleteTestimonial(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Testimonial"
                message={`Are you sure you want to remove the testimonial from [${deleteTestimonial?.author}]?`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
