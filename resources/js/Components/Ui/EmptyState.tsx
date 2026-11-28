import { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type EmptyStateProps = {
    title: string;
    description?: string;
    action?: ReactNode;
    /** Drop the card frame when the state sits inside a table card or panel. */
    bare?: boolean;
    className?: string;
};

/** EUISIS EmptyState (kit feedback.tsx): the magnifier glyph, a short title, the reason and an optional action. */
export default function EmptyState({ title, description, action, bare = false, className }: EmptyStateProps) {
    return (
        <div
            className={cn(
                'px-6 py-12 text-center',
                !bare && 'rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)]',
                className,
            )}
        >
            <div className="mx-auto mb-3 flex justify-center text-[color:var(--app-muted-foreground)]" aria-hidden="true">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--app-surface-muted)]">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                    </svg>
                </span>
            </div>
            <p className="text-base font-semibold text-[color:var(--app-foreground)]">{title}</p>
            {description ? <p className="mx-auto mt-1 max-w-md text-sm text-[color:var(--app-muted-foreground)]">{description}</p> : null}
            {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
        </div>
    );
}
