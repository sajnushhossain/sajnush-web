import React, { FormEventHandler } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';

interface LoginProps {
    status?: string;
    errors: Record<string, string>;
}

export default function AdminLogin({ status }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="flex min-h-screen flex-col justify-between bg-[#050505] text-[#f3f4f6] selection:bg-[#222428] selection:text-[#f3f4f6]">
            <Head title="Admin Authentication — Sajnush" />

            {/* Header */}
            <header className="flex flex-col items-start justify-between gap-2 border-b border-[#14161b] px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-6">
                <Link
                    href="/"
                    className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#9ca3af] uppercase transition-colors hover:text-white sm:tracking-[0.25em]"
                >
                    <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#c8cbcf]"></span>
                    <span>SAJNUSH — The Art of Becoming</span>
                </Link>
                <div className="font-mono text-[10px] tracking-widest text-[#6b7280] uppercase sm:text-[11px]">
                    Security Perimeter // Protected Portal
                </div>
            </header>

            {/* Main Form Center */}
            <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
                <div className="relative w-full max-w-md overflow-hidden rounded-xl border border-[#1a1c23] bg-[#090a0d] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
                    {/* Architectural Accent Glow */}
                    <div className="absolute top-0 right-0 left-0 h-px bg-linear-to-r from-transparent via-[#c8cbcf]/30 to-transparent"></div>

                    {/* Badge */}
                    <div className="mb-8 flex items-center justify-between">
                        <span className="rounded border border-[#232733] bg-[#14161f] px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] text-[#9ca3af] uppercase">
                            Privileged Access
                        </span>
                        <span className="font-mono text-[11px] text-[#4b5563]">
                            v2.1 / Herd Auth
                        </span>
                    </div>

                    <h1 className="mb-2 text-xl font-light tracking-[0.08em] text-[#f3f4f6]">
                        Studio Administration
                    </h1>
                    <p className="mb-6 font-mono text-xs leading-relaxed text-[#9ca3af]">
                        Server-side authentication enforced. Session rate
                        limiting active (5 attempts/min).
                    </p>

                    {status && (
                        <div className="mb-6 rounded border border-emerald-800/40 bg-emerald-950/30 p-3 font-mono text-xs text-emerald-400">
                            {status}
                        </div>
                    )}

                    {errors.email && (
                        <div className="mb-6 rounded border border-rose-800/40 bg-rose-950/30 p-3 font-mono text-xs text-rose-300">
                            {errors.email}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block font-mono text-xs tracking-wider text-[#9ca3af] uppercase"
                            >
                                Administrator Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                required
                                autoFocus
                                autoComplete="username"
                                placeholder="admin@sajnushhossain.info"
                                className="w-full rounded border border-[#222632] bg-[#0e1015] px-3.5 py-2.5 font-mono text-sm text-[#f3f4f6] placeholder-[#4b5563] transition-colors focus:border-[#c8cbcf] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block font-mono text-xs tracking-wider text-[#9ca3af] uppercase"
                            >
                                Security Passphrase
                            </label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                required
                                autoComplete="current-password"
                                placeholder="••••••••••••"
                                className="w-full rounded border border-[#222632] bg-[#0e1015] px-3.5 py-2.5 font-mono text-sm text-[#f3f4f6] placeholder-[#4b5563] transition-colors focus:border-[#c8cbcf] focus:outline-none"
                            />
                            {errors.password && (
                                <p className="mt-1.5 font-mono text-xs text-rose-400">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <label className="flex cursor-pointer items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(e) =>
                                        setData('remember', e.target.checked)
                                    }
                                    className="h-3.5 w-3.5 rounded border-[#222632] bg-[#0e1015] text-[#c8cbcf] focus:ring-0 focus:ring-offset-0"
                                />
                                <span className="font-mono text-xs text-[#9ca3af]">
                                    Remember session
                                </span>
                            </label>

                            <span className="font-mono text-[11px] text-[#6b7280]">
                                CLI Provisioned Only
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-6 flex w-full items-center justify-center gap-2 rounded bg-[#f3f4f6] px-4 py-2.5 text-xs font-medium tracking-widest text-[#050505] uppercase transition-colors hover:bg-white disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#050505] border-t-transparent"></span>
                                    <span>Verifying Credentials...</span>
                                </>
                            ) : (
                                <span>Authorize Access</span>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 flex items-center justify-between border-t border-[#1a1c23] pt-6 font-mono text-[10px] text-[#6b7280]">
                        <span>HTTPS / TLS Enforced</span>
                        <Link
                            href="/"
                            className="transition-colors hover:text-[#9ca3af]"
                        >
                            Return to Public Portfolio &rarr;
                        </Link>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#14161b] px-6 py-4 text-center font-mono text-[10px] text-[#6b7280]">
                AYESHA.SH // Sajnush Hossain &copy; {new Date().getFullYear()}{' '}
                &mdash; All Rights Reserved.
            </footer>
        </div>
    );
}
