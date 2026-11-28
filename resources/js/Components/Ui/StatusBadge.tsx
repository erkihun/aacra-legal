import { useI18n } from '@/lib/i18n';

type StatusBadgeProps = {
    value?: string | null;
    label?: string | null;
};

type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/* EUISIS badge tones (packages/euisis-ui feedback.tsx). */
const tones: Record<Tone, string> = {
    neutral: 'bg-[color:var(--app-surface-muted)] text-[color:var(--app-foreground)] ring-[color:var(--app-border-strong)]',
    info: 'bg-primary-50 text-primary-800 ring-primary-200 dark:bg-primary-950 dark:text-primary-200 dark:ring-primary-800',
    success: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900',
    warning: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900',
    danger: 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900',
};

const toneMap: Record<string, Tone> = {
    submitted: 'info',
    under_director_review: 'warning',
    returned: 'warning',
    rejected: 'danger',
    assigned_to_team_leader: 'info',
    assigned_to_expert: 'info',
    in_progress: 'info',
    responded: 'success',
    assigned_to_department: 'info',
    in_department_review: 'info',
    department_responded: 'success',
    escalated_to_committee: 'warning',
    under_committee_review: 'warning',
    committee_decided: 'info',
    resolved: 'success',
    closed: 'success',
    intake: 'neutral',
    awaiting_decision: 'warning',
    decided: 'info',
    appealed: 'warning',
    critical: 'danger',
    high: 'warning',
    medium: 'info',
    low: 'neutral',
    approved: 'success',
    pending: 'warning',
    active: 'success',
    inactive: 'neutral',
    draft: 'neutral',
    published: 'success',
    archived: 'neutral',
    cancelled: 'danger',
    failed: 'danger',
    completed: 'success',
};

/** The one status badge: a squared chip on the control radius, as in EUISIS. */
export default function StatusBadge({ value, label }: StatusBadgeProps) {
    const { t } = useI18n();
    const normalized = value ?? 'pending';
    const tone = toneMap[normalized] ?? 'neutral';
    const translated = t(`status.${normalized}`);
    const text = label ?? (translated === `status.${normalized}` ? normalized.replaceAll('_', ' ') : translated);

    return (
        <span className={`badge inline-flex items-center rounded-control px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${tones[tone]}`}>
            {text}
        </span>
    );
}
