import ApplicationLogo from '@/Components/ApplicationLogo';
import { ChevronDown, ChevronRight, SearchIcon, X } from '@/Components/NavIcons';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Link, usePage } from '@inertiajs/react';
import { ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react';
import { filterNavItem, homeItem, isItemActive, NavItem, navSections } from './navigation';

const GROUPS_STORAGE_KEY = 'ldms-sidebar-open-groups';

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--sidebar-accent)]';
const hoverSurface = 'hover:bg-[color:var(--sidebar-hover)]';
const selectedSurface = 'bg-[color:var(--sidebar-accent-wash)] text-[color:var(--sidebar-accent)]';

type Props = {
    onClose?: () => void;
    collapsed?: boolean;
    onToggleCollapse?: () => void;
};

/**
 * The EUISIS admin sidebar: brand block, menu filter, a home link, labelled
 * sections with collapsible groups, and the collapse control at the foot.
 * Collapsed, it becomes a 64px icon rail whose groups open as flyouts.
 */
export default function AppSidebar({ onClose, collapsed = false, onToggleCollapse }: Props) {
    const { props, url: pageUrl } = usePage<PageProps>();
    const { t } = useI18n();
    const user = props.auth.user;
    const appMeta = props.appMeta;
    const unread = props.notificationSummary?.unread_count ?? 0;
    const instanceId = useId();
    const searchRef = useRef<HTMLInputElement>(null);
    const navRef = useRef<HTMLElement>(null);
    const focusSearchAfterExpand = useRef(false);
    const [query, setQuery] = useState('');
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const permissions = user?.permissions ?? [];

    const home = useMemo(() => filterNavItem(homeItem, permissions), [permissions]);
    const sections = useMemo(
        () =>
            navSections
                .map((section) => ({
                    ...section,
                    items: section.items
                        .map((item) => filterNavItem(item, permissions))
                        .filter((item): item is NavItem => item !== null)
                        .map((item) => (item.key === 'notifications' && unread > 0 ? { ...item, badge: unread } : item)),
                }))
                .filter((section) => section.items.length > 0),
        [permissions, unread],
    );

    const activeGroupKeys = sections
        .flatMap((section) => section.items)
        .filter((item) => item.children && isItemActive(item))
        .map((item) => item.key);
    const activeSignature = activeGroupKeys.join(',');

    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
        try {
            const parsed: unknown = JSON.parse(window.localStorage.getItem(GROUPS_STORAGE_KEY) ?? '{}');
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                return Object.fromEntries(Object.entries(parsed).filter(([, value]) => typeof value === 'boolean'));
            }
        } catch {
            /* Storage is optional. */
        }
        return {};
    });

    useEffect(() => {
        setOpenGroups((previous) => {
            const next = { ...previous };
            for (const key of activeGroupKeys) next[key] = true;
            return next;
        });
        setQuery('');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pageUrl, activeSignature]);

    useEffect(() => {
        try {
            window.localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(openGroups));
        } catch {
            /* Navigation stays usable without storage. */
        }
    }, [openGroups]);

    useEffect(() => {
        navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
    }, [pageUrl, collapsed]);

    useEffect(() => {
        if (collapsed) setQuery('');
        if (!collapsed && focusSearchAfterExpand.current) {
            focusSearchAfterExpand.current = false;
            searchRef.current?.focus();
        }
    }, [collapsed]);

    // "/" jumps to the menu filter (desktop sidebar only; ignored while typing elsewhere).
    useEffect(() => {
        if (!onToggleCollapse) return;
        function onKey(event: KeyboardEvent) {
            if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
            const target = event.target as HTMLElement | null;
            if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
            if (!navRef.current?.offsetParent) return;
            event.preventDefault();
            if (collapsed) {
                focusSearchAfterExpand.current = true;
                onToggleCollapse?.();
            } else {
                searchRef.current?.focus();
            }
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [collapsed, onToggleCollapse]);

    const matches = (item: NavItem) => t(item.labelKey).toLocaleLowerCase().includes(normalizedQuery);
    const matchingChildren = (item: NavItem) =>
        !normalizedQuery || matches(item) ? (item.children ?? []) : (item.children ?? []).filter(matches);
    const itemVisible = (item: NavItem) => (item.children ? matchingChildren(item).length > 0 : !normalizedQuery || matches(item));

    function highlight(text: string): ReactNode {
        const index = normalizedQuery ? text.toLocaleLowerCase().indexOf(normalizedQuery) : -1;
        if (index < 0) return text;
        return (
            <>
                {text.slice(0, index)}
                <mark className="rounded-sm bg-[color:var(--sidebar-accent-wash)] font-semibold text-[color:var(--sidebar-fg)]">
                    {text.slice(index, index + normalizedQuery.length)}
                </mark>
                {text.slice(index + normalizedQuery.length)}
            </>
        );
    }

    function renderLink(item: NavItem, { nested = false, compact = collapsed, onNavigate }: { nested?: boolean; compact?: boolean; onNavigate?: () => void } = {}) {
        if (!item.routeName) return null;
        const selected = isItemActive(item);
        const Icon = item.icon;
        const label = t(item.labelKey);

        return (
            <li key={item.key}>
                <Link
                    href={route(item.routeName)}
                    onClick={() => {
                        onClose?.();
                        onNavigate?.();
                    }}
                    aria-current={selected ? 'page' : undefined}
                    aria-label={compact ? label : undefined}
                    title={compact ? label : undefined}
                    className={[
                        'relative flex scroll-my-12 items-center gap-2.5 rounded-md text-sm transition-colors duration-150',
                        focusRing,
                        hoverSurface,
                        compact ? 'mx-auto h-10 w-10 justify-center' : nested ? 'min-h-8 px-2.5 py-1.5' : 'min-h-9 px-2.5 py-2',
                        selected
                            ? selectedSurface + ' font-semibold'
                            : nested
                              ? 'text-[color:var(--sidebar-muted)] hover:text-[color:var(--sidebar-fg)]'
                              : 'font-medium text-[color:var(--sidebar-fg)]',
                    ].join(' ')}
                >
                    {selected && <span aria-hidden="true" className="absolute inset-y-1.5 start-0 w-0.5 rounded-full bg-[color:var(--sidebar-accent)]" />}
                    <Icon
                        aria-hidden="true"
                        className={nested && !compact ? ['h-4 w-4 shrink-0', selected ? '' : 'opacity-80'].join(' ') : 'h-[18px] w-[18px] shrink-0'}
                    />
                    {!compact && <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{highlight(label)}</span>}
                    {item.badge ? (
                        <span
                            aria-label={String(item.badge)}
                            className={
                                compact
                                    ? 'absolute end-1 top-1 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-[color:var(--sidebar-bg)]'
                                    : 'inline-flex h-5 min-w-[1.25rem] shrink-0 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold tabular-nums text-white'
                            }
                        >
                            {compact ? null : item.badge > 99 ? '99+' : item.badge}
                        </span>
                    ) : null}
                </Link>
            </li>
        );
    }

    function renderGroup(item: NavItem) {
        if (!item.children) {
            return itemVisible(item) ? <ul key={item.key}>{renderLink(item)}</ul> : null;
        }

        const children = matchingChildren(item);
        if (!children.length) return null;

        const Icon = item.icon;
        const selected = isItemActive(item);
        const isOpen = Boolean(normalizedQuery || (openGroups[item.key] ?? false));
        const panelId = `${instanceId}-group-${item.key}`;
        const label = t(item.labelKey);

        if (collapsed) {
            return (
                <Popover key={item.key}>
                    <PopoverButton
                        title={label}
                        aria-label={label}
                        className={[
                            'mx-auto flex h-10 w-10 items-center justify-center rounded-md transition-colors data-[open]:bg-[color:var(--sidebar-hover)]',
                            focusRing,
                            hoverSurface,
                            selected ? selectedSurface : 'text-[color:var(--sidebar-fg)]',
                        ].join(' ')}
                    >
                        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    </PopoverButton>
                    <PopoverPanel
                        anchor="right start"
                        transition
                        className="z-50 w-64 rounded-panel border border-[color:var(--sidebar-border)] bg-[color:var(--sidebar-bg)] p-2 text-[color:var(--sidebar-fg)] shadow-lg outline-none transition duration-100 ease-out [--anchor-gap:12px] [--anchor-padding:8px] data-[closed]:-translate-x-1 data-[closed]:opacity-0"
                    >
                        {({ close }) => (
                            <>
                                <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[color:var(--sidebar-muted)]">{label}</p>
                                <ul className="space-y-px">{children.map((child) => renderLink(child, { nested: true, compact: false, onNavigate: close }))}</ul>
                            </>
                        )}
                    </PopoverPanel>
                </Popover>
            );
        }

        return (
            <div key={item.key}>
                <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => {
                        if (!normalizedQuery) setOpenGroups((previous) => ({ ...previous, [item.key]: !isOpen }));
                    }}
                    className={[
                        'flex min-h-9 w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-start text-sm text-[color:var(--sidebar-fg)] transition-colors duration-150',
                        focusRing,
                        hoverSurface,
                        selected ? 'font-semibold' : 'font-medium',
                    ].join(' ')}
                >
                    <Icon className={['h-[18px] w-[18px] shrink-0', selected ? 'text-[color:var(--sidebar-accent)]' : ''].join(' ')} aria-hidden="true" />
                    <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug">{highlight(label)}</span>
                    <ChevronDown
                        className={['h-3.5 w-3.5 shrink-0 text-[color:var(--sidebar-muted)] transition-transform', isOpen ? '' : '-rotate-90'].join(' ')}
                        aria-hidden="true"
                    />
                </button>
                <div id={panelId} hidden={!isOpen}>
                    <div className="mb-1.5 ms-[19px] mt-0.5 border-s border-[color:var(--sidebar-border)] ps-2">
                        <ul className="space-y-px">{children.map((child) => renderLink(child, { nested: true, compact: false }))}</ul>
                    </div>
                </div>
            </div>
        );
    }

    const visibleSections = sections.filter((section) => section.items.some(itemVisible));
    const homeVisible = home !== null && (!normalizedQuery || matches(home));
    const appName = appMeta.application_name;
    const orgName = appMeta.legal_department_name || appMeta.organization_name || '';

    return (
        <div
            data-sidebar
            className="flex h-full min-h-0 w-full flex-col border-e border-[color:var(--sidebar-border)] bg-[color:var(--sidebar-bg)] text-[color:var(--sidebar-fg)]"
        >
            <div
                className={
                    collapsed
                        ? 'flex h-16 shrink-0 items-center justify-center border-b border-[color:var(--sidebar-border)]'
                        : 'app-dot-grid shrink-0 border-b border-[color:var(--sidebar-border)] px-4 py-3.5'
                }
            >
                <div className="flex items-start gap-2">
                    <Link
                        href={route(appMeta.default_dashboard_route || 'dashboard')}
                        onClick={onClose}
                        aria-label={appName}
                        title={collapsed ? appName : undefined}
                        className={['flex min-w-0 flex-1 items-center gap-3 rounded-md', focusRing].join(' ')}
                    >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-control bg-[color:var(--sidebar-bg)] p-1 ring-1 ring-[color:var(--sidebar-border)]">
                            {appMeta.logo_url ? (
                                <img src={appMeta.logo_url} alt="" className="h-full w-full object-contain" />
                            ) : (
                                <ApplicationLogo className="h-full w-full fill-current text-primary" />
                            )}
                        </span>
                        {!collapsed && (
                            <div className="min-w-0">
                                <p className="whitespace-normal break-words text-[15px] font-medium leading-snug">{appName}</p>
                                <p className="whitespace-normal break-words text-[11px] font-semibold uppercase tracking-wide text-[color:var(--sidebar-muted)]">
                                    {appMeta.application_short_name}
                                </p>
                                {orgName ? (
                                    <p className="mt-1 whitespace-normal break-words text-xs leading-relaxed text-[color:var(--sidebar-muted)]">{orgName}</p>
                                ) : null}
                            </div>
                        )}
                    </Link>
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label={t('navigation.close_menu')}
                            className={['flex h-9 w-9 shrink-0 items-center justify-center rounded-md', focusRing, hoverSurface].join(' ')}
                        >
                            <X className="h-[18px] w-[18px]" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            <div className={collapsed ? 'px-2 pt-3' : 'px-3 pt-3'}>
                {collapsed ? (
                    <button
                        type="button"
                        aria-label={t('navigation.filter_menu')}
                        title={t('navigation.filter_menu')}
                        onClick={() => {
                            focusSearchAfterExpand.current = true;
                            onToggleCollapse?.();
                        }}
                        className={['mx-auto flex h-10 w-10 items-center justify-center rounded-md text-[color:var(--sidebar-muted)]', focusRing, hoverSurface].join(' ')}
                    >
                        <SearchIcon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </button>
                ) : (
                    <div className="flex items-center gap-2 rounded-md border border-[color:var(--sidebar-border)] bg-[color:var(--sidebar-hover)] px-2.5 transition-colors focus-within:border-[color:var(--sidebar-accent)] focus-within:ring-2 focus-within:ring-[color:var(--sidebar-accent-wash)]">
                        <SearchIcon className="h-4 w-4 shrink-0 text-[color:var(--sidebar-muted)]" aria-hidden="true" />
                        <input
                            ref={searchRef}
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Escape' && query) {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    setQuery('');
                                }
                            }}
                            aria-label={t('navigation.filter_menu')}
                            placeholder={t('navigation.filter_menu')}
                            aria-keyshortcuts={onToggleCollapse ? '/' : undefined}
                            className="peer h-9 w-full min-w-0 border-0 bg-transparent p-0 text-sm text-[color:var(--sidebar-fg)] placeholder:text-[color:var(--sidebar-muted)] focus:outline-none focus:ring-0"
                        />
                        {onToggleCollapse && !query && (
                            <kbd
                                aria-hidden="true"
                                className="shrink-0 rounded-sm border border-[color:var(--sidebar-border)] px-1.5 font-sans text-[10px] font-medium leading-4 text-[color:var(--sidebar-muted)] peer-focus:hidden"
                            >
                                /
                            </kbd>
                        )}
                    </div>
                )}
            </div>

            <nav
                ref={navRef}
                className="sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-6 pt-3 [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_12px,#000_94%,transparent)] [mask-image:linear-gradient(to_bottom,transparent,#000_12px,#000_94%,transparent)]"
                aria-label={t('navigation.main_navigation')}
            >
                {homeVisible && home && <ul className="mb-4 space-y-px">{renderLink(home)}</ul>}

                {visibleSections.map((section) => (
                    <div key={section.key} className="mb-4 last:mb-0">
                        {collapsed ? (
                            <div className="mx-3 my-2 border-t border-[color:var(--sidebar-border)]" />
                        ) : (
                            <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase leading-relaxed tracking-[0.08em] text-[color:var(--sidebar-muted)]">
                                {t(section.labelKey)}
                            </p>
                        )}
                        <div className="space-y-0.5">{section.items.map(renderGroup)}</div>
                    </div>
                ))}

                {normalizedQuery && !visibleSections.length && !homeVisible && (
                    <p role="status" className="px-3 py-5 text-sm leading-relaxed text-[color:var(--sidebar-muted)]">
                        {t('navigation.no_results')}
                    </p>
                )}
            </nav>

            <div className="shrink-0 border-t border-[color:var(--sidebar-border)] p-2">
                {onToggleCollapse ? (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-label={t(collapsed ? 'navigation.expand_sidebar' : 'navigation.collapse_sidebar')}
                        title={collapsed ? t('navigation.expand_sidebar') : undefined}
                        className={[
                            'flex min-h-10 items-center gap-3 rounded-md text-sm text-[color:var(--sidebar-muted)]',
                            focusRing,
                            hoverSurface,
                            collapsed ? 'mx-auto w-10 justify-center' : 'w-full px-2.5',
                        ].join(' ')}
                    >
                        <ChevronRight className={collapsed ? 'h-4 w-4' : 'h-4 w-4 rotate-180'} aria-hidden="true" />
                        {!collapsed && <span>{t('navigation.collapse_sidebar')}</span>}
                    </button>
                ) : (
                    <p className="px-3 py-2 text-xs text-[color:var(--sidebar-muted)]">{t('navigation.administration')}</p>
                )}
            </div>
        </div>
    );
}
