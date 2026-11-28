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
                    {/* EUISIS PageHeader has no eyebrow: the breadcrumbs above already say where the page sits. */}
                    {eyebrow ? <span className="sr-only">{eyebrow}</span> : null}
                    <h1 className="text-page-title break-words text-[color:var(--app-foreground)]">{title}</h1>
                    {description ? (
                        <p className="mt-1 max-w-3xl break-words text-sm text-[color:var(--app-muted-foreground)]">{description}</p>
                    ) : null}
                </div>
                {action ? (
                    <div className="page-heading-actions flex w-full flex-wrap items-center gap-2 sm:ml-4 sm:w-auto sm:shrink-0 sm:flex-nowrap">{action}</div>
                ) : null}
            </div>
        </InPageHeading>
    );
}
