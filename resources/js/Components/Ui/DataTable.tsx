import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n';
import EmptyState from './EmptyState';

type Action = {
    label: string;
    href?: string;
    onClick?: () => void;
};

type Column<T> = {
    key: string;
    header: string;
    cell: (row: T) => ReactNode;
    mobileLabel?: string;
    className?: string;
};

export default function DataTable<T>({
    columns,
    rows,
    rowKey,
    emptyTitle,
    emptyDescription,
    actions,
}: {
    columns: Column<T>[];
    rows: T[];
    rowKey: (row: T, index: number) => string;
    emptyTitle: string;
    emptyDescription: string;
    actions?: (row: T) => Action[];
}) {
    const { t } = useI18n();

    if (rows.length === 0) {
        return <EmptyState title={emptyTitle} description={emptyDescription} />;
    }

    return (
        <>
            <div className="table-shell hidden overflow-x-auto lg:block">
                <table className="min-w-full table-fixed text-left text-sm text-[color:var(--app-foreground)]">
                    <thead className="table-header border-b border-[color:var(--app-border)] text-left text-xs text-[color:var(--app-muted-foreground)]">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    className="[padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)] font-medium"
                                >
                                    {column.header}
                                </th>
                            ))}
                            {actions ? (
                                <th className="[padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)] text-right font-medium">{t('common.actions')}</th>
                            ) : null}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[color:var(--app-border)]">
                        {rows.map((row, index) => (
                            <tr key={rowKey(row, index)} className="align-top transition-colors hover:bg-[color:var(--app-surface-muted)]">
                                {columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={cn(
                                            '[padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)] text-sm text-[color:var(--text)]',
                                            column.className,
                                        )}
                                    >
                                        {column.cell(row)}
                                    </td>
                                ))}
                                {actions ? (
                                    <td className="[padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)] text-right">
                                        <RowActions actions={actions(row)} />
                                    </td>
                                ) : null}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="grid gap-4 lg:hidden">
                {rows.map((row, index) => (
                    <div key={rowKey(row, index)} className="space-y-3 rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-4">
                        {columns.map((column) => (
                            <div key={column.key} className="space-y-1">
                                <p className="text-xs font-medium text-[color:var(--app-muted-foreground)]">
                                    {column.mobileLabel ?? column.header}
                                </p>
                                <div className="text-sm text-[color:var(--text)]">{column.cell(row)}</div>
                            </div>
                        ))}
                        {actions ? (
                            <div className="border-t border-[color:var(--app-border)] pt-3">
                                <RowActions actions={actions(row)} />
                            </div>
                        ) : null}
                    </div>
                ))}
            </div>
        </>
    );
}

function RowActions({ actions }: { actions: Action[] }) {
    const { t } = useI18n();

    return (
        <Menu as="div" className="relative inline-block text-left">
            <MenuButton
                className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-md text-[color:var(--app-muted-foreground)] transition-colors hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)]"
                aria-label={t('common.actions')}
            >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                    <circle cx="5" cy="12" r="1.75" />
                    <circle cx="12" cy="12" r="1.75" />
                    <circle cx="19" cy="12" r="1.75" />
                </svg>
            </MenuButton>
            <MenuItems
                anchor="bottom end"
                className="z-50 w-48 rounded-panel border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-1.5 text-[color:var(--app-foreground)] shadow-lg outline-none [--anchor-gap:6px]"
            >
                {actions.map((action) => (
                    <MenuItem key={`${action.label}-${action.href ?? 'action'}`}>
                        {action.href ? (
                            <Link
                                href={action.href}
                                className="flex min-h-9 items-center rounded-md px-3 text-sm data-[focus]:bg-[color:var(--app-surface-muted)]"
                            >
                                {action.label}
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={action.onClick}
                                className="flex min-h-9 w-full items-center rounded-md px-3 text-left text-sm data-[focus]:bg-[color:var(--app-surface-muted)]"
                            >
                                {action.label}
                            </button>
                        )}
                    </MenuItem>
                ))}
            </MenuItems>
        </Menu>
    );
}
