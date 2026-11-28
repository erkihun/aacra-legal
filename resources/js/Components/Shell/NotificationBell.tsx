import { BellIcon } from '@/Components/NavIcons';
import { useDateFormatter } from '@/lib/dates';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const actionCls = 'text-xs font-medium text-primary underline-offset-4 hover:underline disabled:pointer-events-none disabled:opacity-50';

/**
 * The EUISIS top-bar bell: an unread badge and a panel with the newest
 * notifications, mark-as-read, open, and a link to the full list.
 */
export default function NotificationBell() {
    const { props } = usePage<PageProps>();
    const { t } = useI18n();
    const { formatDateTime } = useDateFormatter();
    const [busy, setBusy] = useState(false);
    const unread = props.notificationSummary?.unread_count ?? 0;
    const items = props.notificationSummary?.recent ?? [];

    const markRead = (id?: string, then?: string | null) => {
        setBusy(true);
        router.patch(id ? route('notifications.read', id) : route('notifications.read-all'), {}, {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => {
                setBusy(false);
                if (then) router.visit(then);
            },
        });
    };

    return (
        <Popover className="relative">
            <PopoverButton
                aria-label={unread > 0 ? `${t('notifications.title')} (${unread})` : t('notifications.title')}
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[color:var(--app-muted-foreground)] transition-colors duration-150 hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
                <BellIcon className="h-5 w-5" aria-hidden="true" />
                {unread > 0 ? (
                    <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4 text-white">
                        {unread > 99 ? '99+' : unread}
                    </span>
                ) : null}
            </PopoverButton>
            <PopoverPanel
                anchor="bottom end"
                className="z-50 w-96 max-w-[calc(100vw-1rem)] rounded-panel border border-[color:var(--app-border)] bg-[color:var(--app-surface)] text-[color:var(--app-foreground)] shadow-xl outline-none [--anchor-gap:8px] [--anchor-padding:8px]"
            >
                {({ close }) => (
                    <>
                        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--app-border)] p-4">
                            <h2 className="text-sm font-semibold">
                                {t('notifications.title')} {unread > 0 ? <span className="text-xs text-[color:var(--app-muted-foreground)]">({unread})</span> : null}
                            </h2>
                            <button type="button" data-no-icon className={actionCls} disabled={busy || !unread} onClick={() => markRead()}>
                                {t('notifications.mark_all_read')}
                            </button>
                        </div>
                        {items.length === 0 ? (
                            <p className="p-8 text-center text-sm text-[color:var(--app-muted-foreground)]">{t('notifications.empty')}</p>
                        ) : (
                            <ul className="max-h-[min(60vh,28rem)] divide-y divide-[color:var(--app-border)] overflow-y-auto overscroll-contain">
                                {items.map((notice) => {
                                    const isUnread = !notice.read_at;
                                    return (
                                        <li key={notice.id} className={`p-4 ${isUnread ? 'bg-[color:var(--app-surface-muted)]' : ''}`}>
                                            <div className="flex items-start gap-2">
                                                {isUnread ? <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label={t('notifications.unread')} /> : null}
                                                <div className="min-w-0 flex-1">
                                                    <p className="break-words text-sm font-semibold">{notice.title || t('notifications.title')}</p>
                                                    {notice.message ? (
                                                        <p className="mt-1 whitespace-pre-line break-words text-sm text-[color:var(--app-muted-foreground)]">{notice.message}</p>
                                                    ) : null}
                                                    <span className="mt-2 block text-xs text-[color:var(--app-muted-foreground)]">{formatDateTime(notice.created_at)}</span>
                                                    <div className="mt-2 flex gap-2">
                                                        {isUnread ? (
                                                            <button type="button" data-no-icon className={actionCls} disabled={busy} onClick={() => markRead(notice.id)}>
                                                                {t('notifications.mark_read')}
                                                            </button>
                                                        ) : null}
                                                        {notice.url ? (
                                                            <button
                                                                type="button"
                                                                data-no-icon
                                                                className={actionCls}
                                                                disabled={busy}
                                                                onClick={() => {
                                                                    close();
                                                                    if (isUnread) markRead(notice.id, notice.url);
                                                                    else router.visit(notice.url!);
                                                                }}
                                                            >
                                                                {t('notifications.open')}
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                        <div className="border-t border-[color:var(--app-border)] p-2 text-center">
                            <Link href={route('notifications.index')} onClick={() => close()} className={actionCls}>
                                {t('common.view_all')}
                            </Link>
                        </div>
                    </>
                )}
            </PopoverPanel>
        </Popover>
    );
}
