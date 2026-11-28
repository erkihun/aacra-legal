import { Link } from '@inertiajs/react';
import { ReactNode, useId } from 'react';

type ChartCardProps = {
    title: string;
    description?: string;
    href?: string;
    linkLabel?: string;
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
    /** Drop the body padding for content that runs edge to edge (divided lists). */
    flush?: boolean;
};

/*
 * EUISIS ChartCard: a titled panel with a header band, its body below a hairline,
 * and an optional footer. Every dashboard panel uses it so they line up.
 */
export default function ChartCard({ title, description, href, linkLabel, children, footer, className = '', flush = false }: ChartCardProps) {
    const titleId = useId();

    return (
        <section
            aria-labelledby={titleId}
            className={`flex min-w-0 flex-col overflow-hidden rounded-panel border border-[color:var(--app-border)] bg-[color:var(--app-surface)] ${className}`}
        >
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 border-b border-[color:var(--app-border)] px-4 py-3 sm:px-5">
                <div className="min-w-0">
                    <h2 id={titleId} className="text-sm font-semibold text-[color:var(--app-foreground)]">
                        {title}
                    </h2>
                    {description ? <p className="mt-0.5 text-xs text-[color:var(--app-muted-foreground)]">{description}</p> : null}
                </div>
                {href && linkLabel ? (
                    <Link href={href} className="shrink-0 text-xs font-medium text-primary underline-offset-4 hover:underline">
                        {linkLabel}
                    </Link>
                ) : null}
            </div>
            <div className={flush ? 'flex-1' : 'flex-1 p-4 sm:p-5'}>{children}</div>
            {footer ? <div className="border-t border-[color:var(--app-border)] px-4 py-3 sm:px-5">{footer}</div> : null}
        </section>
    );
}
