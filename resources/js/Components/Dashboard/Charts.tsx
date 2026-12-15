import UserAvatar from '@/Components/UserAvatar';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

/*
 * Dashboard charts on the EUISIS recipe: hairline grid, muted 12px axes, no
 * animation, a surface-coloured tooltip. Colours are CSS variables so the
 * charts follow the brand colour and the light/dark theme without a reload.
 */
const GRID = 'var(--app-border)';
const AXIS = 'var(--app-muted-foreground)';

export const SERIES = {
    advisory: 'var(--color-primary-500)',
    cases: '#0f766e',
};

/* Status colours keep the StatusBadge meaning: done is green, waiting is amber, refused is red. */
const STATUS_COLORS: Record<string, string> = {
    intake: '#64748b',
    submitted: '#64748b',
    under_director_review: '#d97706',
    awaiting_decision: '#d97706',
    returned: '#eab308',
    appealed: '#eab308',
    assigned_to_team_leader: 'var(--color-primary-300)',
    assigned_to_expert: 'var(--color-primary-400)',
    in_progress: 'var(--color-primary-500)',
    decided: '#0891b2',
    responded: '#059669',
    closed: '#047857',
    rejected: '#dc2626',
};
const FALLBACK = ['var(--color-primary-500)', '#0f766e', '#c2410c', '#7c3aed', '#0891b2', '#64748b'];

export function statusColor(key: string, index: number) {
    return STATUS_COLORS[key] ?? FALLBACK[index % FALLBACK.length];
}

const tooltipStyle = {
    contentStyle: {
        background: 'var(--app-surface)',
        border: '1px solid var(--app-border)',
        borderRadius: 8,
        color: 'var(--app-foreground)',
        fontSize: 12,
        boxShadow: '0 4px 16px rgb(15 23 42 / 0.08)',
    },
    labelStyle: { color: 'var(--app-foreground)', fontWeight: 600, marginBottom: 4 },
    itemStyle: { color: 'var(--app-foreground)', padding: 0 },
    cursor: { fill: 'var(--app-surface-muted)' },
};

const legendStyle = { fontSize: 12, color: AXIS, paddingTop: 8 };

export type Series = { key: string; label: string; color: string };

/** Matters opened per month, one soft area per module. */
export function TrendChart({ data, series, height = 260 }: { data: Array<Record<string, number | string>>; series: Series[]; height?: number }) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                <defs>
                    {series.map((s) => (
                        <linearGradient key={s.key} id={`trend-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
                            <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                        </linearGradient>
                    ))}
                </defs>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: AXIS }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: AXIS }} axisLine={false} tickLine={false} width={40} />
                <Tooltip {...tooltipStyle} cursor={{ stroke: AXIS, strokeWidth: 1 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={legendStyle} />
                {series.map((s) => (
                    <Area
                        key={s.key}
                        type="monotone"
                        dataKey={s.key}
                        name={s.label}
                        stroke={s.color}
                        strokeWidth={2}
                        fill={`url(#trend-${s.key})`}
                        dot={{ r: 3, fill: 'var(--app-surface)', stroke: s.color, strokeWidth: 2 }}
                        activeDot={{ r: 5, fill: s.color, stroke: 'var(--app-surface)', strokeWidth: 2 }}
                        isAnimationActive={false}
                    />
                ))}
            </AreaChart>
        </ResponsiveContainer>
    );
}

export type Slice = { key: string; label: string; value: number };

/** A ring with the total in the middle and a legend that lists every share. */
export function DonutChart({ data, totalLabel, emptyLabel }: { data: Slice[]; totalLabel: string; emptyLabel: string }) {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    if (total === 0) {
        return <EmptyChart label={emptyLabel} />;
    }

    return (
        <div className="flex flex-col items-center gap-5">
            <div className="relative h-[168px] w-[168px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Tooltip {...tooltipStyle} />
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="label"
                            innerRadius={56}
                            outerRadius={80}
                            paddingAngle={data.length > 1 ? 2 : 0}
                            stroke="var(--app-surface)"
                            strokeWidth={2}
                            isAnimationActive={false}
                        >
                            {data.map((item, index) => (
                                <Cell key={item.key} fill={statusColor(item.key, index)} />
                            ))}
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                    <span className="text-2xl font-semibold tabular-nums text-[color:var(--app-foreground)]">{total}</span>
                    <span className="text-[11px] text-[color:var(--app-muted-foreground)]">{totalLabel}</span>
                </div>
            </div>
            <ul className="w-full min-w-0 space-y-2">
                {data.map((item, index) => (
                    <li key={item.key} className="flex items-center gap-2 text-xs">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: statusColor(item.key, index) }} aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-[color:var(--app-foreground)]" title={item.label}>
                            {item.label}
                        </span>
                        <span className="font-semibold tabular-nums text-[color:var(--app-foreground)]">{item.value}</span>
                        <span className="w-10 text-right tabular-nums text-[color:var(--app-muted-foreground)]">{Math.round((item.value / total) * 100)}%</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export type PersonRow = { id: string; name: string; avatarUrl?: string | null; [series: string]: number | string | null | undefined };

const PERSON_AXIS_WIDTH = 192;
const PERSON_ROW_HEIGHT = 44;
const AVATAR_SIZE = 30;

/** The axis label of one row: the person's photo (or initials) and name. */
function PersonTick({ x = 0, y = 0, payload, data }: { x?: number | string; y?: number | string; payload?: { value: string }; data: PersonRow[] }) {
    const person = data.find((row) => row.id === payload?.value);

    if (!person) {
        return null;
    }

    return (
        <foreignObject x={Number(x) - PERSON_AXIS_WIDTH + 8} y={Number(y) - PERSON_ROW_HEIGHT / 2} width={PERSON_AXIS_WIDTH - 8} height={PERSON_ROW_HEIGHT}>
            <div className="flex h-full items-center gap-2.5 pe-1" title={person.name}>
                <span className="flex shrink-0" aria-hidden="true">
                    <UserAvatar key={person.avatarUrl ?? 'initials'} src={person.avatarUrl} name={person.name} size={AVATAR_SIZE} />
                </span>
                <span className="line-clamp-2 min-w-0 text-xs leading-tight text-[color:var(--app-foreground)]">{person.name}</span>
            </div>
        </foreignObject>
    );
}

/** Horizontal stacked bars: one row per person with their photo, one segment per module. */
export function PeopleBarsChart({ data, series, emptyLabel }: { data: PersonRow[]; series: Series[]; emptyLabel: string }) {
    if (data.length === 0) {
        return <EmptyChart label={emptyLabel} />;
    }

    const height = Math.max(140, data.length * PERSON_ROW_HEIGHT + 56);

    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 4 }} barCategoryGap={8}>
                <CartesianGrid stroke={GRID} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: AXIS }} axisLine={false} tickLine={false} />
                <YAxis
                    type="category"
                    dataKey="id"
                    width={PERSON_AXIS_WIDTH}
                    interval={0}
                    tick={<PersonTick data={data} />}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip {...tooltipStyle} labelFormatter={(id) => data.find((row) => row.id === id)?.name ?? ''} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={legendStyle} />
                {series.map((s, index) => (
                    <Bar
                        key={s.key}
                        dataKey={s.key}
                        name={s.label}
                        stackId="load"
                        fill={s.color}
                        radius={index === series.length - 1 ? [0, 3, 3, 0] : 0}
                        maxBarSize={18}
                        isAnimationActive={false}
                    />
                ))}
            </BarChart>
        </ResponsiveContainer>
    );
}

/** Vertical bars, one per category, each in its own colour. */
export function ColumnChart({ data, height = 200 }: { data: Array<{ key: string; label: string; value: number; color: string }>; height?: number }) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: AXIS }} axisLine={false} tickLine={false} interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: AXIS }} axisLine={false} tickLine={false} width={40} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false} label={{ position: 'top', fontSize: 12, fill: 'var(--app-foreground)' }}>
                    {data.map((item) => (
                        <Cell key={item.key} fill={item.color} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}

export function EmptyChart({ label }: { label: string }) {
    return (
        <div className="grid min-h-[140px] place-content-center rounded-md border border-dashed border-[color:var(--app-border)] px-4 text-center text-sm text-[color:var(--app-muted-foreground)]">
            {label}
        </div>
    );
}
