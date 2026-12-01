import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';

interface AdminDashboardProps {
    admin: {
        name: string;
        email: string;
        role: string;
        verified_at: string | null;
    };
    system: {
        environment: string;
        php_version: string;
        laravel_version: string;
        database_driver: string;
        session_secure: boolean;
        session_httponly: boolean;
        migrated_images_count: number;
        collections_count: number;
        projects_count: number;
        dossier_pages_count: number;
        admin_count: number;
    };
}

export default function AdminDashboard({ admin, system }: AdminDashboardProps) {
    const { post: postLogout, processing: loggingOut } = useForm({});
    const [crudStatus, setCrudStatus] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<
        'overview' | 'projects' | 'security'
    >('overview');

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        postLogout('/admin/logout');
    };

    const handleTestCrud = async (
        action: 'list' | 'create' | 'update' | 'delete',
    ) => {
        try {
            setCrudStatus(`Executing ${action.toUpperCase()} operation...`);
            let res;
            if (action === 'list') {
                res = await fetch('/admin/projects', {
                    credentials: 'same-origin',
                });
            } else if (action === 'create') {
                res = await fetch('/admin/projects', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        title: 'Interactive Spatial Audio Lab',
                        category: 'Sound Architecture',
                    }),
                });
            } else if (action === 'update') {
                res = await fetch('/admin/projects/e-commerce-platform', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        title: 'E-Commerce Platform (Verified Production)',
                    }),
                });
            } else {
                res = await fetch('/admin/projects/temp-resource', {
                    method: 'DELETE',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    credentials: 'same-origin',
                });
            }

            const data = await res.json();
            setCrudStatus(
                `[Status ${res.status}] ${data.message || JSON.stringify(data)}`,
            );
        } catch (err) {
            setCrudStatus(`Error: ${(err as Error).message}`);
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#050505] text-[#f3f4f6] selection:bg-[#222428] selection:text-[#f3f4f6]">
            <Head title="Administrative Control Plane — Sajnush" />

            {/* Top Navigation */}
            <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#14161b] bg-[#07080a]/80 px-6 py-4 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <Link
                        href="/"
                        className="flex items-center gap-2 font-mono text-xs tracking-[0.25em] text-[#9ca3af] uppercase transition-colors hover:text-white"
                    >
                        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500"></span>
                        <span>AYESHA.SH // PORTFOLIO ADMIN</span>
                    </Link>
                    <span className="font-mono text-[11px] text-[#4b5563]">
                        |
                    </span>
                    <span className="rounded border border-[#1e222b] bg-[#12141a] px-2 py-0.5 font-mono text-[11px] text-[#9ca3af]">
                        {admin.role}
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden text-right sm:block">
                        <div className="font-mono text-xs text-[#f3f4f6]">
                            {admin.name}
                        </div>
                        <div className="font-mono text-[10px] text-[#6b7280]">
                            {admin.email}
                        </div>
                    </div>

                    <form onSubmit={handleLogout}>
                        <button
                            type="submit"
                            disabled={loggingOut}
                            className="rounded border border-[#232733] bg-[#14161f] px-3 py-1.5 font-mono text-xs tracking-wider text-[#f3f4f6] uppercase transition-colors hover:bg-[#1f2330]"
                        >
                            {loggingOut ? 'Terminating...' : 'Sign Out'}
                        </button>
                    </form>
                </div>
            </header>

            {/* Subheader / Tabs */}
            <div className="flex items-center justify-between border-b border-[#14161b] bg-[#090a0d] px-6 py-2">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`border-b-2 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                            activeTab === 'overview'
                                ? 'border-[#c8cbcf] font-medium text-white'
                                : 'border-transparent text-[#6b7280] hover:text-[#9ca3af]'
                        }`}
                    >
                        01. System Telemetry
                    </button>
                    <button
                        onClick={() => setActiveTab('projects')}
                        className={`border-b-2 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                            activeTab === 'projects'
                                ? 'border-[#c8cbcf] font-medium text-white'
                                : 'border-transparent text-[#6b7280] hover:text-[#9ca3af]'
                        }`}
                    >
                        02. Project & Asset Registry
                    </button>
                    <button
                        onClick={() => setActiveTab('security')}
                        className={`border-b-2 py-2 font-mono text-xs tracking-wider uppercase transition-colors ${
                            activeTab === 'security'
                                ? 'border-[#c8cbcf] font-medium text-white'
                                : 'border-transparent text-[#6b7280] hover:text-[#9ca3af]'
                        }`}
                    >
                        03. Authorization & CRUD Verification
                    </button>
                </div>

                <div className="font-mono text-[11px] text-[#6b7280]">
                    ENV:{' '}
                    <span className="text-emerald-400 uppercase">
                        {system.environment}
                    </span>
                </div>
            </div>

            {/* Dashboard Content */}
            <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 p-6 md:p-8">
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Telemetry Stat Grid */}
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            <div className="rounded-lg border border-[#161820] bg-[#090a0e] p-5">
                                <div className="font-mono text-[10px] tracking-widest text-[#6b7280] uppercase">
                                    Photographic Assets
                                </div>
                                <div className="mt-2 text-2xl font-light text-[#f3f4f6]">
                                    {system.migrated_images_count}
                                </div>
                                <div className="mt-1 font-mono text-[11px] text-emerald-400">
                                    100% Migrated & Verified
                                </div>
                            </div>

                            <div className="rounded-lg border border-[#161820] bg-[#090a0e] p-5">
                                <div className="font-mono text-[10px] tracking-widest text-[#6b7280] uppercase">
                                    Flagship Showcases
                                </div>
                                <div className="mt-2 text-2xl font-light text-[#f3f4f6]">
                                    {system.projects_count} Projects
                                </div>
                                <div className="mt-1 font-mono text-[11px] text-[#9ca3af]">
                                    3 Development + 1 Archive
                                </div>
                            </div>

                            <div className="rounded-lg border border-[#161820] bg-[#090a0e] p-5">
                                <div className="font-mono text-[10px] tracking-widest text-[#6b7280] uppercase">
                                    Dossier Flipbook Pages
                                </div>
                                <div className="mt-2 text-2xl font-light text-[#f3f4f6]">
                                    {system.dossier_pages_count} Pages
                                </div>
                                <div className="mt-1 font-mono text-[11px] text-[#9ca3af]">
                                    Full Monograph Scanned
                                </div>
                            </div>

                            <div className="rounded-lg border border-[#161820] bg-[#090a0e] p-5">
                                <div className="font-mono text-[10px] tracking-widest text-[#6b7280] uppercase">
                                    Active Administrators
                                </div>
                                <div className="mt-2 text-2xl font-light text-[#f3f4f6]">
                                    {system.admin_count}
                                </div>
                                <div className="mt-1 font-mono text-[11px] text-emerald-400">
                                    CLI Provisioned Only
                                </div>
                            </div>
                        </div>

                        {/* Runtime Specification Card */}
                        <div className="space-y-4 rounded-lg border border-[#161820] bg-[#090a0e] p-6">
                            <h2 className="flex items-center justify-between font-mono text-sm tracking-wider text-[#9ca3af] uppercase">
                                <span>Core Runtime Stack Specifications</span>
                                <span className="text-[10px] text-[#6b7280]">
                                    Laravel Herd // PHP 8.4
                                </span>
                            </h2>

                            <div className="grid grid-cols-1 gap-4 font-mono text-xs sm:grid-cols-2 md:grid-cols-3">
                                <div className="rounded border border-[#1b1e28] bg-[#0d0f14] p-3">
                                    <span className="text-[#6b7280]">
                                        PHP Version:
                                    </span>
                                    <span className="ml-2 text-[#f3f4f6]">
                                        {system.php_version}
                                    </span>
                                </div>
                                <div className="rounded border border-[#1b1e28] bg-[#0d0f14] p-3">
                                    <span className="text-[#6b7280]">
                                        Laravel Version:
                                    </span>
                                    <span className="ml-2 text-[#f3f4f6]">
                                        {system.laravel_version}
                                    </span>
                                </div>
                                <div className="rounded border border-[#1b1e28] bg-[#0d0f14] p-3">
                                    <span className="text-[#6b7280]">
                                        Database Driver:
                                    </span>
                                    <span className="ml-2 text-[#f3f4f6] uppercase">
                                        {system.database_driver}
                                    </span>
                                </div>
                                <div className="rounded border border-[#1b1e28] bg-[#0d0f14] p-3">
                                    <span className="text-[#6b7280]">
                                        Session HttpOnly:
                                    </span>
                                    <span className="ml-2 font-semibold text-emerald-400">
                                        {system.session_httponly
                                            ? 'ENFORCED'
                                            : 'OFF'}
                                    </span>
                                </div>
                                <div className="rounded border border-[#1b1e28] bg-[#0d0f14] p-3">
                                    <span className="text-[#6b7280]">
                                        Public Registration:
                                    </span>
                                    <span className="ml-2 font-semibold text-rose-400">
                                        DISABLED (404)
                                    </span>
                                </div>
                                <div className="rounded border border-[#1b1e28] bg-[#0d0f14] p-3">
                                    <span className="text-[#6b7280]">
                                        Rate Limiter:
                                    </span>
                                    <span className="ml-2 font-semibold text-emerald-400">
                                        5 Attempts / Min
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'projects' && (
                    <div className="space-y-6">
                        <div className="space-y-4 rounded-lg border border-[#161820] bg-[#090a0e] p-6">
                            <h2 className="font-mono text-sm tracking-wider text-[#9ca3af] uppercase">
                                Flagship Engineering Projects (Phase 1
                                Inventory)
                            </h2>
                            <div className="space-y-3 font-mono text-xs">
                                <div className="flex items-center justify-between rounded border border-[#1b1e28] bg-[#0d0f14] p-4">
                                    <div>
                                        <div className="font-medium text-white">
                                            01. E-Commerce Platform
                                        </div>
                                        <div className="mt-1 text-[11px] text-[#6b7280]">
                                            React 19 &middot; Stripe API
                                            &middot; Tailwind CSS 4 &middot;
                                            Optimistic Cart Engine
                                        </div>
                                    </div>
                                    <span className="rounded border border-emerald-800/40 bg-emerald-950/40 px-2.5 py-1 text-[10px] text-emerald-400">
                                        VERIFIED
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded border border-[#1b1e28] bg-[#0d0f14] p-4">
                                    <div>
                                        <div className="font-medium text-white">
                                            02. Enterprise Admin Dashboard
                                        </div>
                                        <div className="mt-1 text-[11px] text-[#6b7280]">
                                            React &middot; Laravel 13 &middot;
                                            Inertia.js &middot; Role-Based
                                            Access Control (RBAC)
                                        </div>
                                    </div>
                                    <span className="rounded border border-emerald-800/40 bg-emerald-950/40 px-2.5 py-1 text-[10px] text-emerald-400">
                                        VERIFIED
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded border border-[#1b1e28] bg-[#0d0f14] p-4">
                                    <div>
                                        <div className="font-medium text-white">
                                            03. Dynamic Editorial CMS
                                        </div>
                                        <div className="mt-1 text-[11px] text-[#6b7280]">
                                            PHP 8.4 &middot; Laravel 13 &middot;
                                            Markdown AST &middot; Server-Side
                                            Rendering
                                        </div>
                                    </div>
                                    <span className="rounded border border-emerald-800/40 bg-emerald-950/40 px-2.5 py-1 text-[10px] text-emerald-400">
                                        VERIFIED
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded border border-[#1b1e28] bg-[#0d0f14] p-4">
                                    <div>
                                        <div className="font-medium text-white">
                                            04. Visual Dossier & Portfolio
                                            Archive
                                        </div>
                                        <div className="mt-1 text-[11px] text-[#6b7280]">
                                            Laravel 13 &middot; Inertia.js
                                            &middot; Three.js &middot; GSAP 3
                                            &middot; 46 High-Res Plates
                                        </div>
                                    </div>
                                    <span className="rounded border border-emerald-800/40 bg-emerald-950/40 px-2.5 py-1 text-[10px] text-emerald-400">
                                        VERIFIED
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'security' && (
                    <div className="space-y-6">
                        <div className="space-y-4 rounded-lg border border-[#161820] bg-[#090a0e] p-6">
                            <h2 className="font-mono text-sm tracking-wider text-[#9ca3af] uppercase">
                                Server-Side Protected CRUD Endpoints
                            </h2>
                            <p className="font-mono text-xs leading-relaxed text-[#9ca3af]">
                                The endpoints below are protected with the
                                `EnsureUserIsAdmin` middleware and Laravel Gate
                                `access-admin`. Unauthenticated requests or
                                non-admin roles receive an immediate 403
                                Forbidden.
                            </p>

                            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                                <button
                                    onClick={() => handleTestCrud('list')}
                                    className="rounded border border-[#222633] bg-[#11131a] px-3 py-2.5 text-left font-mono text-xs hover:bg-[#1a1d27]"
                                >
                                    <span className="text-emerald-400">
                                        GET
                                    </span>{' '}
                                    /admin/projects
                                </button>
                                <button
                                    onClick={() => handleTestCrud('create')}
                                    className="rounded border border-[#222633] bg-[#11131a] px-3 py-2.5 text-left font-mono text-xs hover:bg-[#1a1d27]"
                                >
                                    <span className="text-sky-400">POST</span>{' '}
                                    /admin/projects
                                </button>
                                <button
                                    onClick={() => handleTestCrud('update')}
                                    className="rounded border border-[#222633] bg-[#11131a] px-3 py-2.5 text-left font-mono text-xs hover:bg-[#1a1d27]"
                                >
                                    <span className="text-amber-400">PUT</span>{' '}
                                    /admin/projects/:id
                                </button>
                                <button
                                    onClick={() => handleTestCrud('delete')}
                                    className="rounded border border-[#222633] bg-[#11131a] px-3 py-2.5 text-left font-mono text-xs hover:bg-[#1a1d27]"
                                >
                                    <span className="text-rose-400">
                                        DELETE
                                    </span>{' '}
                                    /admin/projects/:id
                                </button>
                            </div>

                            {crudStatus && (
                                <div className="mt-4 rounded border border-[#1e2433] bg-[#0a0d12] p-4 font-mono text-xs wrap-break-word text-[#c8cbcf]">
                                    {crudStatus}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="flex items-center justify-between border-t border-[#14161b] px-6 py-4 font-mono text-[11px] text-[#6b7280]">
                <div>AYESHA.SH &mdash; Private Administration Engine</div>
                <Link
                    href="/"
                    className="transition-colors hover:text-[#9ca3af]"
                >
                    Public Experience &rarr;
                </Link>
            </footer>
        </div>
    );
}
