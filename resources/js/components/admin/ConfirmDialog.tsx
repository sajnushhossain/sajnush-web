import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    loading?: boolean;
    isDestructive?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm Delete',
    cancelText = 'Cancel',
    loading = false,
}) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="md">
            <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-md border border-rose-950/60 bg-[#171212] p-3.5">
                    <AlertTriangle
                        className="mt-0.5 shrink-0 text-rose-400"
                        size={18}
                    />
                    <p className="font-mono text-xs leading-relaxed text-[#d1d1d6]">
                        {message}
                    </p>
                </div>

                <div className="flex flex-col-reverse justify-end gap-2.5 border-t border-[#242424] pt-3 sm:flex-row sm:items-center sm:gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="w-full rounded border border-[#262626] bg-[#171717] px-3.5 py-2 text-center font-mono text-xs text-[#8e8e93] transition-colors hover:bg-[#1f1f1f] hover:text-white sm:w-auto"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded border border-rose-800/80 bg-rose-950/70 px-4 py-2 font-mono text-xs text-rose-200 transition-colors hover:bg-rose-900 disabled:opacity-50 sm:w-auto"
                    >
                        {loading && (
                            <span className="h-3 w-3 animate-spin rounded-full border-2 border-rose-200 border-t-transparent" />
                        )}
                        <span>{confirmText}</span>
                    </button>
                </div>
            </div>
        </Modal>
    );
};
