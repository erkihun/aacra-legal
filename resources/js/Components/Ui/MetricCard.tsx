import { ReactNode } from 'react';

type Tone = 'primary' | 'success' | 'warning' | 'neutral';

type MetricCardProps = {
    label: string;
    value: number | string;
    hint?: string;
    icon?: ReactNode;
    tone?: Tone;
};

const toneChip: Record<Tone, string> = {
    primary: 'bg-primary-50 text-primary dark:bg-primary-900/30 dark:text-primary-300',
    success: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
    warning: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
    neutral: 'bg-[color:var(--app-surface-muted)] text-[color:var(--app-muted-foreground)]',
};

/** EUISIS StatCard: a flat KPI tile. The value stays neutral; the tone accents only the icon chip. */
export default function MetricCard({ label, value, hint, icon, tone = 'primary' }: MetricCardProps) {
    return (
        <div className="rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-5">
            <div className="flex items-start justify-between gap-3">
                <p className="truncate text-sm font-medium text-[color:var(--app-muted-foreground)]">{label}</p>
                {icon ? (
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg [&_svg]:h-[18px] [&_svg]:w-[18px] ${toneChip[tone]}`}>{icon}</div>
                ) : null}
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[color:var(--app-foreground)]">{value}</p>
            {hint ? <div className="mt-1 text-xs text-[color:var(--app-muted-foreground)]">{hint}</div> : null}
        </div>
    );
}
