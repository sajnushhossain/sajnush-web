import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface AdminErrorBoundaryProps {
    children: React.ReactNode;
    fallbackTitle?: string;
}

interface AdminErrorBoundaryState {
    hasError: boolean;
    errorMessage: string;
}

export class AdminErrorBoundary extends React.Component<
    AdminErrorBoundaryProps,
    AdminErrorBoundaryState
> {
    constructor(props: AdminErrorBoundaryProps) {
        super(props);
        this.state = {
            hasError: false,
            errorMessage: '',
        };
    }

    static getDerivedStateFromError(error: Error): AdminErrorBoundaryState {
        return {
            hasError: true,
            errorMessage:
                error?.message || 'An unexpected rendering error occurred.',
        };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
        console.error('[ControlRoom ErrorBoundary]', error, errorInfo);
    }

    handleReset = () => {
        this.setState({ hasError: false, errorMessage: '' });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-[60vh] items-center justify-center bg-[#080808] p-6 text-[#f4f4f5]">
                    <div className="w-full max-w-lg space-y-5 rounded-lg border border-rose-900/50 bg-[#111111] p-6 shadow-2xl sm:p-8">
                        <div className="flex items-start gap-3">
                            <div className="shrink-0 rounded-md border border-rose-900/60 bg-rose-950/50 p-2 text-rose-400">
                                <AlertTriangle size={20} />
                            </div>
                            <div className="space-y-1">
                                <span className="block font-mono text-[10px] tracking-widest text-rose-400 uppercase">
                                    Control Room Recovery Mode
                                </span>
                                <h2 className="text-base font-medium text-[#f4f4f5]">
                                    {this.props.fallbackTitle ||
                                        'Dashboard Component Recovery'}
                                </h2>
                                <p className="font-mono text-xs leading-relaxed text-[#8e8e93]">
                                    A client-side rendering issue was
                                    intercepted so the workspace stays
                                    accessible.
                                </p>
                            </div>
                        </div>

                        {this.state.errorMessage && (
                            <div className="rounded border border-[#242424] bg-[#0c0c0c] p-3 font-mono text-[11px] wrap-break-word text-rose-300">
                                {this.state.errorMessage}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 border-t border-[#1f1f1f] pt-2">
                            <button
                                type="button"
                                onClick={this.handleReset}
                                className="flex items-center gap-2 rounded bg-[#f4f4f5] px-4 py-2 font-mono text-xs tracking-wider text-[#080808] uppercase transition-colors hover:bg-white"
                            >
                                <RefreshCw size={13} />
                                <span>Reload Control Room</span>
                            </button>
                            <a
                                href="/admin"
                                className="flex items-center gap-2 rounded border border-[#262626] bg-[#171717] px-4 py-2 font-mono text-xs tracking-wider text-[#d4d4d8] uppercase transition-colors hover:bg-[#202020] hover:text-white"
                            >
                                <Home size={13} />
                                <span>Return to /admin</span>
                            </a>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
