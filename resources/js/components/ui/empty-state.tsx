import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
    /** Heading level for the title; use 2 directly under a page h1. */
    headingLevel?: 1 | 2 | 3;
};

export function EmptyState({ icon, title, description, action, className, headingLevel = 2 }: EmptyStateProps) {
    const Heading = headingLevel === 1 ? 'h1' : headingLevel === 3 ? 'h3' : 'h2';
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center',
                className,
            )}
        >
            {icon && (
                <div aria-hidden="true" className="mb-4 text-slate-500">
                    {icon}
                </div>
            )}
            <Heading className="text-base font-semibold text-slate-900">{title}</Heading>
            {description && <p className="mt-1 max-w-md text-sm text-slate-600">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
