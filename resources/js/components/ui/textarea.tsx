import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    hint?: string;
}

/** Label/error/hint wiring mirrors ui/input so forms label consistently. */
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, label, error, hint, id, ...props }, ref) => {
        const generatedId = React.useId();
        const textareaId = id ?? generatedId;
        const describedBy = error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined;
        const field = (
            <textarea
                id={textareaId}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className={cn(
                    'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                    error && 'border-rose-500 focus-visible:ring-rose-500',
                    className
                )}
                ref={ref}
                {...props}
            />
        );
        if (!label && !error && !hint) return field;
        return (
            <div className="w-full">
                {label && (
                    <label htmlFor={textareaId} className="mb-1.5 block text-sm font-medium text-slate-700">
                        {label}
                    </label>
                )}
                {field}
                {error && (
                    <p id={`${textareaId}-error`} role="alert" className="mt-1.5 text-sm text-rose-700">
                        {error}
                    </p>
                )}
                {!error && hint && (
                    <p id={`${textareaId}-hint`} className="mt-1.5 text-sm text-slate-600">
                        {hint}
                    </p>
                )}
            </div>
        );
    }
);
Textarea.displayName = 'Textarea';

export { Textarea };
