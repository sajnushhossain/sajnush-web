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
import { Plus, Edit2, Trash2, Aperture } from 'lucide-react';

interface EquipmentItem {
    id: number;
    name: string;
    category: string;
    specs: string | null;
    focal_aperture: string | null;
    condition: string | null;
    in_kit: boolean;
    sort_order: number;
}

interface EquipmentProps {
    equipment: EquipmentItem[];
    categories: string[];
}

export default function Equipment({ equipment, categories }: EquipmentProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editItem, setEditItem] = useState<EquipmentItem | null>(null);
    const [deleteItem, setDeleteItem] = useState<EquipmentItem | null>(null);

    const addForm = useForm({
        name: '',
        category: categories[0] || 'Camera Body',
        specs: '',
        focal_aperture: '',
        condition: 'Mint',
        in_kit: true,
    });

    const editForm = useForm({
        name: '',
        category: '',
        specs: '',
        focal_aperture: '',
        condition: '',
        in_kit: true,
    });

    const deleteForm = useForm();

    const openEdit = (item: EquipmentItem) => {
        setEditItem(item);
        editForm.setData({
            name: item.name,
            category: item.category,
            specs: item.specs || '',
            focal_aperture: item.focal_aperture || '',
            condition: item.condition || 'Mint',
            in_kit: item.in_kit,
        });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/admin/equipment', {
            onSuccess: () => {
                setIsAddOpen(false);
                addForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editItem) return;
        editForm.put(`/admin/equipment/${editItem.id}`, {
            onSuccess: () => setEditItem(null),
        });
    };

    const handleDeleteConfirm = () => {
        if (!deleteItem) return;
        deleteForm.delete(`/admin/equipment/${deleteItem.id}`, {
            onSuccess: () => setDeleteItem(null),
        });
    };

    const allCategories = Array.from(
        new Set([
            ...categories,
            ...equipment.map((eq) => eq.category).filter(Boolean),
        ]),
    );

    return (
        <ControlRoomLayout
            title="Equipment Setups & Field Notes"
            subtitle={`Managing ${equipment.length} curated setups and optical gear entries displayed on the public portfolio.`}
            actions={
                <Button
                    variant="primary"
                    onClick={() => setIsAddOpen(true)}
                    icon={<Plus size={14} />}
                >
                    Add Setup / Gear
                </Button>
            }
        >
            <Head title="Equipment — Sajnush Control Room" />

            <div className="space-y-6">
                {allCategories.map((cat) => {
                    const items = equipment.filter((eq) => eq.category === cat);
                    if (items.length === 0) return null;

                    return (
                        <div key={cat} className="space-y-3">
                            <div className="flex items-center justify-between border-b border-[#242424] pb-2">
                                <h2 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-[#f4f4f5] uppercase">
                                    <Aperture
                                        size={14}
                                        className="text-[#8e8e93]"
                                    />
                                    <span>{cat}</span>
                                </h2>
                                <span className="font-mono text-[11px] text-[#777777]">
                                    {items.length} Units
                                </span>
                            </div>

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-start justify-between rounded-lg border border-[#242424] bg-[#111111] p-4 transition-all hover:border-[#333333]"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-mono text-sm font-medium text-[#f4f4f5]">
                                                    {item.name}
                                                </h3>
                                                {item.in_kit && (
                                                    <span className="rounded border border-emerald-900/60 bg-emerald-950/40 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
                                                        Active Kit
                                                    </span>
                                                )}
                                            </div>
                                            {item.focal_aperture && (
                                                <div className="font-mono text-[11px] text-[#8e8e93]">
                                                    {item.focal_aperture}
                                                </div>
                                            )}
                                            {item.specs && (
                                                <p className="mt-1 font-mono text-[11px] text-[#666666]">
                                                    {item.specs}
                                                </p>
                                            )}
                                        </div>

                                        <div className="ml-3 flex shrink-0 items-center gap-1.5">
                                            <button
                                                onClick={() => openEdit(item)}
                                                className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:bg-[#222222] hover:text-white"
                                                title="Edit Equipment"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setDeleteItem(item)
                                                }
                                                className="rounded border border-[#262626] bg-[#171717] p-1 text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-rose-950/60 hover:text-rose-400"
                                                title="Delete Equipment"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add Equipment Modal */}
            <Modal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                title="Register Field Gear"
                subtitle="Add an authentic optical body, prime glass, or lighting gear."
            >
                <form onSubmit={handleAddSubmit} className="space-y-4">
                    <FormInput
                        label="Equipment Name"
                        value={addForm.data.name}
                        onChange={(e) =>
                            addForm.setData('name', e.target.value)
                        }
                        placeholder="e.g. Sony FE 50mm F1.2 GM"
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
                        <FormInput
                            label="Condition"
                            value={addForm.data.condition}
                            onChange={(e) =>
                                addForm.setData('condition', e.target.value)
                            }
                            placeholder="Mint / Excellent"
                        />
                    </div>

                    <FormInput
                        label="Focal Length / Aperture / Key Metric"
                        value={addForm.data.focal_aperture}
                        onChange={(e) =>
                            addForm.setData('focal_aperture', e.target.value)
                        }
                        placeholder="e.g. 50mm f/1.2 or 33MP Full-Frame"
                    />

                    <FormInput
                        label="Technical Specifications & Optics"
                        value={addForm.data.specs}
                        onChange={(e) =>
                            addForm.setData('specs', e.target.value)
                        }
                        placeholder="XA glass elements, Nano AR Coating II, Dual XD Linear Motors..."
                    />

                    <FormCheckbox
                        label="Active in Primary Kit"
                        checked={addForm.data.in_kit}
                        onChange={(e) =>
                            addForm.setData('in_kit', e.target.checked)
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
                            Save Gear
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Equipment Modal */}
            <Modal
                isOpen={!!editItem}
                onClose={() => setEditItem(null)}
                title="Edit Gear Specification"
                subtitle="Modify lens specifications, condition, or deployment status."
            >
                <form onSubmit={handleEditSubmit} className="space-y-4">
                    <FormInput
                        label="Equipment Name"
                        value={editForm.data.name}
                        onChange={(e) =>
                            editForm.setData('name', e.target.value)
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
                        <FormInput
                            label="Condition"
                            value={editForm.data.condition}
                            onChange={(e) =>
                                editForm.setData('condition', e.target.value)
                            }
                        />
                    </div>

                    <FormInput
                        label="Focal / Aperture"
                        value={editForm.data.focal_aperture}
                        onChange={(e) =>
                            editForm.setData('focal_aperture', e.target.value)
                        }
                    />

                    <FormInput
                        label="Specs"
                        value={editForm.data.specs}
                        onChange={(e) =>
                            editForm.setData('specs', e.target.value)
                        }
                    />

                    <FormCheckbox
                        label="In Primary Kit"
                        checked={editForm.data.in_kit}
                        onChange={(e) =>
                            editForm.setData('in_kit', e.target.checked)
                        }
                    />

                    <div className="flex justify-end gap-3 border-t border-[#242424] pt-4">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setEditItem(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={editForm.processing}
                        >
                            Update Gear
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Confirm Delete Dialog */}
            <ConfirmDialog
                isOpen={!!deleteItem}
                onClose={() => setDeleteItem(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Equipment"
                message={`Are you sure you want to remove [${deleteItem?.name}] from the gear manifest?`}
                loading={deleteForm.processing}
            />
        </ControlRoomLayout>
    );
}
