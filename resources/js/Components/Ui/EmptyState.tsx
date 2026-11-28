import { ReactNode } from 'react';

type EmptyStateProps = {
    title: string;
    description: string;
    action?: ReactNode;
};

/** EUISIS EmptyState: a quiet centred message in a bordered card. */
export default function EmptyState({ title, description, action }: EmptyStateProps) {
    return (
        <div className="rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-6 py-12 text-center">
            <div className="mx-auto mb-3 flex justify-center text-[color:var(--app-muted-foreground)]" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z" />
                    <path d="M8.5 10h7M8.5 14h4" />
                </svg>
            </div>
            <p className="text-base font-semibold text-[color:var(--app-foreground)]">{title}</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-[color:var(--app-muted-foreground)]">{description}</p>
            {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
        </div>
    );
}
