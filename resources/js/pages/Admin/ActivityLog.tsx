import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Activity, Search } from 'lucide-react';

interface ActivityEntry {
    id: number;
    user_name: string | null;
    action: string;
    item_type: string | null;
    item_title: string | null;
    details: string | null;
    ip_address: string | null;
    created_at: string;
}

interface ActivityLogProps {
    logs: {
        data: ActivityEntry[];
        total: number;
        links?: Array<{ url: string | null; label: string; active: boolean }>;
    };
    itemTypes: string[];
    filters?: {
        search?: string;
        category?: string;
        item_type?: string;
    };
}

export default function ActivityLogPage({
    logs,
    itemTypes,
    filters,
}: ActivityLogProps) {
    const [search, setSearch] = useState(filters?.search || '');
    const [category, setCategory] = useState(filters?.category || '');
    const [itemType, setItemType] = useState(filters?.item_type || '');

    const applyFilters = (next: {
        search?: string;
        category?: string;
        item_type?: string;
    }) => {
        router.get('/admin/activity', next, {
            preserveState: true,
            replace: true,
        });
    };

    const badgeColor = (action: string) => {
        const lower = action.toLowerCase();
        if (lower.includes('delete') || lower.includes('removed')) {
            return 'bg-rose-950/40 text-rose-300 border-rose-900/60';
        }
        if (lower.includes('unpublish') || lower.includes('draft')) {
            return 'bg-amber-950/40 text-amber-300 border-amber-900/60';
        }
        if (
            lower.includes('publish') ||
            lower.includes('created') ||
            lower.includes('added')
        ) {
            return 'bg-emerald-950/40 text-emerald-300 border-emerald-900/60';
        }
        return 'bg-[#1a1a1a] text-[#d4d4d8] border-[#2c2c2c]';
    };

    return (
        <ControlRoomLayout
            title="Administrative Activity Log"
            subtitle={`Audit trail recording ${logs.total} content creation, update, publish, unpublish, and deletion events.`}
        >
            <Head title="Activity Log — Sajnush Control Room" />

            {/* Filters */}
            <div className="flex flex-col gap-3 rounded-lg border border-[#242424] bg-[#111111] p-4 md:flex-row">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilters({ search, category, item_type: itemType });
                    }}
                    className="relative flex-1"
                >
                    <Search
                        size={14}
                        className="absolute top-1/2 left-3 -translate-y-1/2 text-[#666666]"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Filter logs by action, entity title, details, or user..."
                        className="w-full rounded border border-[#262626] bg-[#171717] py-2 pr-3 pl-9 font-mono text-xs text-[#f4f4f5] placeholder-[#555555] outline-none"
                    />
                </form>

                <select
                    aria-label="Filter by action category"
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        applyFilters({
                            search,
                            category: e.target.value,
                            item_type: itemType,
                        });
                    }}
                    className="rounded border border-[#262626] bg-[#171717] px-3 py-2 font-mono text-xs text-[#f4f4f5] outline-none"
                >
                    <option value="">All Actions</option>
                    <option value="created">Created / Uploaded</option>
                    <option value="updated">Updated / Reordered</option>
                    <option value="published">Published</option>
                    <option value="unpublished">Unpublished / Draft</option>
                    <option value="deleted">Deleted</option>
                </select>

                <select
                    aria-label="Filter by entity type"
                    value={itemType}
                    onChange={(e) => {
                        setItemType(e.target.value);
                        applyFilters({
                            search,
                            category,
                            item_type: e.target.value,
                        });
                    }}
                    className="rounded border border-[#262626] bg-[#171717] px-3 py-2 font-mono text-xs text-[#f4f4f5] outline-none"
                >
                    <option value="">All Entities</option>
                    {itemTypes.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>
            </div>

            {/* Activity Entries */}
            <div className="divide-y divide-[#1d1d1d] rounded-lg border border-[#242424] bg-[#111111]">
                {logs.data.length === 0 ? (
                    <div className="space-y-2 p-10 text-center font-mono">
                        <Activity
                            size={24}
                            className="mx-auto text-[#555555]"
                        />
                        <p className="text-xs text-[#a1a1aa]">
                            No matching activity events found.
                        </p>
                    </div>
                ) : (
                    logs.data.map((entry) => (
                        <div
                            key={entry.id}
                            className="flex flex-col justify-between gap-3 p-4 font-mono text-xs sm:flex-row sm:items-center"
                        >
                            <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`rounded border px-2 py-0.5 text-[10px] ${badgeColor(
                                            entry.action,
                                        )}`}
                                    >
                                        {entry.action}
                                    </span>
                                    {entry.item_type && (
                                        <span className="rounded border border-[#282828] bg-[#1a1a1a] px-1.5 py-0.5 text-[9px] text-[#8e8e93] uppercase">
                                            {entry.item_type}
                                        </span>
                                    )}
                                    <span className="truncate font-medium text-[#f4f4f5]">
                                        {entry.item_title || 'System Action'}
                                    </span>
                                </div>
                                {entry.details && (
                                    <div className="text-[11px] text-[#8e8e93]">
                                        {entry.details}
                                    </div>
                                )}
                            </div>
                            <div className="shrink-0 space-y-0.5 text-[10px] text-[#666666] sm:text-right">
                                <div>{entry.user_name || 'Administrator'}</div>
                                <div>
                                    {new Date(
                                        entry.created_at,
                                    ).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Pagination */}
            {logs.links && logs.links.length > 3 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                    {logs.links.map((link, idx) =>
                        link.url ? (
                            <Link
                                key={idx}
                                href={link.url}
                                preserveScroll
                                className={`rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
                                    link.active
                                        ? 'border-transparent bg-[#f4f4f5] font-medium text-[#080808]'
                                        : 'border-[#242424] bg-[#111111] text-[#8e8e93] hover:text-white'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={idx}
                                className="rounded border border-[#1a1a1a] px-3 py-1.5 font-mono text-xs text-[#444444]"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </div>
            )}
        </ControlRoomLayout>
    );
}
