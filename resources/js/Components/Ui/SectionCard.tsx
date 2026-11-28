import { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The EUISIS section card (Profile/Partials/SectionCard there): a tinted icon,
 * title and one-line description in a header band, the content below.
 */
export default function SectionCard({
    id,
    icon,
    title,
    description,
    actions,
    flush = false,
    className,
    children,
}: {
    id: string;
    icon: ReactNode;
    title: string;
    description?: string;
    actions?: ReactNode;
    /** The content brings its own padding (a list of rows, a table). */
    flush?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section aria-labelledby={id} className={cn('min-w-0 rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)]', className)}>
            <div className="flex flex-wrap items-start gap-3 border-b border-[color:var(--app-border)] px-[var(--card-padding)] py-4">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-primary/10 text-primary [&>svg]:h-[18px] [&>svg]:w-[18px]">
                    {icon}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                    <h2 id={id} className="text-section-title text-[color:var(--app-foreground)]">
                        {title}
                    </h2>
                    {description ? <p className="mt-0.5 text-sm text-[color:var(--app-muted-foreground)]">{description}</p> : null}
                </div>
                {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
            </div>
            <div className={cn(!flush && 'p-[var(--card-padding)]')}>{children}</div>
        </section>
    );
}
