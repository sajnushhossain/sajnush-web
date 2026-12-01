import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Modal } from '../../components/admin/Modal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import {
    FormInput,
    FormTextarea,
    Button,
} from '../../components/admin/FormControls';
import { Plus, Edit2, Trash2, CheckCircle2 } from 'lucide-react';

interface WorkflowStep {
    id: number;
    step_number: number;
    title: string;
    subtitle: string | null;
    description: string;
    deliverables: string[] | null;
}

interface WorkflowProps {
    steps: WorkflowStep[];
}

export default function Workflow({ steps }: WorkflowProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editStep, setEditStep] = useState<WorkflowStep | null>(null);
    const [deleteStep, setDeleteStep] = useState<WorkflowStep | null>(null);

    const addForm = useForm({
        step_number: (steps.length || 0) + 1,
        title: '',
        subtitle: `Phase 0${(steps.length || 0) + 1}`,
        description: '',
        deliverables: '',
    });

    const editForm = useForm({
        step_number: 1,
        title: '',
        subtitle: '',
        description: '',
        deliverables: '',
    });

    const deleteForm = useForm();

    const openEdit = (step: WorkflowStep) => {
        setEditStep(step);
        editForm.setData({
            step_number: step.step_number,
            title: step.title,
            subtitle: step.subtitle || '',
            description: step.description,
            deliverables: Array.isArray(step.deliverables)
                ? step.deliverables.join('\n')
                : '',
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/workflow', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editStep) return;
        editForm.put(`/admin/workflow/${editStep.id}`, {
            onSuccess: () => setEditStep(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteStep) return;
        deleteForm.delete(`/admin/workflow/${deleteStep.id}`, {
            onSuccess: () => setDeleteStep(null),
        });
    };

    return (
        <ControlRoomLayout
            title="Creative & Engineering Workflow"
            subtitle={`Defining ${steps.length} sequential phases of software engineering and photographic direction.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Add Phase
                </Button>
            }
        >
            <Head title="Workflow — Sajnush Control Room" />

            <div className="space-y-4">
                {steps.map((step) => (
                    <div
                        key={step.id}
                        className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-4 transition-all hover:border-[#333333] sm:p-6"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#262626] bg-[#171717] font-mono text-xs font-semibold text-[#f4f4f5]">
                                    0{step.step_number}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-mono text-sm font-medium wrap-break-word text-[#f4f4f5]">
                                        {step.title}
                                    </h3>
                                    {step.subtitle && (
                                        <div className="font-mono text-[10px] tracking-wider text-[#8e8e93] uppercase">
                                            {step.subtitle}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                    onClick={() => openEdit(step)}
                                    className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-white"
                                    title="Edit Phase"
                                >
                                    <Edit2 size={12} />
                                </button>
                                <button
                                    onClick={() => setDeleteStep(step)}
                                    className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                    title="Delete Phase"
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        </div>

                        <p className="font-mono text-xs leading-relaxed text-[#a0a0a5] sm:pl-11">
                            {step.description}
                        </p>

                        {step.deliverables && step.deliverables.length > 0 && (
                            <div className="space-y-1 pt-2 sm:pl-11">
                                <div className="font-mono text-[10px] tracking-widest text-[#666666] uppercase">
                                    Phase Deliverables
                                </div>
                                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                    {step.deliverables.map((del, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-2 font-mono text-[11px] text-[#8e8e93]"
                                        >
                                            <CheckCircle2
                                                size={11}
                                                className="shrink-0 text-emerald-500"
                                            />
                                            <span>{del}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Add Step Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Add Workflow Phase"
                subtitle="Specify milestone objectives and tangible deliverables."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <FormInput
                            label="Step Number"
                            type="number"
                            value={addForm.data.step_number}
                            onChange={(e) =>
                                addForm.setData(
                                    'step_number',
                                    parseInt(e.target.value) || 1,
                                )
                            }
                            required
                        />
                        <div className="sm:col-span-2">
                            <FormInput
                                label="Phase Title"
                                value={addForm.data.title}
                                onChange={(e) =>
                                    addForm.setData('title', e.target.value)
                                }
                                placeholder="e.g. System Architecture & Prototyping"
                                required
                            />
                        </div>
                    </div>

                    <FormInput
                        label="Subtitle"
                        value={addForm.data.subtitle}
                        onChange={(e) =>
                            addForm.setData('subtitle', e.target.value)
                        }
                        placeholder="e.g. Phase 01"
                    />

                    <FormTextarea
                        label="Phase Description"
                        value={addForm.data.description}
                        onChange={(e) =>
                            addForm.setData('description', e.target.value)
                        }
                        placeholder="Detailed methodology, engineering focus, and aesthetic principles..."
                        required
                    />

                    <FormTextarea
                        label="Deliverables (One per line)"
                        value={addForm.data.deliverables}
                        onChange={(e) =>
                            addForm.setData('deliverables', e.target.value)
                        }
                        placeholder="Architecture Blueprint&#10;Database Entity Diagram&#10;Interactive Wireframes"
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
                            Save Phase
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Step Modal */}
            <Modal
                isOpen={!!editStep}
                onClose={() => setEditStep(null)}
                title="Edit Workflow Phase"
                subtitle="Modify phase deliverables or methodology notes."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <FormInput
                            label="Step Number"
                            type="number"
                            value={editForm.data.step_number}
                            onChange={(e) =>
                                editForm.setData(
                                    'step_number',
                                    parseInt(e.target.value) || 1,
                                )
                            }
                            required
                        />
                        <div className="sm:col-span-2">
                            <FormInput
                                label="Phase Title"
                                value={editForm.data.title}
                                onChange={(e) =>
                                    editForm.setData('title', e.target.value)
                                }
                                required
                            />
                        </div>
                    </div>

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

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditStep(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Phase
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteStep}
                onClose={() => setDeleteStep(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Workflow Phase"
                message={`Are you sure you want to delete [${deleteStep?.title}] from the pipeline?`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
