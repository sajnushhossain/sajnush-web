import React from 'react';

interface ExhibitionSectionProps {
    id?: string;
    ariaLabel: string;
    maxWidth?: '6xl' | '7xl';
    minHeightClass?: string;
    className?: string;
    children: React.ReactNode;
}

export const ExhibitionSection: React.FC<ExhibitionSectionProps> = ({
    id,
    ariaLabel,
    maxWidth = '7xl',
    minHeightClass = 'min-h-[145vh]',
    className = '',
    children,
}) => {
    const widthClass = maxWidth === '6xl' ? 'max-w-6xl' : 'max-w-7xl';

    return (
        <section
            id={id}
            aria-label={ariaLabel}
            className={`relative ${minHeightClass} flex w-full flex-col justify-center px-5 py-20 sm:px-8 sm:py-28 md:px-14 lg:px-16 ${className}`}
        >
            <div
                className={`${widthClass} mx-auto w-full space-y-12 sm:space-y-16`}
            >
                {children}
            </div>
        </section>
    );
};
