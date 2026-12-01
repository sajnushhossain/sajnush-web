import '../css/app.css';
import React from 'react';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { AdminErrorBoundary } from './components/admin/AdminErrorBoundary';

const appName =
    import.meta.env.VITE_APP_NAME || 'SAJNUSH — The Art of Becoming';
const pages = import.meta.glob('./pages/**/*.tsx');

const MissingPageFallback: React.FC<{ pageName: string }> = ({ pageName }) => (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] p-6 font-mono text-bone">
        <div className="museum-surface-obsidian w-full max-w-lg space-y-4 p-8 shadow-2xl">
            <div className="text-[10px] tracking-[0.25em] text-muted-stone uppercase">
                Inertia Component Resolver
            </div>
            <h1 className="font-serif text-lg font-normal text-bone">
                Page Component Not Found
            </h1>
            <p className="text-xs leading-relaxed text-[#a39f97]">
                Could not resolve React page module{' '}
                <code className="border border-titanium bg-charcoal px-1.5 py-0.5 text-bone">
                    ./pages/{pageName}.tsx
                </code>
                .
            </p>
            <div className="flex flex-wrap gap-3 border-t border-[#1d1c1a] pt-3">
                <a
                    href="/admin"
                    className="bg-bone px-4 py-2 text-xs font-semibold tracking-wider text-[#050505] uppercase transition-colors hover:bg-white"
                >
                    Go to Admin Dashboard
                </a>
                <a
                    href="/"
                    className="border border-titanium bg-charcoal px-4 py-2 text-xs tracking-wider text-[#dcd8d0] uppercase transition-colors hover:border-[#5e5b55] hover:text-bone"
                >
                    Public Portfolio
                </a>
            </div>
        </div>
    </div>
);

void createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : appName),
    resolve: async (name) => {
        try {
            return await resolvePageComponent(`./pages/${name}.tsx`, pages);
        } catch (error) {
            console.error(
                `[Inertia] Failed to resolve page component: ./pages/${name}.tsx`,
                error,
            );
            return {
                default: () => <MissingPageFallback pageName={name} />,
            };
        }
    },
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(
            <AdminErrorBoundary fallbackTitle="Application View Recovery">
                <App {...props} />
            </AdminErrorBoundary>,
        );
    },
    progress: {
        color: '#c9c5bd',
    },
});
