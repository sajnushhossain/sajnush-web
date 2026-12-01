import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { History, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

interface RevisionItem {
    id: number;
    content_type: string;
    content_id: number | null;
    title: string;
    action: string;
    snapshot: Record<string, any>;
    user_name: string | null;
    created_at: string;
}

interface RevisionsProps {
    revisions: RevisionItem[];
    activeType: string;
    counts: Record<string, number>;
}

export default function Revisions({
    revisions,
    activeType,
    counts,
}: RevisionsProps) {
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [restoreTarget, setRestoreTarget] = useState<RevisionItem | null>(
        null,
    );
    const restoreForm = useForm();

    const filterTypes = [
        { key: 'all', label: 'All Revisions' },
        { key: 'project', label: `Projects (${counts.project || 0})` },
        { key: 'collection', label: `Collections (${counts.collection || 0})` },
        { key: 'homepage', label: `Homepage & 3D (${counts.homepage || 0})` },
        {
            key: 'secret_archive',
            label: `Secret Room (${counts.secret_archive || 0})`,
        },
    ];

    const handleFilter = (type: string) => {
        router.get('/admin/revisions', type === 'all' ? {} : { type }, {
            preserveState: true,
        });
    };

    const handleConfirmRestore = () => {
        if (!restoreTarget) return;
        restoreForm.post(`/admin/revisions/${restoreTarget.id}/restore`, {
            preserveScroll: true,
            onSuccess: () => setRestoreTarget(null),
        });
    };

    return (
        <ControlRoomLayout
            title="Content Revision History"
            subtitle="Inspect automatic pre-save snapshots and safely roll back projects, collections, homepage scenes, and 3D configs."
        >
            <Head title="Revision History — Sajnush Control Room" />

            <div className="space-y-6">
                {/* Filter Strip */}
                <div className="flex flex-wrap gap-2">
                    {filterTypes.map((ft) => (
                        <button
                            key={ft.key}
                            type="button"
                            onClick={() => handleFilter(ft.key)}
                            className={`rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
                                activeType === ft.key
                                    ? 'border-[#f4f4f5] bg-[#f4f4f5] font-semibold text-[#080808]'
                                    : 'border-[#242424] bg-[#111111] text-[#8e8e93] hover:border-[#3a3a3a] hover:text-white'
                            }`}
                        >
                            {ft.label}
                        </button>
                    ))}
                </div>

                {/* Revisions List */}
                {revisions.length === 0 ? (
                    <div className="space-y-2 rounded-lg border border-[#242424] bg-[#111111] p-10 text-center">
                        <History size={24} className="mx-auto text-[#555555]" />
                        <p className="font-mono text-xs text-[#8e8e93]">
                            No revision snapshots recorded for this category
                            yet.
                        </p>
                        <p className="font-mono text-[11px] text-[#666666]">
                            Snapshots are captured automatically whenever you
                            edit a project, collection, or homepage scene
                            configuration.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {revisions.map((rev) => {
                            const isExpanded = expandedId === rev.id;
                            return (
                                <div
                                    key={rev.id}
                                    className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-4 sm:p-5"
                                >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                                                <span className="rounded border border-[#2c2c2c] bg-[#181818] px-2 py-0.5 text-[#d4d4d8]">
                                                    {rev.content_type}
                                                </span>
                                                <span className="text-[#8e8e93]">
                                                    REV #{rev.id}
                                                </span>
                                                <span className="text-[#666666]">
                                                    ·
                                                </span>
                                                <span className="text-[#8e8e93]">
                                                    {rev.action}
                                                </span>
                                                <span className="text-[#666666]">
                                                    ·
                                                </span>
                                                <span className="text-[#777777]">
                                                    {new Date(
                                                        rev.created_at,
                                                    ).toLocaleString()}
                                                </span>
                                            </div>
                                            <h3 className="font-mono text-sm font-medium wrap-break-word text-[#f4f4f5]">
                                                {rev.title}
                                            </h3>
                                            {rev.user_name && (
                                                <p className="font-mono text-[11px] text-[#666666]">
                                                    Captured by {rev.user_name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedId(
                                                        isExpanded
                                                            ? null
                                                            : rev.id,
                                                    )
                                                }
                                                className="inline-flex items-center gap-1.5 rounded border border-[#282828] bg-[#161616] px-3 py-1.5 font-mono text-[11px] text-[#a1a1aa] hover:bg-[#1f1f1f] hover:text-white"
                                            >
                                                {isExpanded ? (
                                                    <ChevronUp size={12} />
                                                ) : (
                                                    <ChevronDown size={12} />
                                                )}
                                                <span>
                                                    {isExpanded
                                                        ? 'Hide Snapshot'
                                                        : 'Inspect JSON'}
                                                </span>
                                            </button>
                                            {[
                                                'project',
                                                'collection',
                                                'homepage',
                                            ].includes(rev.content_type) && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setRestoreTarget(rev)
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded border border-[#3a3a3a] bg-[#1b1b1b] px-3 py-1.5 font-mono text-[11px] text-[#f4f4f5] hover:bg-[#262626]"
                                                >
                                                    <RotateCcw size={12} />
                                                    <span>Restore</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {isExpanded && (
                                        <pre className="max-h-72 overflow-x-auto rounded border border-[#1f1f1f] bg-[#0a0a0a] p-3.5 font-mono text-[11px] text-[#a1a1aa]">
                                            {JSON.stringify(
                                                rev.snapshot,
                                                null,
                                                2,
                                            )}
                                        </pre>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <ConfirmDialog
                isOpen={!!restoreTarget}
                onClose={() => setRestoreTarget(null)}
                onConfirm={handleConfirmRestore}
                title="Restore Content Revision"
                message={`Restore [${restoreTarget?.title}] to Revision #${restoreTarget?.id}? Your current live state will automatically be saved as a pre-restore snapshot first.`}
                confirmText="Restore Snapshot"
                loading={restoreForm.processing}
            />
        </ControlRoomLayout>
    );
}
