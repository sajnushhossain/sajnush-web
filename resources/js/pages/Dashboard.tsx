import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { props } = usePage<{
        auth?: { user?: { name?: string; email?: string; is_admin?: boolean } };
    }>();

    const user = props.auth?.user;

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#050505] p-6 text-[#f3f4f6]">
            <Head title="Dashboard — SAJNUSH" />
            <div className="w-full max-w-md space-y-5 rounded-lg border border-[#1e2025] bg-[#0c0c0f] p-8 shadow-2xl">
                <div className="space-y-1">
                    <span className="block font-mono text-[10px] tracking-[0.25em] text-[#71717a] uppercase">
                        Authenticated Session
                    </span>
                    <h1 className="font-serif text-2xl text-white">
                        Welcome{user?.name ? `, ${user.name}` : ''}
                    </h1>
                    <p className="font-mono text-xs leading-relaxed text-[#8e929a]">
                        {user?.is_admin
                            ? 'Your administrator control plane is located at /admin.'
                            : 'Your session is active. Explore the public portfolio below.'}
                    </p>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-[#1a1c20] pt-2">
                    {user?.is_admin && (
                        <Link
                            href="/admin"
                            className="rounded bg-[#f4f4f5] px-4 py-2 font-mono text-xs tracking-wider text-[#080808] uppercase transition-colors hover:bg-white"
                        >
                            Open Admin Control Room →
                        </Link>
                    )}
                    <Link
                        href="/"
                        className="rounded border border-[#262626] bg-[#171717] px-4 py-2 font-mono text-xs tracking-wider text-[#d4d4d8] uppercase transition-colors hover:bg-[#202020] hover:text-white"
                    >
                        Public Portfolio
                    </Link>
                </div>
            </div>
        </div>
    );
}
