import ChartCard from '@/Components/Dashboard/ChartCard';
import { ColumnChart, DonutChart, SERIES, StackedBarsChart, TrendChart } from '@/Components/Dashboard/Charts';
import MetricCard from '@/Components/Ui/MetricCard';
import PageContainer from '@/Components/Ui/PageContainer';
import SectionHeader from '@/Components/Ui/SectionHeader';
import StatusBadge from '@/Components/Ui/StatusBadge';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useDateFormatter } from '@/lib/dates';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

type DashboardProps = {
    role_context: {
        key: string;
        label: string;
        description: string;
    };
    requester_summary?: {
        total: number;
        pending: number;
        returned: number;
        completed: number;
    } | null;
    metrics: {
        open_cases: number;
        upcoming_hearings: number;
        pending_director_approvals: number;
        advisory_awaiting_assignment: number;
        overdue_advisory_requests: number;
        judgments_recorded_this_month: number;
        closed_matters_this_month: number;
        open_complaints: number;
        escalated_complaints: number;
        monthly_completions: {
            advisory: number;
            cases: number;
            complaints: number;
        };
    };
    cases_by_status: Array<{
        key?: string | null;
        status: string;
        total: number;
    }>;
    advisories_by_status: Array<{ key: string; total: number }>;
    complaints_by_status: Array<{ key: string; total: number }>;
    monthly_trend: Array<{ month: string; advisory: number; cases: number; complaints: number }>;
    work_by_expert: Array<{
        id: string;
        name: string;
        advisory: number;
        cases: number;
    }>;
    recent_advisories: Array<{
        id: string;
        request_number: string;
        subject: string;
        status: string;
        due_date?: string | null;
    }>;
    recent_cases: Array<{
        id: string;
        case_number: string;
        plaintiff: string;
        status: string;
        next_hearing_date?: string | null;
    }>;
    recent_complaints: Array<{
        id: string;
        complaint_number: string;
        subject: string;
        status: string;
        department_response_deadline_at?: string | null;
    }>;
    recently_updated_matters: Array<{
        id: string;
        module: string;
        reference: string;
        subject: string;
        status: string;
        updated_at?: string | null;
        route: string;
    }>;
};

function dashboardIcon(path: string) {
    return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d={path} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export default function Dashboard({
    role_context,
    requester_summary,
    metrics,
    cases_by_status,
    advisories_by_status = [],
    complaints_by_status = [],
    monthly_trend = [],
    work_by_expert,
    recent_advisories,
    recent_cases,
    recent_complaints,
    recently_updated_matters,
}: DashboardProps) {
    const { t, locale } = useI18n();
    const { formatDate } = useDateFormatter();
    const { props } = usePage<PageProps>();
    const permissions = props.auth.user?.permissions ?? [];
    const canViewReports = permissions.includes('reports.view');
    const canViewAdvisory = permissions.includes('advisory.view_any') || permissions.includes('advisory.view_own') || permissions.includes('advisory-requests.view');
    const canViewCases = permissions.includes('cases.view_any') || permissions.includes('cases.view_own') || permissions.includes('legal-cases.view');
    const canViewComplaints =
        permissions.includes('complaints.view') ||
        permissions.includes('complaints.view_all') ||
        permissions.includes('complaints.view_department') ||
        permissions.includes('complaints.view_own');
    const canCreateAdvisory = permissions.includes('advisory.create') || permissions.includes('advisory-requests.create');
    const monthFormat = new Intl.DateTimeFormat(locale === 'am' ? 'am-ET' : 'en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' });
    const trendData = monthly_trend.map((item) => ({
        ...item,
        label: monthFormat.format(new Date(`${item.month}-01T12:00:00Z`)),
    }));
    const trendSeries = [
        canViewAdvisory && { key: 'advisory', label: t('dashboard.advisory_label'), color: SERIES.advisory },
        canViewCases && { key: 'cases', label: t('dashboard.cases_label'), color: SERIES.cases },
        canViewComplaints && { key: 'complaints', label: t('dashboard.complaints_label'), color: SERIES.complaints },
    ].filter(Boolean) as Array<{ key: string; label: string; color: string }>;
    const statusLabel = (key?: string | null) => (key ? t(`status.${key}`) : t('common.not_available'));
    const toSlices = (rows: Array<{ key?: string | null; total: number }>) =>
        rows.map((row, index) => ({ key: row.key ?? `unknown-${index}`, label: statusLabel(row.key), value: row.total }));
    const workloadData = work_by_expert.slice(0, 8).map((expert) => ({ name: expert.name, advisory: expert.advisory, cases: expert.cases }));
    const completions = [
        canViewAdvisory && { key: 'advisory', label: t('dashboard.advisory_label'), value: metrics.monthly_completions.advisory, color: SERIES.advisory },
        canViewCases && { key: 'cases', label: t('dashboard.cases_label'), value: metrics.monthly_completions.cases, color: SERIES.cases },
        canViewComplaints && { key: 'complaints', label: t('dashboard.complaints_label'), value: metrics.monthly_completions.complaints, color: SERIES.complaints },
    ].filter(Boolean) as Array<{ key: string; label: string; value: number; color: string }>;
    const distributions = [
        canViewCases && { key: 'cases', title: t('dashboard.cases_by_status'), href: route('cases.index'), slices: toSlices(cases_by_status), empty: t('dashboard.no_case_data') },
        canViewAdvisory && { key: 'advisory', title: t('dashboard.advisories_by_status'), href: route('advisory.index'), slices: toSlices(advisories_by_status), empty: t('dashboard.no_advisory_data') },
        canViewComplaints && { key: 'complaints', title: t('dashboard.complaints_by_status'), href: route('complaints.index'), slices: toSlices(complaints_by_status), empty: t('dashboard.no_complaint_data') },
    ].filter(Boolean) as Array<{ key: string; title: string; href: string; slices: Array<{ key: string; label: string; value: number }>; empty: string }>;
    const isRequesterDashboard = role_context.key === 'department_requester' && requester_summary !== null;
    const requesterSummary = requester_summary ?? {
        total: 0,
        pending: 0,
        returned: 0,
        completed: 0,
    };

    return (
        <AuthenticatedLayout breadcrumbs={[{ label: t('navigation.dashboard') }]}>
            <Head title={t('navigation.dashboard')} />

            <PageContainer>
                <SectionHeader
                    eyebrow={t(`dashboard.role.${role_context.key}`)}
                    title={t('dashboard.title')}
                    description={t(`dashboard.role_description.${role_context.key}`)}
                    action={
                        isRequesterDashboard && canCreateAdvisory ? (
                            <Link href={route('advisory.create')} className="btn-base btn-primary focus-ring">
                                {t('advisory.new_request')}
                            </Link>
                        ) : undefined
                    }
                />

                {isRequesterDashboard ? (
                    <>
                        <div className="stat-grid">
                            <MetricCard
                                label={t('public.portal.total_requests')}
                                value={requesterSummary.total}
                                icon={dashboardIcon('M7 5.5h10A1.5 1.5 0 0 1 18.5 7v10a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 17V7A1.5 1.5 0 0 1 7 5.5Z')}
                            />
                            <MetricCard
                                tone="warning"
                                label={t('public.portal.pending_requests')}
                                value={requesterSummary.pending}
                                icon={dashboardIcon('M12 7.5v5l3 1.5M20 12A8 8 0 1 1 4 12a8 8 0 0 1 16 0Z')}
                            />
                            <MetricCard
                                tone="critical"
                                label={t('public.portal.returned_requests')}
                                value={requesterSummary.returned}
                                icon={dashboardIcon('M8 12h8m0 0-3-3m3 3-3 3M20 12A8 8 0 1 1 4 12a8 8 0 0 1 16 0Z')}
                            />
                            <MetricCard
                                tone="success"
                                label={t('public.portal.completed_requests')}
                                value={requesterSummary.completed}
                                icon={dashboardIcon('M7.5 12.5 10.5 15.5 16.5 8.5')}
                            />
                        </div>

                        <div className="grid gap-4 xl:grid-cols-[0.9fr,1.1fr]">
                            <ChartCard title={t('public.portal.quick_actions')}>
                                <div className="grid gap-3">
                                    {canCreateAdvisory ? (
                                        <QuickLink href={route('advisory.create')} title={t('public.actions.submit_request')} hint={t('public.portal.submit_request_hint')} />
                                    ) : null}
                                    {canViewAdvisory ? (
                                        <QuickLink href={route('advisory.index')} title={t('public.actions.track_requests')} hint={t('public.portal.track_request_hint')} />
                                    ) : null}
                                    <QuickLink href={route('notifications.index')} title={t('navigation.notifications')} hint={t('public.portal.notifications_hint')} />
                                </div>
                            </ChartCard>

                            <MatterList
                                title={t('public.portal.status_tracking_title')}
                                emptyLabel={t('dashboard.no_recent_advisories')}
                                items={recent_advisories.map((item) => ({
                                    id: item.id,
                                    href: route('advisory.show', { advisoryRequest: item.id }),
                                    reference: item.request_number,
                                    subject: item.subject,
                                    secondary: item.due_date ? `${t('dashboard.due_date')}: ${formatDate(item.due_date)}` : t('dashboard.no_due_date'),
                                    status: item.status,
                                }))}
                            />
                        </div>
                    </>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                        <MetricCard
                            label={t('dashboard.metrics.open_cases')}
                            value={metrics.open_cases}
                            icon={dashboardIcon('M7 6.5h10A1.5 1.5 0 0 1 18.5 8v8A1.5 1.5 0 0 1 17 17.5H7A1.5 1.5 0 0 1 5.5 16V8A1.5 1.5 0 0 1 7 6.5Z')}
                        />
                        <MetricCard
                            label={t('dashboard.metrics.upcoming_hearings')}
                            value={metrics.upcoming_hearings}
                            hint={t('dashboard.hint.next_14_days')}
                            icon={dashboardIcon('M8 4.5v3M16 4.5v3M5.5 9.5h13M7 6.5h10A1.5 1.5 0 0 1 18.5 8v9A1.5 1.5 0 0 1 17 18.5H7A1.5 1.5 0 0 1 5.5 17V8A1.5 1.5 0 0 1 7 6.5Z')}
                        />
                        <MetricCard
                            tone="warning"
                            label={t('dashboard.metrics.pending_director_approvals')}
                            value={metrics.pending_director_approvals}
                            icon={dashboardIcon('M12 7.5v5l3 1.5M20 12A8 8 0 1 1 4 12a8 8 0 0 1 16 0Z')}
                        />
                        <MetricCard
                            tone={metrics.overdue_advisory_requests > 0 ? 'critical' : 'neutral'}
                            label={t('dashboard.metrics.overdue_advisory_requests')}
                            value={metrics.overdue_advisory_requests}
                            icon={dashboardIcon('M12 7v5m0 4h.01M5.8 19h12.4c1.1 0 1.8-1.2 1.3-2.15L13.3 6.2c-.55-1-1.95-1-2.5 0L4.5 16.85C4 17.8 4.7 19 5.8 19Z')}
                        />
                        <MetricCard
                            tone="neutral"
                            label={t('dashboard.open_complaints')}
                            value={metrics.open_complaints}
                            icon={dashboardIcon('M6.5 6.5h11A1.5 1.5 0 0 1 19 8v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 16V8a1.5 1.5 0 0 1 1.5-1.5Zm2.5 3h6m-6 3h6')}
                        />
                        <MetricCard
                            tone={metrics.escalated_complaints > 0 ? 'warning' : 'neutral'}
                            label={t('dashboard.escalated_complaints')}
                            value={metrics.escalated_complaints}
                            icon={dashboardIcon('M12 6v12m0-12 4 4m-4-4-4 4')}
                        />
                    </div>
                )}

                {trendSeries.length > 0 ? (
                    <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr),minmax(0,1fr)]">
                        <ChartCard title={t('dashboard.trend_title')} description={t('dashboard.trend_description')}>
                            <TrendChart data={trendData} series={trendSeries} />
                        </ChartCard>

                        <ChartCard
                            title={t('dashboard.monthly_delivery_title')}
                            description={t('dashboard.monthly_delivery_description')}
                            footer={
                                <dl className="grid grid-cols-3 gap-3 text-center">
                                    <Fact label={t('dashboard.metrics.closed_this_month')} value={metrics.closed_matters_this_month} />
                                    <Fact label={t('dashboard.metrics.judgments_this_month')} value={metrics.judgments_recorded_this_month} />
                                    <Fact label={t('dashboard.metrics.awaiting_assignment')} value={metrics.advisory_awaiting_assignment} />
                                </dl>
                            }
                        >
                            <ColumnChart data={completions} />
                        </ChartCard>
                    </div>
                ) : null}

                {distributions.length > 0 ? (
                    <div className={`grid gap-4 ${distributions.length === 1 ? '' : distributions.length === 2 ? 'lg:grid-cols-2' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
                        {distributions.map((item) => (
                            <ChartCard key={item.key} title={item.title} href={item.href} linkLabel={t('common.view_all')}>
                                <DonutChart data={item.slices} totalLabel={t('dashboard.total')} emptyLabel={item.empty} />
                            </ChartCard>
                        ))}
                    </div>
                ) : null}

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr),minmax(0,0.9fr)]">
                    <ChartCard
                        title={t('dashboard.workload_by_expert')}
                        description={t('dashboard.workload_description')}
                        href={canViewReports ? route('reports.index') : undefined}
                        linkLabel={canViewReports ? t('dashboard.open_reports') : undefined}
                    >
                        <StackedBarsChart
                            data={workloadData}
                            series={[
                                { key: 'advisory', label: t('dashboard.advisory_label'), color: SERIES.advisory },
                                { key: 'cases', label: t('dashboard.cases_label'), color: SERIES.cases },
                            ]}
                            emptyLabel={t('dashboard.no_workload_data')}
                        />
                    </ChartCard>

                    <MatterList
                        title={t('dashboard.recently_updated')}
                        emptyLabel={t('dashboard.no_recent_updates')}
                        items={recently_updated_matters.map((matter) => ({
                            id: `${matter.module}-${matter.id}`,
                            href: matter.route,
                            reference: `${matter.module} · ${matter.reference}`,
                            subject: matter.subject,
                            secondary: formatDate(matter.updated_at),
                            status: matter.status,
                        }))}
                    />
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {canViewAdvisory ? (
                        <MatterList
                            title={t('dashboard.recent_advisories')}
                            emptyLabel={t('dashboard.no_recent_advisories')}
                            href={route('advisory.index')}
                            hrefLabel={t('common.view_all')}
                            items={recent_advisories.map((item) => ({
                                id: item.id,
                                href: route('advisory.show', { advisoryRequest: item.id }),
                                reference: item.request_number,
                                subject: item.subject,
                                secondary: item.due_date ? `${t('dashboard.due_date')}: ${formatDate(item.due_date)}` : t('dashboard.no_due_date'),
                                status: item.status,
                            }))}
                        />
                    ) : null}

                    {canViewCases ? (
                        <MatterList
                            title={t('dashboard.recent_cases')}
                            emptyLabel={t('dashboard.no_recent_cases')}
                            href={route('cases.index')}
                            hrefLabel={t('common.view_all')}
                            items={recent_cases.map((item) => ({
                                id: item.id,
                                href: route('cases.show', item.id),
                                reference: item.case_number,
                                subject: item.plaintiff,
                                secondary: item.next_hearing_date ? `${t('dashboard.next_hearing')}: ${formatDate(item.next_hearing_date)}` : t('dashboard.no_hearing_scheduled'),
                                status: item.status,
                            }))}
                        />
                    ) : null}

                    {canViewComplaints ? (
                        <MatterList
                            title={t('dashboard.recent_complaints')}
                            emptyLabel={t('dashboard.no_recent_complaints')}
                            href={route('complaints.index')}
                            hrefLabel={t('common.view_all')}
                            items={recent_complaints.map((item) => ({
                                id: item.id,
                                href: route('complaints.show', item.id),
                                reference: item.complaint_number,
                                subject: item.subject,
                                secondary: item.department_response_deadline_at
                                    ? `${t('dashboard.response_deadline')}: ${formatDate(item.department_response_deadline_at)}`
                                    : t('dashboard.no_response_deadline'),
                                status: item.status,
                            }))}
                        />
                    ) : null}
                </div>
            </PageContainer>
        </AuthenticatedLayout>
    );
}

function Fact({ label, value }: { label: string; value: number }) {
    return (
        <div className="min-w-0">
            <dd className="text-lg font-semibold tabular-nums text-[color:var(--app-foreground)]">{value}</dd>
            <dt className="mt-0.5 text-[11px] leading-tight text-[color:var(--app-muted-foreground)]">{label}</dt>
        </div>
    );
}

function QuickLink({ href, title, hint }: { href: string; title: string; hint: string }) {
    return (
        <Link
            href={href}
            className="block rounded-md border border-[color:var(--app-border)] px-4 py-3 transition-colors hover:border-[color:var(--app-border-strong)] hover:bg-[color:var(--app-surface-muted)]"
        >
            <p className="text-sm font-semibold text-[color:var(--app-foreground)]">{title}</p>
            <p className="mt-1 text-xs text-[color:var(--app-muted-foreground)]">{hint}</p>
        </Link>
    );
}

function MatterList({
    title,
    href,
    hrefLabel,
    emptyLabel,
    items,
}: {
    title: string;
    href?: string;
    hrefLabel?: string;
    emptyLabel: string;
    items: Array<{
        id: string;
        href: string;
        reference: string;
        subject: string;
        secondary: string;
        status: string;
    }>;
}) {
    return (
        <ChartCard title={title} href={href} linkLabel={hrefLabel} flush>
            {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-[color:var(--app-muted-foreground)] sm:px-5">{emptyLabel}</p>
            ) : (
                // EUISIS RecentActivityFeed: divided rows inside the panel, a wash on hover.
                <ul className="divide-y divide-[color:var(--app-border)]">
                    {items.map((item) => (
                        <li key={item.id}>
                            <Link href={item.href} className="block px-4 py-3 transition-colors hover:bg-[color:var(--app-surface-muted)] sm:px-5">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <p className="truncate text-xs text-[color:var(--app-muted-foreground)]">{item.reference}</p>
                                        <p className="mt-0.5 truncate text-sm font-medium text-[color:var(--app-foreground)]">{item.subject}</p>
                                        <p className="mt-0.5 text-xs text-[color:var(--app-muted-foreground)]">{item.secondary}</p>
                                    </div>
                                    <StatusBadge value={item.status} />
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </ChartCard>
    );
}
