import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { ControlRoomLayout } from '../../components/admin/ControlRoomLayout';
import { Button } from '../../components/admin/FormControls';
import {
    Download,
    HardDrive,
    ShieldCheck,
    Archive,
    Database,
} from 'lucide-react';

interface BackupsProps {
    inventory: {
        projects: number;
        collections: number;
        photographs: number;
        skills: number;
        services: number;
        equipment: number;
        workflow_steps: number;
        testimonials: number;
        settings: number;
        media_files_count: number;
        media_total_bytes: number;
        database_driver: string;
    };
    snapshots: Array<{
        filename: string;
        size_bytes: number;
        created_at: string;
    }>;
}

const formatBytes = (bytes: number): string => {
    if (!bytes) return '0 B';
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(2)} MB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${bytes} B`;
};

export default function Backups({ inventory, snapshots }: BackupsProps) {
    const snapshotForm = useForm({});

    const handleCreateSnapshot = () => {
        snapshotForm.post('/admin/backups/snapshot', { preserveScroll: true });
    };

    return (
        <ControlRoomLayout
            title="Backup & Data Export"
            subtitle="Export structured JSON portfolio backups, store private snapshots, and follow safe media/database backup procedures."
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        variant="secondary"
                        onClick={handleCreateSnapshot}
                        loading={snapshotForm.processing}
                        icon={<Archive size={14} />}
                    >
                        Save Server Snapshot
                    </Button>
                    <a
                        href="/admin/backups/export-json"
                        className="flex items-center gap-2 rounded bg-[#f4f4f5] px-3.5 py-2 font-mono text-xs font-medium tracking-wider text-[#080808] uppercase transition-colors hover:bg-white"
                    >
                        <Download size={14} />
                        <span>Export JSON Backup</span>
                    </a>
                </div>
            }
        >
            <Head title="Backup & Export — Sajnush Control Room" />

            {/* Export Scope Telemetry */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="space-y-1 rounded-lg border border-[#242424] bg-[#111111] p-4 font-mono">
                    <span className="text-[10px] text-[#777777] uppercase">
                        Projects &amp; Series
                    </span>
                    <div className="text-xl text-[#f4f4f5]">
                        {inventory.projects} / {inventory.collections}
                    </div>
                </div>
                <div className="space-y-1 rounded-lg border border-[#242424] bg-[#111111] p-4 font-mono">
                    <span className="text-[10px] text-[#777777] uppercase">
                        Photographs &amp; EXIF
                    </span>
                    <div className="text-xl text-[#f4f4f5]">
                        {inventory.photographs}
                    </div>
                </div>
                <div className="space-y-1 rounded-lg border border-[#242424] bg-[#111111] p-4 font-mono">
                    <span className="text-[10px] text-[#777777] uppercase">
                        Managed Media Files
                    </span>
                    <div className="text-xl text-[#f4f4f5]">
                        {inventory.media_files_count}{' '}
                        <span className="text-xs text-[#8e8e93]">
                            ({formatBytes(inventory.media_total_bytes)})
                        </span>
                    </div>
                </div>
                <div className="space-y-1 rounded-lg border border-[#242424] bg-[#111111] p-4 font-mono">
                    <span className="text-[10px] text-[#777777] uppercase">
                        Database Engine
                    </span>
                    <div className="text-xl text-emerald-400 uppercase">
                        {inventory.database_driver}
                    </div>
                </div>
            </div>

            {/* Private Snapshots Registry */}
            <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6">
                <div className="flex items-center justify-between border-b border-[#202020] pb-3">
                    <div className="flex items-center gap-2">
                        <HardDrive size={15} className="text-[#8e8e93]" />
                        <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                            Private Server Snapshots
                            (storage/app/private/backups)
                        </h2>
                    </div>
                    <span className="font-mono text-[10px] text-emerald-400">
                        Credentials &amp; Password Hashes Excluded
                    </span>
                </div>

                {snapshots.length === 0 ? (
                    <div className="rounded border border-dashed border-[#242424] bg-[#0d0d0d] p-6 text-center font-mono text-xs text-[#777777]">
                        No server snapshots saved yet. Click &ldquo;Save Server
                        Snapshot&rdquo; above to create one.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {snapshots.map((snap) => (
                            <div
                                key={snap.filename}
                                className="flex flex-col justify-between gap-3 rounded border border-[#242424] bg-[#171717] p-3.5 font-mono text-xs sm:flex-row sm:items-center"
                            >
                                <div>
                                    <div className="font-medium text-[#f4f4f5]">
                                        {snap.filename}
                                    </div>
                                    <div className="text-[10px] text-[#777777]">
                                        Created {snap.created_at} &middot;{' '}
                                        {formatBytes(snap.size_bytes)}
                                    </div>
                                </div>
                                <a
                                    href={`/admin/backups/download/${encodeURIComponent(snap.filename)}`}
                                    className="flex items-center gap-1.5 rounded border border-[#2a2a2a] bg-[#111111] px-3 py-1.5 text-[11px] text-[#f4f4f5] hover:bg-[#222222]"
                                >
                                    <Download size={12} />
                                    <span>Download</span>
                                </a>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Safe Backup Procedure for Uploaded Media & Database */}
            <div className="space-y-4 rounded-lg border border-[#242424] bg-[#111111] p-6">
                <div className="flex items-center gap-2 border-b border-[#202020] pb-3">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    <h2 className="font-mono text-xs font-semibold tracking-wider text-[#f4f4f5] uppercase">
                        Safe Full-System Backup Procedure (Database + Uploaded
                        Media)
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 font-mono text-xs md:grid-cols-3">
                    <div className="space-y-2 rounded border border-[#222222] bg-[#151515] p-4">
                        <div className="flex items-center gap-2 font-semibold text-[#f4f4f5]">
                            <Database size={14} />
                            <span>1. Structured JSON Export</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#8e8e93]">
                            Use &ldquo;Export JSON Backup&rdquo; before major
                            updates. Captures all 14 content tables, separated
                            EXIF metadata, SEO settings, and the full media file
                            manifest with zero secrets included.
                        </p>
                    </div>

                    <div className="space-y-2 rounded border border-[#222222] bg-[#151515] p-4">
                        <div className="flex items-center gap-2 font-semibold text-[#f4f4f5]">
                            <HardDrive size={14} />
                            <span>2. Database Snapshot</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#8e8e93]">
                            Back up{' '}
                            <code className="text-[#d4d4d8]">
                                database/database.sqlite
                            </code>{' '}
                            using SQLite online backup (or{' '}
                            <code className="text-[#d4d4d8]">
                                mysqldump --single-transaction
                            </code>{' '}
                            in production) to an off-site encrypted volume.
                        </p>
                    </div>

                    <div className="space-y-2 rounded border border-[#222222] bg-[#151515] p-4">
                        <div className="flex items-center gap-2 font-semibold text-[#f4f4f5]">
                            <Archive size={14} />
                            <span>3. Uploaded Media Archive</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#8e8e93]">
                            Archive{' '}
                            <code className="text-[#d4d4d8]">
                                storage/app/public/media/originals/
                            </code>{' '}
                            (and optionally{' '}
                            <code className="text-[#d4d4d8]">thumbnails/</code>{' '}
                            + <code className="text-[#d4d4d8]">optimized/</code>
                            ) via rsync or compressed tar to preserve
                            full-resolution masters.
                        </p>
                    </div>
                </div>
            </div>
        </ControlRoomLayout>
    );
}
