import React, { useEffect, useState } from 'react';
import { Link, usePage, useForm, router } from '@inertiajs/react';
import { AdminErrorBoundary } from './AdminErrorBoundary';
import {
    LayoutDashboard,
    Camera,
    Folder,
    Code2,
    Image as ImageIcon,
    Cpu,
    Briefcase,
    User,
    MessageSquareQuote,
    Aperture,
    GitCommit,
    Mail,
    Settings,
    LogOut,
    ExternalLink,
    Menu,
    X,
    ShieldCheck,
    ChevronRight,
    AlertTriangle,
    Search,
    Sparkles,
    Globe,
    Archive,
    Activity,
    KeyRound,
    Eye,
    History,
} from 'lucide-react';

interface ControlRoomLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
}

export const ControlRoomLayout: React.FC<ControlRoomLayoutProps> = ({
    children,
    title,
    subtitle,
    actions,
}) => {
    const { url, props } = usePage<{
        auth?: { user?: { name?: string; email?: string; is_admin?: boolean } };
        flash?: {
            status?: string;
            success?: string;
            error?: string;
            warning?: string;
        };
    }>();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [navigating, setNavigating] = useState(false);
    const [requestError, setRequestError] = useState<string | null>(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchResults, setSearchResults] = useState<{
        total: number;
        results: Record<
            string,
            Array<{
                id: number;
                type: string;
                title: string;
                subtitle?: string;
                status: string;
                admin_url: string;
                preview_url?: string | null;
            }>
        >;
    } | null>(null);
    const { post: postLogout, processing: loggingOut } = useForm();

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setSearchOpen((prev) => !prev);
            } else if (e.key === 'Escape') {
                if (searchOpen) setSearchOpen(false);
                if (mobileOpen) setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [searchOpen, mobileOpen]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    useEffect(() => {
        if (!searchOpen) return;
        const trimmed = searchQuery.trim();
        if (!trimmed) {
            setSearchResults(null);
            return;
        }
        const timer = window.setTimeout(async () => {
            setSearchLoading(true);
            try {
                const res = await fetch(
                    `/admin/search?json=1&q=${encodeURIComponent(trimmed)}`,
                    {
                        headers: {
                            Accept: 'application/json',
                            'X-Requested-With': 'XMLHttpRequest',
                        },
                        credentials: 'same-origin',
                    },
                );
                if (res.ok) {
                    const payload = await res.json();
                    setSearchResults(payload);
                }
            } catch {
                // Keep UI calm on transient search abort
            } finally {
                setSearchLoading(false);
            }
        }, 200);

        return () => window.clearTimeout(timer);
    }, [searchQuery, searchOpen]);

    useEffect(() => {
        const removeStart = router.on('start', () => {
            setNavigating(true);
            setRequestError(null);
        });
        const removeFinish = router.on('finish', () => {
            setNavigating(false);
        });
        const removeHttpException = router.on('httpException', (event) => {
            setNavigating(false);
            const status = (event as any)?.detail?.response?.status;
            if (status && status >= 400) {
                setRequestError(
                    `Request returned HTTP ${status}. Please retry or refresh the Control Room.`,
                );
            } else {
                setRequestError(
                    'The server returned an unexpected response. Please retry.',
                );
            }
        });
        const removeNetworkError = router.on('networkError', () => {
            setNavigating(false);
            setRequestError(
                'Network or server connection interrupted while communicating with the Control Room.',
            );
        });

        return () => {
            removeStart();
            removeFinish();
            removeHttpException();
            removeNetworkError();
        };
    }, []);

    const user = {
        name: props.auth?.user?.name || 'Administrator',
        email: props.auth?.user?.email || '',
        is_admin: props.auth?.user?.is_admin ?? true,
    };

    const flash = props.flash || {};

    const navigation = [
        {
            name: 'Overview',
            href: '/admin',
            icon: LayoutDashboard,
            exact: true,
        },
        { name: 'Global Search', href: '/admin/search', icon: Search },
        { name: 'Homepage Manager', href: '/admin/homepage', icon: Sparkles },
        { name: 'SEO Manager', href: '/admin/seo', icon: Globe },
        { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
        { name: 'Photography', href: '/admin/photography', icon: Camera },
        { name: 'Collections', href: '/admin/collections', icon: Folder },
        { name: 'Development Projects', href: '/admin/projects', icon: Code2 },
        { name: 'Skills & Technologies', href: '/admin/skills', icon: Cpu },
        { name: 'Services', href: '/admin/services', icon: Briefcase },
        { name: 'Profile & Biography', href: '/admin/profile', icon: User },
        {
            name: 'Testimonials',
            href: '/admin/testimonials',
            icon: MessageSquareQuote,
        },
        { name: 'Equipment', href: '/admin/equipment', icon: Aperture },
        { name: 'Creative Workflow', href: '/admin/workflow', icon: GitCommit },
        { name: 'Contact Messages', href: '/admin/messages', icon: Mail },
        { name: 'Activity Log', href: '/admin/activity', icon: Activity },
        { name: 'Revision History', href: '/admin/revisions', icon: History },
        { name: 'Backup & Export', href: '/admin/backups', icon: Archive },
        { name: 'Admin Account', href: '/admin/account', icon: KeyRound },
        { name: 'Website Settings', href: '/admin/settings', icon: Settings },
    ];

    const isActive = (item: (typeof navigation)[0]) => {
        const cleanUrl = (url || '/admin').split('?')[0];
        if (item.exact) {
            return cleanUrl === '/admin' || cleanUrl === '/admin/';
        }
        return cleanUrl.startsWith(item.href);
    };

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        postLogout('/admin/logout');
    };

    return (
        <div className="flex min-h-screen bg-[#080808] font-sans text-[#f4f4f5] selection:bg-[#222222] selection:text-white">
            {/* Global Top Loading Progress Strip */}
            {navigating && (
                <div
                    role="progressbar"
                    aria-label="Loading admin view"
                    className="fixed top-0 right-0 left-0 z-50 h-0.5 overflow-hidden bg-[#1a1a1a]"
                >
                    <div className="h-full w-1/3 animate-pulse bg-[#f4f4f5]" />
                </div>
            )}

            {/* Desktop Fixed Left Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#242424] bg-[#111111] lg:flex">
                {/* Brand Header */}
                <div className="flex h-16 items-center justify-between border-b border-[#242424] px-6">
                    <Link href="/admin" className="flex items-center gap-2.5">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#f4f4f5] uppercase">
                            SAJNUSH // CR
                        </span>
                    </Link>
                    <span className="rounded border border-[#2a2a2a] bg-[#171717] px-1.5 py-0.5 font-mono text-[10px] text-[#8e8e93]">
                        v3.0
                    </span>
                </div>

                {/* Sidebar Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                    <div className="px-3 pb-2 font-mono text-[10px] tracking-widest text-[#555555] uppercase">
                        Control Plane
                    </div>
                    {navigation.map((item) => {
                        const active = isActive(item);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-md px-3 py-2 font-mono text-xs transition-all ${
                                    active
                                        ? 'border border-[#2c2c2c] bg-[#171717] font-medium text-[#f4f4f5] shadow-sm'
                                        : 'text-[#8e8e93] hover:bg-[#141414] hover:text-[#f4f4f5]'
                                }`}
                            >
                                <Icon
                                    size={15}
                                    className={
                                        active
                                            ? 'text-[#f4f4f5]'
                                            : 'text-[#777777]'
                                    }
                                />
                                <span className="truncate">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Sidebar Footer User Info */}
                <div className="border-t border-[#242424] bg-[#0d0d0d] p-4">
                    <div className="mb-3 flex items-center justify-between">
                        <div className="truncate pr-2">
                            <div className="truncate font-mono text-xs font-medium text-[#f4f4f5]">
                                {user.name}
                            </div>
                            <div className="truncate font-mono text-[10px] text-[#8e8e93]">
                                {user.email}
                            </div>
                        </div>
                        <ShieldCheck
                            size={16}
                            className="shrink-0 text-emerald-500"
                        />
                    </div>

                    <div className="flex items-center gap-2 border-t border-[#1c1c1c] pt-2">
                        <a
                            href="/"
                            target="_blank"
                            rel="noreferrer"
                            className="flex flex-1 items-center justify-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2 py-1.5 font-mono text-[11px] text-[#8e8e93] transition-colors hover:bg-[#202020] hover:text-[#f4f4f5]"
                        >
                            <span>Live Site</span>
                            <ExternalLink size={12} />
                        </a>
                        <form onSubmit={handleLogout}>
                            <button
                                type="submit"
                                disabled={loggingOut}
                                title="Sign Out"
                                aria-label="Sign Out"
                                className="flex items-center justify-center rounded border border-[#262626] bg-[#171717] px-2.5 py-1.5 font-mono text-[11px] text-[#8e8e93] transition-colors hover:border-rose-900/40 hover:bg-[#221818] hover:text-rose-400 disabled:opacity-50"
                            >
                                <LogOut size={13} />
                            </button>
                        </form>
                    </div>
                </div>
            </aside>

            {/* Mobile Navigation Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative z-10 flex h-full w-[85vw] max-w-72 flex-col border-r border-[#242424] bg-[#111111] p-4">
                        <div className="flex items-center justify-between border-b border-[#242424] pb-4">
                            <Link
                                href="/admin"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-[#f4f4f5] uppercase"
                            >
                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                                <span>SAJNUSH // CR</span>
                            </Link>
                            <button
                                type="button"
                                aria-label="Close navigation menu"
                                onClick={() => setMobileOpen(false)}
                                className="rounded p-1.5 text-[#8e8e93] hover:bg-[#1a1a1a] hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <nav className="flex-1 space-y-1 overflow-y-auto py-4">
                            {navigation.map((item) => {
                                const active = isActive(item);
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center gap-3 rounded-md px-3 py-2.5 font-mono text-xs transition-colors ${
                                            active
                                                ? 'border border-[#2c2c2c] bg-[#171717] text-white'
                                                : 'text-[#8e8e93] hover:bg-[#151515] hover:text-white'
                                        }`}
                                    >
                                        <Icon size={16} className="shrink-0" />
                                        <span className="truncate">
                                            {item.name}
                                        </span>
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="space-y-3 border-t border-[#242424] pt-4">
                            <div className="flex items-center justify-between">
                                <div className="min-w-0 pr-2">
                                    <div className="truncate font-mono text-xs font-medium text-[#f4f4f5]">
                                        {user.name}
                                    </div>
                                    <div className="truncate font-mono text-[10px] text-[#8e8e93]">
                                        {user.email}
                                    </div>
                                </div>
                                <ShieldCheck
                                    size={15}
                                    className="shrink-0 text-emerald-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2 py-2 font-mono text-[11px] text-[#a1a1aa] hover:text-white"
                                >
                                    <span>Live Site</span>
                                    <ExternalLink size={12} />
                                </a>
                                <form onSubmit={handleLogout}>
                                    <button
                                        type="submit"
                                        disabled={loggingOut}
                                        className="flex w-full items-center justify-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2 py-2 font-mono text-[11px] text-[#8e8e93] hover:text-rose-400 disabled:opacity-50"
                                    >
                                        <LogOut size={13} />
                                        <span>
                                            {loggingOut ? '...' : 'Sign Out'}
                                        </span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex min-h-screen w-full min-w-0 flex-1 flex-col lg:pl-64">
                {/* Top Navigation Bar */}
                <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b border-[#242424] bg-[#111111]/95 px-3 py-2.5 backdrop-blur-md sm:gap-4 sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation menu"
                            className="shrink-0 rounded-md border border-[#242424] bg-[#171717] p-2 text-[#8e8e93] hover:text-[#f4f4f5] lg:hidden"
                        >
                            <Menu size={18} />
                        </button>
                        <div className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-[#8e8e93] sm:gap-2">
                            <span className="hidden shrink-0 sm:inline">
                                Control Room
                            </span>
                            <ChevronRight
                                size={13}
                                className="hidden shrink-0 text-[#555555] sm:inline"
                            />
                            <span className="truncate font-medium text-[#f4f4f5]">
                                {title}
                            </span>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            aria-label="Search CMS"
                            className="flex items-center gap-2 rounded border border-[#262626] bg-[#171717] px-2.5 py-1.5 font-mono text-xs text-[#8e8e93] transition-colors hover:bg-[#202020] hover:text-white sm:px-3"
                        >
                            <Search size={13} />
                            <span className="hidden md:inline">
                                Search CMS...
                            </span>
                            <kbd className="hidden rounded border border-[#2a2a2a] bg-[#111111] px-1.5 py-0.5 text-[9px] text-[#666666] lg:inline">
                                Ctrl+K
                            </kbd>
                        </button>
                        <div className="hidden items-center gap-2 rounded border border-[#242424] bg-[#171717] px-2.5 py-1 font-mono text-[11px] text-[#8e8e93] xl:flex">
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    navigating
                                        ? 'animate-ping bg-amber-400'
                                        : 'bg-emerald-500'
                                }`}
                            />
                            <span>
                                {navigating ? 'Syncing...' : 'System Secure'}
                            </span>
                        </div>
                        <a
                            href="/"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 rounded border border-[#262626] bg-[#171717] px-2.5 py-1.5 font-mono text-xs text-[#8e8e93] transition-colors hover:bg-[#202020] hover:text-white sm:px-3"
                        >
                            <span className="xs:inline hidden sm:inline">
                                Live View
                            </span>
                            <ExternalLink size={12} />
                        </a>
                    </div>
                </header>

                {/* Subheader / Page Title */}
                <div className="flex flex-col gap-3 border-b border-[#1c1c1c] bg-[#0c0c0c] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-5 lg:px-8">
                    <div className="min-w-0">
                        <h1 className="text-base font-light tracking-[0.06em] wrap-break-word text-[#f4f4f5] sm:text-lg lg:text-xl">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="mt-1 font-mono text-[11px] leading-relaxed text-[#8e8e93] sm:text-xs">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    {actions && (
                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-3">
                            {actions}
                        </div>
                    )}
                </div>

                {/* Request Error Alert */}
                {requestError && (
                    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-rose-900/60 bg-[#1f1111] p-3.5 font-mono text-xs text-rose-300 sm:mx-6 lg:mx-8">
                        <div className="flex min-w-0 items-center gap-2">
                            <AlertTriangle
                                size={14}
                                className="shrink-0 text-rose-400"
                            />
                            <span className="wrap-break-word">
                                {requestError}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setRequestError(null)}
                            className="shrink-0 text-[10px] text-rose-400 uppercase hover:text-white"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                {/* Global Flash Alerts */}
                {(flash.success || flash.status) && (
                    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded border border-emerald-900/60 bg-[#0f1912] p-3.5 font-mono text-xs text-emerald-300 sm:mx-6 lg:mx-8">
                        <span className="wrap-break-word">
                            {flash.success || flash.status}
                        </span>
                        <span className="shrink-0 text-[10px] text-emerald-500/80 uppercase">
                            Success
                        </span>
                    </div>
                )}
                {flash.warning && (
                    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded border border-amber-900/60 bg-[#1c180c] p-3.5 font-mono text-xs text-amber-300 sm:mx-6 lg:mx-8">
                        <span className="wrap-break-word">{flash.warning}</span>
                        <span className="shrink-0 text-[10px] text-amber-500/80 uppercase">
                            Warning
                        </span>
                    </div>
                )}
                {flash.error && (
                    <div className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded border border-rose-900/60 bg-[#1f1111] p-3.5 font-mono text-xs text-rose-300 sm:mx-6 lg:mx-8">
                        <span className="wrap-break-word">{flash.error}</span>
                        <span className="shrink-0 text-[10px] text-rose-500/80 uppercase">
                            Alert
                        </span>
                    </div>
                )}

                {/* Main View Area Protected by Error Boundary */}
                <main className="min-w-0 flex-1 space-y-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
                    <AdminErrorBoundary
                        fallbackTitle={`${title} Error Recovery`}
                    >
                        {children}
                    </AdminErrorBoundary>
                </main>

                {/* Control Room Footer */}
                <footer className="flex min-h-12 flex-col items-center justify-between gap-1.5 border-t border-[#1c1c1c] bg-[#0c0c0c] px-4 py-3 text-center font-mono text-[10px] text-[#555555] sm:flex-row sm:px-6 sm:text-left sm:text-[11px] lg:px-8">
                    <div>
                        SAJNUSH CONTROL ROOM // Architectural Administration
                    </div>
                    <div>
                        PHP 8.4 &middot; Laravel 13 &middot; Inertia &middot;
                        React 19
                    </div>
                </footer>
            </div>

            {/* Global Content Search Overlay (Ctrl+K) */}
            {searchOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-8 sm:px-4 sm:pt-20">
                    <div
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={() => setSearchOpen(false)}
                    />
                    <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-lg border border-[#2a2a2a] bg-[#111111] font-mono shadow-2xl">
                        <div className="flex items-center gap-3 border-b border-[#242424] p-3.5">
                            <Search
                                size={15}
                                className="shrink-0 text-[#777777]"
                            />
                            <input
                                type="text"
                                autoFocus
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (
                                        e.key === 'Enter' &&
                                        searchQuery.trim()
                                    ) {
                                        setSearchOpen(false);
                                        router.get('/admin/search', {
                                            q: searchQuery.trim(),
                                        });
                                    }
                                }}
                                placeholder="Search photographs, collections, projects, skills, services, testimonials..."
                                className="flex-1 bg-transparent text-xs text-[#f4f4f5] placeholder-[#555555] outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => setSearchOpen(false)}
                                className="rounded border border-[#2c2c2c] bg-[#1a1a1a] px-1.5 py-0.5 text-[10px] text-[#8e8e93] hover:text-white"
                            >
                                ESC
                            </button>
                        </div>

                        <div className="max-h-96 space-y-3 overflow-y-auto p-3">
                            {searchLoading ? (
                                <div className="py-6 text-center text-xs text-[#777777]">
                                    Searching Control Room database...
                                </div>
                            ) : !searchQuery.trim() ? (
                                <div className="py-6 text-center text-xs text-[#666666]">
                                    Type to search across all 6 CMS content
                                    types, or press Enter for full search view.
                                </div>
                            ) : !searchResults || searchResults.total === 0 ? (
                                <div className="py-6 text-center text-xs text-[#777777]">
                                    No content matches &ldquo;{searchQuery}
                                    &rdquo;.
                                </div>
                            ) : (
                                Object.entries(searchResults.results).map(
                                    ([group, items]) => {
                                        if (!items || items.length === 0)
                                            return null;
                                        return (
                                            <div
                                                key={group}
                                                className="space-y-1.5"
                                            >
                                                <div className="px-2 text-[10px] tracking-widest text-[#666666] uppercase">
                                                    {group} ({items.length})
                                                </div>
                                                {items.map((item) => (
                                                    <div
                                                        key={`${item.type}-${item.id}`}
                                                        className="flex items-center justify-between gap-3 rounded border border-[#242424] bg-[#161616] px-2.5 py-2 hover:bg-[#1c1c1c]"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="truncate text-xs text-[#f4f4f5]">
                                                                {item.title}
                                                            </div>
                                                            {item.subtitle && (
                                                                <div className="truncate text-[10px] text-[#777777]">
                                                                    {
                                                                        item.subtitle
                                                                    }
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-2">
                                                            <span className="rounded border border-[#2a2a2a] bg-[#111111] px-1.5 py-0.5 text-[9px] text-[#8e8e93] uppercase">
                                                                {item.status}
                                                            </span>
                                                            {item.preview_url && (
                                                                <a
                                                                    href={
                                                                        item.preview_url
                                                                    }
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="p-1 text-[#8e8e93] hover:text-white"
                                                                    title="Preview"
                                                                >
                                                                    <Eye
                                                                        size={
                                                                            12
                                                                        }
                                                                    />
                                                                </a>
                                                            )}
                                                            <Link
                                                                href={
                                                                    item.admin_url
                                                                }
                                                                onClick={() =>
                                                                    setSearchOpen(
                                                                        false,
                                                                    )
                                                                }
                                                                className="text-[10px] text-[#d4d4d8] underline hover:text-white"
                                                            >
                                                                Open
                                                            </Link>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    },
                                )
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
