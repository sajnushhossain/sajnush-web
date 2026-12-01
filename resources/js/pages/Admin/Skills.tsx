import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Modal } from '../../components/admin/Modal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import {
    FormInput,
    FormSelect,
    FormCheckbox,
    Button,
} from '../../components/admin/FormControls';
import { Plus, Edit2, Trash2, Cpu, Star } from 'lucide-react';
import { PublishStatusControl } from '../../components/admin/PublishStatusControl';

interface Skill {
    id: number;
    name: string;
    category: string;
    proficiency_text: string | null;
    icon: string | null;
    is_featured: boolean;
    sort_order: number;
}

interface SkillsProps {
    skills: Skill[];
    categories: string[];
}

export default function Skills({ skills, categories }: SkillsProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editSkill, setEditSkill] = useState<Skill | null>(null);
    const [deleteSkill, setDeleteSkill] = useState<Skill | null>(null);

    const addForm = useForm({
        name: '',
        category: categories[0] || 'Frontend',
        proficiency_text: '',
        icon: 'Code',
        is_featured: true,
    });

    const editForm = useForm({
        name: '',
        category: '',
        proficiency_text: '',
        icon: '',
        is_featured: true,
    });

    const deleteForm = useForm();

    const openEdit = (skill: Skill) => {
        setEditSkill(skill);
        editForm.setData({
            name: skill.name,
            category: skill.category,
            proficiency_text: skill.proficiency_text || '',
            icon: skill.icon || 'Code',
            is_featured: skill.is_featured,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/skills', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editSkill) return;
        editForm.put(`/admin/skills/${editSkill.id}`, {
            onSuccess: () => setEditSkill(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteSkill) return;
        deleteForm.delete(`/admin/skills/${deleteSkill.id}`, {
            onSuccess: () => setDeleteSkill(null),
        });
    };

    return (
        <ControlRoomLayout
            title="Technical Arsenal & Skills"
            subtitle={`Cataloging ${skills.length} engineering and visual competencies across 5 disciplines.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Add Skill
                </Button>
            }
        >
            <Head title="Skills — Sajnush Control Room" />

            <div className="space-y-8">
                {categories.map((cat) => {
                    const catSkills = skills.filter((s) => s.category === cat);
                    return (
                        <div key={cat} className="space-y-3">
                            <div className="flex items-center justify-between border-b border-[#242424] pb-2">
                                <h2 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-[#f4f4f5] uppercase">
                                    <Cpu size={14} className="text-[#8e8e93]" />
                                    <span>{cat}</span>
                                </h2>
                                <span className="font-mono text-[11px] text-[#777777]">
                                    {catSkills.length} Technologies
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                                {catSkills.map((skill) => (
                                    <div
                                        key={skill.id}
                                        className="flex flex-col justify-between space-y-2 rounded-lg border border-[#242424] bg-[#111111] p-4 transition-all hover:border-[#333333]"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-sm font-medium text-[#f4f4f5]">
                                                    {skill.name}
                                                </span>
                                                {skill.is_featured && (
                                                    <Star
                                                        size={11}
                                                        className="fill-amber-400 text-amber-400"
                                                    />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <PublishStatusControl
                                                    type="skill"
                                                    id={skill.id}
                                                    status={
                                                        (skill as any)
                                                            .publish_status
                                                    }
                                                    isPublishedFallback={true}
                                                />
                                                <button
                                                    onClick={() =>
                                                        openEdit(skill)
                                                    }
                                                    className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-white"
                                                    title="Edit Skill"
                                                >
                                                    <Edit2 size={12} />
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setDeleteSkill(skill)
                                                    }
                                                    className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                                    title="Delete Skill"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        </div>

                                        {skill.proficiency_text && (
                                            <p className="font-mono text-[11px] leading-relaxed text-[#8e8e93]">
                                                {skill.proficiency_text}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add Skill Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Add Technology / Skill"
                subtitle="Register verified competency into technical matrix."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Technology Name"
                        value={addForm.data.name}
                        onChange={(e) =>
                            addForm.setData('name', e.target.value)
                        }
                        placeholder="e.g. Next.js, Redis, GSAP"
                        required
                    />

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

                    <FormInput
                        label="Proficiency Notes / Architectural Scope"
                        value={addForm.data.proficiency_text}
                        onChange={(e) =>
                            addForm.setData('proficiency_text', e.target.value)
                        }
                        placeholder="e.g. App Router, SSR, Middleware Architecture"
                    />

                    <FormCheckbox
                        label="Featured Skill"
                        description="Expose on homepage technical matrix."
                        checked={addForm.data.is_featured}
                        onChange={(e) =>
                            addForm.setData('is_featured', e.target.checked)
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
                            Save Skill
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Skill Modal */}
            <Modal
                isOpen={!!editSkill}
                onClose={() => setEditSkill(null)}
                title="Edit Technology"
                subtitle="Modify skill classification or competency scope."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Technology Name"
                        value={editForm.data.name}
                        onChange={(e) =>
                            editForm.setData('name', e.target.value)
                        }
                        required
                    />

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

                    <FormInput
                        label="Proficiency Scope"
                        value={editForm.data.proficiency_text}
                        onChange={(e) =>
                            editForm.setData('proficiency_text', e.target.value)
                        }
                    />

                    <FormCheckbox
                        label="Featured"
                        checked={editForm.data.is_featured}
                        onChange={(e) =>
                            editForm.setData('is_featured', e.target.checked)
                        }
                    />

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditSkill(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Skill
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteSkill}
                onClose={() => setDeleteSkill(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Skill"
                message={`Are you sure you want to remove [${deleteSkill?.name}] from the technical arsenal?`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
