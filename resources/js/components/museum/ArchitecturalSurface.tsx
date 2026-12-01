import React from 'react';

export type SurfaceMaterial = 'obsidian' | 'stone' | 'concrete' | 'metal';

interface ArchitecturalSurfaceProps {
    variant?: SurfaceMaterial;
    interactive?: boolean;
    active?: boolean;
    padding?: 'none' | 'sm' | 'md' | 'lg';
    className?: string;
    onClick?: () => void;
    children: React.ReactNode;
}

const VARIANT_CLASSES: Record<SurfaceMaterial, string> = {
    obsidian: 'museum-surface-obsidian',
    stone: 'museum-surface-stone',
    concrete: 'museum-surface-concrete',
    metal: 'museum-surface-metal',
};

const PADDING_CLASSES: Record<'none' | 'sm' | 'md' | 'lg', string> = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
};

export const ArchitecturalSurface: React.FC<ArchitecturalSurfaceProps> = ({
    variant = 'obsidian',
    interactive = false,
    active = false,
    padding = 'md',
    className = '',
    onClick,
    children,
}) => {
    return (
        <div
            onClick={onClick}
            className={`${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${
                interactive ? 'museum-interactive' : ''
            } ${active ? 'border-[#7c7972]!' : ''} ${className}`}
        >
            {children}
        </div>
    );
};
