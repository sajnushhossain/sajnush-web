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
import { Plus, Edit2, Trash2, Briefcase, CheckCircle2 } from 'lucide-react';
import { PublishStatusControl } from '../../components/admin/PublishStatusControl';

interface Service {
    id: number;
    title: string;
    subtitle: string | null;
    description: string;
    deliverables: string[] | null;
    is_active: boolean;
    sort_order: number;
}

interface ServicesProps {
    services: Service[];
}

export default function Services({ services }: ServicesProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editService, setEditService] = useState<Service | null>(null);
    const [deleteService, setDeleteService] = useState<Service | null>(null);

    const addForm = useForm({
        title: '',
        subtitle: '',
        description: '',
        deliverables: '',
        is_active: true,
    });

    const editForm = useForm({
        title: '',
        subtitle: '',
        description: '',
        deliverables: '',
        is_active: true,
    });

    const deleteForm = useForm();

    const openEdit = (service: Service) => {
        setEditService(service);
        editForm.setData({
            title: service.title,
            subtitle: service.subtitle || '',
            description: service.description,
            deliverables: Array.isArray(service.deliverables)
                ? service.deliverables.join('\n')
                : '',
            is_active: service.is_active,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/services', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editService) return;
        editForm.put(`/admin/services/${editService.id}`, {
            onSuccess: () => setEditService(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteService) return;
        deleteForm.delete(`/admin/services/${deleteService.id}`, {
            onSuccess: () => setDeleteService(null),
        });
    };

    return (
        <ControlRoomLayout
            title="Service Capabilities"
            subtitle={`Managing ${services.length} core professional capability offerings.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Add Capability
                </Button>
            }
        >
            <Head title="Services — Sajnush Control Room" />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {services.map((srv) => (
                    <div
                        key={srv.id}
                        className="flex flex-col justify-between space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6 transition-all hover:border-[#333333]"
                    >
                        <div className="space-y-3">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded border border-[#282828] bg-[#171717] text-[#8e8e93]">
                                        <Briefcase size={16} />
                                    </div>
                                    <div>
                                        <h3 className="font-mono text-sm font-medium text-[#f4f4f5]">
                                            {srv.title}
                                        </h3>
                                        {srv.subtitle && (
                                            <p className="mt-0.5 font-mono text-[11px] text-[#8e8e93]">
                                                {srv.subtitle}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() => openEdit(srv)}
                                        className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-white"
                                        title="Edit Service"
                                    >
                                        <Edit2 size={12} />
                                    </button>
                                    <button
                                        onClick={() => setDeleteService(srv)}
                                        className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                        title="Delete Service"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>

                            <p className="font-mono text-xs leading-relaxed text-[#a0a0a5]">
                                {srv.description}
                            </p>

                            {srv.deliverables &&
                                srv.deliverables.length > 0 && (
                                    <div className="space-y-1.5 border-t border-[#1a1a1a] pt-2">
                                        <div className="font-mono text-[10px] tracking-wider text-[#666666] uppercase">
                                            Core Deliverables
                                        </div>
                                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                            {srv.deliverables.map((d, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center gap-2 font-mono text-[11px] text-[#8e8e93]"
                                                >
                                                    <CheckCircle2
                                                        size={11}
                                                        className="shrink-0 text-emerald-500"
                                                    />
                                                    <span className="truncate">
                                                        {d}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                        </div>

                        <div className="flex items-center justify-between border-t border-[#1a1a1a] pt-3 font-mono text-xs">
                            <PublishStatusControl
                                type="service"
                                id={srv.id}
                                status={(srv as any).publish_status}
                                isPublishedFallback={srv.is_active}
                            />
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Service Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Add Service Capability"
                subtitle="Define a new engineering, design, or photographic capability."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Service Title"
                        value={addForm.data.title}
                        onChange={(e) =>
                            addForm.setData('title', e.target.value)
                        }
                        placeholder="e.g. Full-Stack SaaS Engineering"
                        required
                    />

                    <FormInput
                        label="Subtitle / Focus"
                        value={addForm.data.subtitle}
                        onChange={(e) =>
                            addForm.setData('subtitle', e.target.value)
                        }
                        placeholder="e.g. Robust APIs & Cloud Deployments"
                    />

                    <FormTextarea
                        label="Service Description"
                        value={addForm.data.description}
                        onChange={(e) =>
                            addForm.setData('description', e.target.value)
                        }
                        placeholder="Methodology, technologies utilized, and client outcome..."
                        required
                    />

                    <FormTextarea
                        label="Key Deliverables (One per line)"
                        value={addForm.data.deliverables}
                        onChange={(e) =>
                            addForm.setData('deliverables', e.target.value)
                        }
                        placeholder="Single-Page Web Application&#10;Stripe Payment Gateway&#10;Database Architecture"
                    />

                    <FormCheckbox
                        label="Active Status"
                        description="Expose on public services dossier."
                        checked={addForm.data.is_active}
                        onChange={(e) =>
                            addForm.setData('is_active', e.target.checked)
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
                            Save Service
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Service Modal */}
            <Modal
                isOpen={!!editService}
                onClose={() => setEditService(null)}
                title="Edit Service Offering"
                subtitle="Modify deliverables, description, or availability."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Service Title"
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

                    <FormTextarea
                        label="Description"
                        value={editForm.data.description}
                        onChange={(e) =>
                            editForm.setData('description', e.target.value)
                        }
                        required
                    />

                    <FormTextarea
                        label="Deliverables (One per line)"
                        value={editForm.data.deliverables}
                        onChange={(e) =>
                            editForm.setData('deliverables', e.target.value)
                        }
                    />

                    <FormCheckbox
                        label="Active Status"
                        checked={editForm.data.is_active}
                        onChange={(e) =>
                            editForm.setData('is_active', e.target.checked)
                        }
                    />

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditService(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Service
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteService}
                onClose={() => setDeleteService(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Service"
                message={`Are you sure you want to remove [${deleteService?.title}] from capability offerings?`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
