import { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { InPageHeading } from '@/Components/Shell/PageHeadingSlot';

type SectionHeaderProps = {
    eyebrow?: string;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
};

/**
 * The EUISIS page header: title, description and the page's actions. Inside
 * the authenticated shell it is drawn in the heading band under the top bar,
 * below the breadcrumbs.
 */
export default function SectionHeader({ eyebrow, title, description, action, className }: SectionHeaderProps) {
    return (
        <InPageHeading>
            <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between', className)}>
                <div className="min-w-0">
                    {eyebrow ? (
                        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--app-muted-foreground)]">{eyebrow}</p>
                    ) : null}
                    <h1 className="text-page-title break-words text-[color:var(--app-foreground)]">{title}</h1>
                    {description ? (
                        <p className="mt-1 max-w-3xl break-words text-sm text-[color:var(--app-muted-foreground)]">{description}</p>
                    ) : null}
                </div>
                {action ? (
                    <div className="flex w-full flex-wrap items-center gap-2 sm:ml-4 sm:w-auto sm:shrink-0 sm:flex-nowrap">{action}</div>
                ) : null}
            </div>
        </InPageHeading>
    );
}
