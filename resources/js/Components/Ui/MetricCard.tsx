import { ReactNode } from 'react';

type Tone = 'primary' | 'success' | 'warning' | 'critical' | 'neutral';

type MetricCardProps = {
    label: string;
    value: number | string;
    hint?: ReactNode;
    icon?: ReactNode;
    tone?: Tone;
};

/*
 * EUISIS dashboard KpiCard: `card` is the light-theme tint with the tone's
 * 3px start stripe (card-tone-* in euisis-theme.css); icon tiles are solid in
 * light so they read on the tint.
 */
const toneStyles: Record<Tone, { card: string; icon: string }> = {
    primary: { card: 'card-tone-info', icon: 'bg-primary text-white dark:bg-primary/10 dark:text-primary' },
    success: { card: 'card-tone-success', icon: 'bg-emerald-700 text-white dark:bg-emerald-950/60 dark:text-emerald-400' },
    warning: { card: 'card-tone-warning', icon: 'bg-amber-700 text-white dark:bg-amber-950/60 dark:text-amber-400' },
    critical: { card: 'card-tone-danger', icon: 'bg-red-700 text-white dark:bg-red-950/60 dark:text-red-400' },
    neutral: {
        card: 'card-tone-neutral',
        icon: 'bg-[color:var(--app-muted-foreground)] text-white dark:bg-[color:var(--app-surface-muted)] dark:text-[color:var(--app-muted-foreground)]',
    },
};

export default function MetricCard({ label, value, hint, icon, tone = 'primary' }: MetricCardProps) {
    const style = toneStyles[tone] ?? toneStyles.neutral;

    return (
        <div className={`relative h-full min-h-[112px] min-w-0 overflow-hidden rounded-panel border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-4 transition-colors ${style.card}`}>
            <div className="relative z-[1] flex h-full flex-col">
                <div className="flex items-start justify-between gap-4">
                    <p className="min-w-0 whitespace-normal break-words text-xs font-medium leading-relaxed text-[color:var(--app-muted-foreground)] sm:text-sm">{label}</p>
                    {icon ? (
                        <span className={`hidden h-7 w-7 shrink-0 place-items-center rounded-md sm:grid [&_svg]:h-4 [&_svg]:w-4 ${style.icon}`} aria-hidden="true">
                            {icon}
                        </span>
                    ) : null}
                </div>
                <div className="flex items-end justify-between gap-3 pt-3">
                    <p className="break-words text-2xl font-semibold leading-tight tabular-nums tracking-tight text-gray-950 dark:text-white sm:text-3xl">{value}</p>
                </div>
                {hint ? <div className="mt-auto pt-3 text-xs text-[color:var(--app-muted-foreground)]">{hint}</div> : null}
            </div>
        </div>
    );
}
