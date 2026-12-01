import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    helperText?: string;
}

export const FormInput: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className="space-y-1.5">
            <label
                htmlFor={inputId}
                className="block font-mono text-xs tracking-wider text-[#8e8e93] uppercase"
            >
                {label}
            </label>
            <input
                id={inputId}
                className={`w-full rounded border bg-[#171717] px-3 py-2 font-mono text-xs text-[#f4f4f5] placeholder-[#555555] transition-colors focus:outline-none ${
                    error
                        ? 'border-rose-800 focus:border-rose-600'
                        : 'border-[#262626] focus:border-[#444444]'
                } ${className}`}
                {...props}
            />
            {error && (
                <p className="mt-1 font-mono text-[11px] text-rose-400">
                    {error}
                </p>
            )}
            {helperText && !error && (
                <p className="mt-1 font-mono text-[10px] text-[#666666]">
                    {helperText}
                </p>
            )}
        </div>
    );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
    error?: string;
    helperText?: string;
}

export const FormTextarea: React.FC<TextareaProps> = ({
    label,
    error,
    helperText,
    className = '',
    id,
    rows = 3,
    ...props
}) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className="space-y-1.5">
            <label
                htmlFor={inputId}
                className="block font-mono text-xs tracking-wider text-[#8e8e93] uppercase"
            >
                {label}
            </label>
            <textarea
                id={inputId}
                rows={rows}
                className={`w-full rounded border bg-[#171717] px-3 py-2 font-mono text-xs text-[#f4f4f5] placeholder-[#555555] transition-colors focus:outline-none ${
                    error
                        ? 'border-rose-800 focus:border-rose-600'
                        : 'border-[#262626] focus:border-[#444444]'
                } ${className}`}
                {...props}
            />
            {error && (
                <p className="mt-1 font-mono text-[11px] text-rose-400">
                    {error}
                </p>
            )}
            {helperText && !error && (
                <p className="mt-1 font-mono text-[10px] text-[#666666]">
                    {helperText}
                </p>
            )}
        </div>
    );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string;
    options?: { value: string | number; label: string }[];
    children?: React.ReactNode;
}

export const FormSelect: React.FC<SelectProps> = ({
    label,
    error,
    options,
    children,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    return (
        <div className="space-y-1.5">
            <label
                htmlFor={inputId}
                className="block font-mono text-xs tracking-wider text-[#8e8e93] uppercase"
            >
                {label}
            </label>
            <select
                id={inputId}
                className={`w-full rounded border bg-[#171717] px-3 py-2 font-mono text-xs text-[#f4f4f5] transition-colors focus:outline-none ${
                    error
                        ? 'border-rose-800 focus:border-rose-600'
                        : 'border-[#262626] focus:border-[#444444]'
                } ${className}`}
                {...props}
            >
                {Array.isArray(options)
                    ? options.map((opt) => (
                          <option
                              key={opt.value}
                              value={opt.value}
                              className="bg-[#171717] text-[#f4f4f5]"
                          >
                              {opt.label}
                          </option>
                      ))
                    : children}
            </select>
            {error && (
                <p className="mt-1 font-mono text-[11px] text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
};

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    description?: string;
}

export const FormCheckbox: React.FC<CheckboxProps> = ({
    label,
    description,
    id,
    ...props
}) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    return (
        <label
            htmlFor={inputId}
            className="flex cursor-pointer items-start gap-3 select-none"
        >
            <input
                id={inputId}
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border border-[#2a2a2a] bg-[#171717] text-[#8e8e93] focus:ring-0 focus:ring-offset-0"
                {...props}
            />
            <div>
                <span className="block font-mono text-xs text-[#f4f4f5]">
                    {label}
                </span>
                {description && (
                    <span className="mt-0.5 block font-mono text-[10px] text-[#777777]">
                        {description}
                    </span>
                )}
            </div>
        </label>
    );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    loading?: boolean;
    icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    loading = false,
    icon,
    className = '',
    disabled,
    ...props
}) => {
    const variantStyles = {
        primary:
            'bg-[#f4f4f5] text-[#080808] hover:bg-white border-transparent font-medium shadow-sm',
        secondary:
            'bg-[#171717] text-[#f4f4f5] hover:bg-[#202020] border-[#262626] hover:border-[#383838]',
        danger: 'bg-rose-950/60 text-rose-200 hover:bg-rose-900 border-rose-800/80',
    }[variant];

    return (
        <button
            disabled={disabled || loading}
            className={`flex items-center justify-center gap-2 rounded border px-3.5 py-2 font-mono text-xs tracking-wider uppercase transition-all disabled:cursor-not-allowed disabled:opacity-50 ${variantStyles} ${className}`}
            {...props}
        >
            {loading ? (
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
                icon
            )}
            <span>{children}</span>
        </button>
    );
};
