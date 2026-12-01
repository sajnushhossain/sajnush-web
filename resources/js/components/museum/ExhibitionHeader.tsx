import React from 'react';

interface ExhibitionHeaderProps {
    eyebrow: string;
    title: string;
    description?: string | null;
    as?: 'h1' | 'h2' | 'h3';
    actions?: React.ReactNode;
    align?: 'left' | 'center';
    bordered?: boolean;
    className?: string;
}

export const ExhibitionHeader: React.FC<ExhibitionHeaderProps> = ({
    eyebrow,
    title,
    description,
    as = 'h2',
    actions,
    align = 'left',
    bordered = true,
    className = '',
}) => {
    const HeadingTag = as;
    const titleSize =
        as === 'h1'
            ? 'text-3xl sm:text-5xl lg:text-[3.25rem]'
            : as === 'h2'
              ? 'text-3xl sm:text-4xl md:text-[2.75rem]'
              : 'text-2xl sm:text-3xl';

    if (align === 'center') {
        return (
            <div
                className={`mx-auto max-w-3xl space-y-3 text-center ${
                    bordered ? 'border-b border-[#1f1e1c] pb-8' : ''
                } ${className}`}
            >
                <span className="museum-eyebrow block">{eyebrow}</span>
                <HeadingTag className={`museum-heading ${titleSize}`}>
                    {title}
                </HeadingTag>
                {description && (
                    <p className="museum-body mx-auto max-w-2xl text-xs sm:text-sm">
                        {description}
                    </p>
                )}
                {actions && (
                    <div className="flex flex-wrap justify-center gap-3 pt-3">
                        {actions}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div
            className={`flex flex-col justify-between gap-6 lg:flex-row lg:items-end ${
                bordered ? 'border-b border-[#1f1e1c] pb-8' : ''
            } ${className}`}
        >
            <div className="max-w-3xl space-y-3">
                <span className="museum-eyebrow block">{eyebrow}</span>
                <HeadingTag className={`museum-heading ${titleSize}`}>
                    {title}
                </HeadingTag>
                {description && (
                    <p className="museum-body text-xs sm:text-sm">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                    {actions}
                </div>
            )}
        </div>
    );
};
