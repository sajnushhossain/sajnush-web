import React, { useState } from 'react';
import { router } from '@inertiajs/react';

export type PublishStatus = 'draft' | 'published' | 'unpublished';

interface PublishStatusControlProps {
    type:
        | 'project'
        | 'collection'
        | 'photograph'
        | 'skill'
        | 'service'
        | 'testimonial';
    id: number;
    status?: string | null;
    isPublishedFallback?: boolean;
    disabled?: boolean;
}

export const PublishStatusControl: React.FC<PublishStatusControlProps> = ({
    type,
    id,
    status,
    isPublishedFallback = false,
    disabled = false,
}) => {
    const normalized: PublishStatus =
        status === 'draft' || status === 'published' || status === 'unpublished'
            ? status
            : isPublishedFallback
              ? 'published'
              : 'draft';

    const [updating, setUpdating] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const nextStatus = e.target.value as PublishStatus;
        if (nextStatus === normalized) return;

        setUpdating(true);
        router.post(
            `/admin/content/${type}/${id}/status`,
            { publish_status: nextStatus },
            {
                preserveScroll: true,
                onFinish: () => setUpdating(false),
            },
        );
    };

    const colorClasses =
        normalized === 'published'
            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-900/60'
            : normalized === 'unpublished'
              ? 'bg-amber-950/40 text-amber-300 border-amber-900/60'
              : 'bg-[#1a1a1a] text-[#9ca3af] border-[#2c2c2c]';

    return (
        <select
            aria-label={`Change ${type} publish status`}
            value={normalized}
            disabled={disabled || updating}
            onChange={handleChange}
            className={`cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] transition-colors outline-none disabled:opacity-50 ${colorClasses}`}
        >
            <option value="draft" className="bg-[#141414] text-[#d4d4d8]">
                Draft
            </option>
            <option value="published" className="bg-[#141414] text-emerald-300">
                Published
            </option>
            <option value="unpublished" className="bg-[#141414] text-amber-300">
                Unpublished
            </option>
        </select>
    );
};
