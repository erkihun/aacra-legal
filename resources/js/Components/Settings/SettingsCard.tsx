import { cn } from '@/lib/cn';
import type { PropsWithChildren, ReactNode } from 'react';

type Props = PropsWithChildren<{
    title: string;
    description?: string;
    actions?: ReactNode;
    footer?: ReactNode;
    className?: string;
}>;

/** A titled group of settings rows (EUISIS SettingsCard). */
export default function SettingsCard({ title, description, actions, footer, className, children }: Props) {
    return (
        <div className={cn('min-w-0 overflow-hidden rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)]', className)}>
            <div className="flex flex-col gap-3 border-b border-[color:var(--app-border)] px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[color:var(--app-foreground)]">{title}</h3>
                    {description && <p className="mt-0.5 max-w-2xl text-xs leading-5 text-[color:var(--app-muted-foreground)]">{description}</p>}
                </div>
                {actions && <div className="shrink-0">{actions}</div>}
            </div>

            <div className="divide-y divide-[color:var(--app-border)]">{children}</div>

            {footer && <div className="border-t border-[color:var(--app-border)] bg-[color:var(--app-surface-muted)] px-5 py-3">{footer}</div>}
        </div>
    );
}

type AlertTone = 'neutral' | 'info' | 'warning';

/* EUISIS feedback Alert tones. */
const alertTones: Record<AlertTone, string> = {
    neutral: 'bg-[color:var(--app-surface-muted)] text-[color:var(--app-foreground)] ring-[color:var(--app-border-strong)]',
    info: 'bg-primary-50 text-primary-800 ring-primary-200 dark:bg-primary-950 dark:text-primary-200 dark:ring-primary-800',
    warning: 'bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900',
};

/** A notice above a section's cards, as the EUISIS kit's Alert. */
export function SettingsAlert({ tone = 'info', title, children }: { tone?: AlertTone; title?: ReactNode; children?: ReactNode }) {
    return (
        <div role="status" className={cn('rounded-card p-4 text-sm ring-1 ring-inset', alertTones[tone])}>
            {title && <p className="font-semibold">{title}</p>}
            {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
        </div>
    );
}
