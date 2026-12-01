import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Search as SearchIcon, Eye, ArrowUpRight } from 'lucide-react';

interface SearchResultItem {
    id: number;
    type: string;
    title: string;
    subtitle?: string;
    status: string;
    thumbnail?: string | null;
    admin_url: string;
    preview_url?: string | null;
}

interface SearchPageProps {
    query: string;
    type: string;
    total: number;
    results: Record<string, SearchResultItem[]>;
}

const GROUPS = [
    { key: 'photographs', label: 'Photographs' },
    { key: 'collections', label: 'Collections' },
    { key: 'projects', label: 'Projects' },
    { key: 'skills', label: 'Skills' },
    { key: 'services', label: 'Services' },
    { key: 'testimonials', label: 'Testimonials' },
];

export default function AdminSearch({
    query,
    type,
    total,
    results,
}: SearchPageProps) {
    const [q, setQ] = useState(query || '');
    const [activeType, setActiveType] = useState(type || 'all');

    const executeSearch = (nextQ: string, nextType: string) => {
        router.get(
            '/admin/search',
            { q: nextQ, type: nextType },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        executeSearch(q, activeType);
    };

    return (
        <ControlRoomLayout
            title="Global Content Search"
            subtitle="Search across photographs, collections, projects, skills, services, and testimonials."
        >
            <Head title="Global Search — Sajnush Control Room" />

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-5"
            >
                <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <SearchIcon
                            size={15}
                            className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[#666666]"
                        />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search by title, slug, camera, technology, author, or description..."
                            className="w-full rounded border border-[#262626] bg-[#171717] py-2.5 pr-4 pl-10 font-mono text-xs text-[#f4f4f5] placeholder-[#555555] outline-none focus:border-[#444444]"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded bg-[#f4f4f5] px-5 py-2.5 font-mono text-xs font-medium tracking-wider text-[#080808] uppercase transition-colors hover:bg-white"
                    >
                        Search
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveType('all');
                            executeSearch(q, 'all');
                        }}
                        className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                            activeType === 'all'
                                ? 'border-transparent bg-[#f4f4f5] font-medium text-[#080808]'
                                : 'border-[#262626] bg-[#171717] text-[#8e8e93] hover:text-white'
                        }`}
                    >
                        All ({total})
                    </button>
                    {GROUPS.map((g) => {
                        const count = (results?.[g.key] || []).length;
                        return (
                            <button
                                key={g.key}
                                type="button"
                                onClick={() => {
                                    setActiveType(g.key);
                                    executeSearch(q, g.key);
                                }}
                                className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                                    activeType === g.key
                                        ? 'border-transparent bg-[#f4f4f5] font-medium text-[#080808]'
                                        : 'border-[#262626] bg-[#171717] text-[#8e8e93] hover:text-white'
                                }`}
                            >
                                {g.label} ({count})
                            </button>
                        );
                    })}
                </div>
            </form>

            {!query ? (
                <div className="space-y-2 rounded-lg border border-[#242424] bg-[#111111] p-10 text-center">
                    <p className="font-mono text-sm text-[#d4d4d8]">
                        Enter a keyword to search across all 6 CMS content
                        types.
                    </p>
                    <p className="font-mono text-xs text-[#666666]">
                        Tip: You can also press Ctrl+K anywhere inside the
                        Control Room for instant search.
                    </p>
                </div>
            ) : total === 0 ? (
                <div className="space-y-2 rounded-lg border border-[#242424] bg-[#111111] p-10 text-center">
                    <p className="font-mono text-sm text-[#d4d4d8]">
                        No matches found for &ldquo;{query}&rdquo;.
                    </p>
                    <p className="font-mono text-xs text-[#666666]">
                        Try a broader term or switch the category filter back to
                        All.
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {GROUPS.map((group) => {
                        const items = results?.[group.key] || [];
                        if (items.length === 0) return null;

                        return (
                            <div
                                key={group.key}
                                className="space-y-3 rounded-lg border border-[#242424] bg-[#111111] p-5"
                            >
                                <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-2.5">
                                    <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                                        {group.label}
                                    </h2>
                                    <span className="font-mono text-[10px] text-[#777777]">
                                        {items.length} result
                                        {items.length === 1 ? '' : 's'}
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    {items.map((item) => (
                                        <div
                                            key={`${item.type}-${item.id}`}
                                            className="flex flex-col justify-between gap-3 rounded border border-[#242424] bg-[#171717] p-3 sm:flex-row sm:items-center"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                {item.thumbnail && (
                                                    <img
                                                        src={item.thumbnail}
                                                        alt={item.title}
                                                        loading="lazy"
                                                        className="h-10 w-10 shrink-0 rounded border border-[#2a2a2a] object-cover"
                                                    />
                                                )}
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="truncate font-mono text-xs font-medium text-[#f4f4f5]">
                                                            {item.title}
                                                        </span>
                                                        <span
                                                            className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                                                                item.status ===
                                                                'published'
                                                                    ? 'border-emerald-900/60 bg-emerald-950/40 text-emerald-300'
                                                                    : item.status ===
                                                                        'unpublished'
                                                                      ? 'border-amber-900/60 bg-amber-950/40 text-amber-300'
                                                                      : 'border-[#2c2c2c] bg-[#1a1a1a] text-[#8e8e93]'
                                                            }`}
                                                        >
                                                            {item.status}
                                                        </span>
                                                    </div>
                                                    {item.subtitle && (
                                                        <div className="mt-0.5 truncate font-mono text-[11px] text-[#777777]">
                                                            {item.subtitle}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2">
                                                {item.preview_url && (
                                                    <a
                                                        href={item.preview_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="flex items-center gap-1 rounded border border-[#2a2a2a] bg-[#111111] px-2.5 py-1 font-mono text-[11px] text-[#a1a1aa] hover:bg-[#202020] hover:text-white"
                                                    >
                                                        <Eye size={12} />
                                                        <span>Preview</span>
                                                    </a>
                                                )}
                                                <Link
                                                    href={item.admin_url}
                                                    className="flex items-center gap-1 rounded border border-[#2a2a2a] bg-[#111111] px-2.5 py-1 font-mono text-[11px] text-[#f4f4f5] hover:bg-[#202020]"
                                                >
                                                    <span>Manage</span>
                                                    <ArrowUpRight size={12} />
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </ControlRoomLayout>
    );
}
