import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { Fragment, MouseEvent, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n';
import { actionGlyphName, actionIcon } from '@/lib/actionIcons';
import EmptyState from './EmptyState';

/** One entry of a row's ⋮ menu (EUISIS AppActionMenu). */
export type RowAction = {
    label: string;
    href?: string;
    /** Inertia method for an href; anything but GET renders the link as a button. */
    method?: 'get' | 'post' | 'put' | 'patch' | 'delete';
    onClick?: () => void;
    tone?: 'default' | 'warning' | 'danger';
    icon?: ReactNode;
    disabled?: boolean;
    title?: string;
    /** If explicitly false, the item is hidden. */
    show?: boolean;
    separatorBefore?: boolean;
    /** Open the link in a new tab (printable views). */
    external?: boolean;
    /** The link returns a file: a plain anchor saves it, where an Inertia visit would show its raw bytes. */
    download?: boolean;
};

type Column<T> = {
    key: string;
    header: string;
    cell: (row: T) => ReactNode;
    mobileLabel?: string;
    className?: string;
    align?: 'left' | 'right' | 'center';
};

const alignClass = { left: 'text-left', right: 'text-right', center: 'text-center' } as const;

/** The EUISIS admin list: a bordered table card, muted header row, row hover and a ⋮ menu per row. */
export default function DataTable<T>({
    columns,
    rows,
    rowKey,
    emptyTitle,
    emptyDescription,
    actions,
    footer,
}: {
    columns: Column<T>[];
    rows: T[];
    rowKey: (row: T, index: number) => string;
    emptyTitle: string;
    emptyDescription?: string;
    actions?: (row: T) => RowAction[];
    /** Pagination or a summary, drawn inside the card under the rows. */
    footer?: ReactNode;
}) {
    const { t } = useI18n();

    return (
        <div className="table-shell">
            {rows.length === 0 ? (
                <EmptyState bare title={emptyTitle} description={emptyDescription} />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-full text-left text-sm text-[color:var(--app-foreground)]">
                        <thead className="table-header border-b border-[color:var(--app-border)]">
                            <tr>
                                {columns.map((column) => (
                                    <th
                                        key={column.key}
                                        scope="col"
                                        className={cn(
                                            'whitespace-nowrap [padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)] text-xs font-medium text-[color:var(--app-muted-foreground)]',
                                            alignClass[column.align ?? 'left'],
                                        )}
                                    >
                                        {column.header}
                                    </th>
                                ))}
                                {actions ? (
                                    <th scope="col" className="w-12 [padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)]">
                                        <span className="sr-only">{t('common.actions')}</span>
                                    </th>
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
                                                '[padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)] text-sm text-[color:var(--app-foreground)]',
                                                alignClass[column.align ?? 'left'],
                                                column.className,
                                            )}
                                        >
                                            {column.cell(row)}
                                        </td>
                                    ))}
                                    {actions ? (
                                        <td className="[padding-block:var(--table-cell-padding-y)] [padding-inline:var(--table-cell-padding-x)]">
                                            <div className="flex justify-end">
                                                <ActionMenu items={actions(row)} />
                                            </div>
                                        </td>
                                    ) : null}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {footer ? <div className="border-t border-[color:var(--app-border)] px-4 py-3">{footer}</div> : null}
        </div>
    );
}

const toneClasses = {
    default: { text: 'text-[color:var(--app-foreground)]', focus: 'data-[focus]:bg-[color:var(--app-surface-muted)]' },
    warning: { text: 'text-amber-700 dark:text-amber-400', focus: 'data-[focus]:bg-amber-50 dark:data-[focus]:bg-amber-900/20' },
    danger: { text: 'text-red-700 dark:text-red-400', focus: 'data-[focus]:bg-red-50 dark:data-[focus]:bg-red-900/20' },
} as const;

const stop = (event: MouseEvent) => event.stopPropagation();

/**
 * The EUISIS ⋮ menu: one 32px trigger at the end of a row (or card) that opens
 * the record's actions. Hidden items are dropped; with none left nothing renders.
 */
export function ActionMenu({ items, label }: { items: RowAction[]; label?: string }) {
    const { t } = useI18n();
    const visible = items.filter((item) => item.show !== false);
    if (!visible.length) return null;
    const name = label ?? t('common.actions');

    return (
        <Menu as="div" className="relative inline-block text-left">
            <MenuButton
                onClick={stop}
                aria-label={name}
                title={name}
                className="inline-flex h-8 w-8 items-center justify-center rounded-control text-[color:var(--app-muted-foreground)] transition-colors hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary data-[open]:bg-[color:var(--app-surface-muted)] data-[open]:text-[color:var(--app-foreground)]"
            >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                    <circle cx="12" cy="5" r="1.6" />
                    <circle cx="12" cy="12" r="1.6" />
                    <circle cx="12" cy="19" r="1.6" />
                </svg>
            </MenuButton>
            <MenuItems
                transition
                anchor="bottom end"
                onClick={stop}
                className="z-50 w-48 origin-top-right rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-1 shadow-lg transition duration-100 ease-out [--anchor-gap:4px] focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0"
            >
                {visible.map((item, index) => {
                    // A removal reads as one without each page saying so (EUISIS pages pass variant: 'danger').
                    const tone = toneClasses[item.tone ?? (actionGlyphName(item.label) === 'trash' ? 'danger' : 'default')];
                    const itemClass = cn(
                        'flex w-full items-center gap-2 whitespace-nowrap rounded-control px-3 py-2 text-left text-sm',
                        tone.text,
                        tone.focus,
                        item.disabled && 'cursor-not-allowed opacity-50',
                    );
                    const glyph = (
                        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">
                            {item.icon !== undefined ? item.icon : actionIcon(item.label)}
                        </span>
                    );

                    return (
                        <Fragment key={`${item.label}-${index}`}>
                            {item.separatorBefore ? <div className="my-1 border-t border-[color:var(--app-border)]" /> : null}
                            <MenuItem disabled={item.disabled}>
                                {item.href && item.external ? (
                                    <a href={item.href} target="_blank" rel="noreferrer" className={itemClass} title={item.title}>
                                        {glyph}
                                        {item.label}
                                    </a>
                                ) : item.href && item.download ? (
                                    <a href={item.href} download className={itemClass} title={item.title}>
                                        {glyph}
                                        {item.label}
                                    </a>
                                ) : item.href ? (
                                    <Link
                                        href={item.href}
                                        method={item.method ?? 'get'}
                                        as={item.method && item.method !== 'get' ? 'button' : 'a'}
                                        className={itemClass}
                                        title={item.title}
                                    >
                                        {glyph}
                                        {item.label}
                                    </Link>
                                ) : (
                                    <button type="button" onClick={item.onClick} disabled={item.disabled} className={itemClass} title={item.title}>
                                        {glyph}
                                        {item.label}
                                    </button>
                                )}
                            </MenuItem>
                        </Fragment>
                    );
                })}
            </MenuItems>
        </Menu>
    );
}
