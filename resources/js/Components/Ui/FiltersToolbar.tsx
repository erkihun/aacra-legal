import { PropsWithChildren, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** EUISIS AppFilterBar: one bordered row of filters above a list. */
export default function FiltersToolbar({
    title,
    actions,
    children,
    className,
}: PropsWithChildren<{ title?: string; actions?: ReactNode; className?: string }>) {
    return (
        <section className={cn('space-y-3 rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-4', className)}>
            {title || actions ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    {title ? <p className="text-sm font-semibold text-[color:var(--app-foreground)]">{title}</p> : <span />}
                    {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
                </div>
            ) : null}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{children}</div>
        </section>
    );
}
