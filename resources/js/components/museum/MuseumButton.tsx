import React from 'react';
import { Link } from '@inertiajs/react';
import { getSafeExternalUrl } from '../../lib/safeUrl';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface MuseumButtonProps {
    variant?: ButtonVariant;
    href?: string;
    external?: boolean;
    onClick?: () => void;
    type?: 'button' | 'submit';
    disabled?: boolean;
    className?: string;
    children: React.ReactNode;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
    primary:
        'bg-bone text-[#050505] border border-bone hover:bg-white font-semibold',
    secondary:
        'bg-[#0c0c0b] text-[#e6e1d7] border border-[#34322e] hover:border-[#7c7972] hover:text-white',
    ghost: 'bg-transparent text-[#a39f97] border border-[#22211e] hover:border-[#4a4742] hover:text-bone',
};

const BASE_CLASSES =
    'inline-flex items-center justify-center gap-2 px-4 py-2 text-[10px] font-mono uppercase tracking-[0.22em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-bone disabled:opacity-45';

export const MuseumButton: React.FC<MuseumButtonProps> = ({
    variant = 'secondary',
    href,
    external = false,
    onClick,
    type = 'button',
    disabled = false,
    className = '',
    children,
}) => {
    const classes = `${BASE_CLASSES} ${VARIANT_STYLES[variant]} ${className}`;

    if (href) {
        if (external) {
            const safeHref = getSafeExternalUrl(href);
            if (!safeHref) return null;
            return (
                <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={classes}
                >
                    {children}
                </a>
            );
        }
        return (
            <Link href={href} className={classes}>
                {children}
            </Link>
        );
    }

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={classes}
        >
            {children}
        </button>
    );
};
