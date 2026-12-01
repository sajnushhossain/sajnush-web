import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    maxWidth?:
        | 'sm'
        | 'md'
        | 'lg'
        | 'xl'
        | '2xl'
        | '3xl'
        | '4xl'
        | 'max-w-xl'
        | 'max-w-3xl'
        | 'max-w-4xl';
}

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    subtitle,
    children,
    maxWidth = 'lg',
}) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const maxWidthClass =
        {
            sm: 'max-w-sm',
            md: 'max-w-md',
            lg: 'max-w-lg',
            xl: 'max-w-xl',
            '2xl': 'max-w-2xl',
            '3xl': 'max-w-3xl',
            '4xl': 'max-w-4xl',
            'max-w-xl': 'max-w-xl',
            'max-w-3xl': 'max-w-3xl',
            'max-w-4xl': 'max-w-4xl',
        }[maxWidth] || 'max-w-lg';

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/85 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Dialog */}
            <div className="flex min-h-screen items-center justify-center p-2.5 sm:p-4">
                <div
                    className={`relative w-full ${maxWidthClass} z-10 transform overflow-hidden rounded-lg border border-[#242424] bg-[#111111] text-[#f4f4f5] shadow-2xl transition-all`}
                >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-[#242424] bg-[#141414] px-4 py-3.5 sm:items-center sm:px-6 sm:py-4">
                        <div className="min-w-0">
                            <h3 className="font-mono text-xs font-semibold tracking-wider wrap-break-word text-[#f4f4f5] uppercase sm:text-sm">
                                {title}
                            </h3>
                            {subtitle && (
                                <p className="mt-0.5 font-mono text-[11px] leading-relaxed text-[#8e8e93]">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            aria-label="Close modal"
                            onClick={onClose}
                            className="shrink-0 rounded-md p-1.5 text-[#8e8e93] transition-colors hover:bg-[#1f1f1f] hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="max-h-[82vh] overflow-y-auto p-4 sm:max-h-[78vh] sm:p-6">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};
