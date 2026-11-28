import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { BellIcon, ChevronDown, LogOut, MenuIcon, SearchIcon, SettingsIcon, SidebarIcon } from '@/Components/NavIcons';
import ThemeSwitcher from '@/Components/ThemeSwitcher';
import UserAvatar from '@/Components/UserAvatar';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import CommandPalette from './CommandPalette';

type Props = {
    onMenuClick: () => void;
    onToggleSidebar?: () => void;
    sidebarCollapsed?: boolean;
};

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--app-surface)]';
/* Every toolbar control is 36px on the control radius, so the row reads as one instrument. */
const iconButton =
    'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[color:var(--app-muted-foreground)] transition-colors duration-150 hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)]';

/** The EUISIS top bar: menu and rail toggles, the command search, notifications, theme, language and the account menu. */
export default function AppHeader({ onMenuClick, onToggleSidebar, sidebarCollapsed = false }: Props) {
    const { props } = usePage<PageProps>();
    const { t } = useI18n();
    const user = props.auth.user;
    const roles = user?.roles ?? [];
    const unread = props.notificationSummary?.unread_count ?? 0;
    const allowThemeSwitching = props.appMeta.appearance?.allow_user_theme_switching !== false;
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [shortcut, setShortcut] = useState('Ctrl K');
    const displayName = user?.name ?? t('common.user');

    useEffect(() => {
        setShortcut(/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K');
        function onKey(event: KeyboardEvent) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.repeat) {
                event.preventDefault();
                setPaletteOpen((open) => !open);
            }
        }
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    return (
        <>
            <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
            <header
                data-admin-header
                className="sticky top-0 z-20 flex h-16 min-w-0 shrink-0 items-center justify-between gap-2 border-b border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-3 sm:gap-4 sm:px-6 lg:px-8"
            >
                <div className="flex min-w-0 items-center gap-1 sm:flex-1 sm:gap-2">
                    <button type="button" onClick={onMenuClick} aria-label={t('navigation.open_menu')} className={`${iconButton} lg:hidden ${focusRing}`}>
                        <MenuIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                    {onToggleSidebar && (
                        <button
                            type="button"
                            onClick={onToggleSidebar}
                            aria-label={t(sidebarCollapsed ? 'navigation.expand_sidebar' : 'navigation.collapse_sidebar')}
                            aria-expanded={!sidebarCollapsed}
                            className={`${iconButton} hidden lg:flex ${focusRing}`}
                        >
                            <SidebarIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setPaletteOpen(true)}
                        aria-label={t('navigation.command_menu')}
                        aria-haspopup="dialog"
                        className={`${iconButton} sm:hidden ${focusRing}`}
                    >
                        <SearchIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setPaletteOpen(true)}
                        aria-label={t('navigation.command_menu')}
                        aria-haspopup="dialog"
                        aria-keyshortcuts="Control+k Meta+k"
                        className={`hidden h-9 w-full max-w-sm items-center gap-2.5 rounded-md border border-[color:var(--app-border)] bg-[color:var(--app-surface-muted)] px-3 text-sm text-[color:var(--app-muted-foreground)] transition-colors duration-150 hover:border-[color:var(--app-border-strong)] hover:bg-[color:var(--app-surface)] hover:text-[color:var(--app-foreground)] sm:flex ${focusRing}`}
                    >
                        <SearchIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-start">{t('navigation.search_navigation')}</span>
                        <kbd
                            aria-hidden="true"
                            className="hidden shrink-0 rounded-sm border border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[color:var(--app-muted-foreground)] lg:inline"
                        >
                            {shortcut}
                        </kbd>
                    </button>
                </div>

                <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                    <Link
                        href={route('notifications.index')}
                        aria-label={unread > 0 ? `${t('navigation.notifications')} (${unread})` : t('navigation.notifications')}
                        title={t('navigation.notifications')}
                        className={`${iconButton} ${focusRing}`}
                    >
                        <BellIcon className="h-5 w-5" aria-hidden="true" />
                        {unread > 0 ? (
                            <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold tabular-nums text-white ring-2 ring-[color:var(--app-surface)]">
                                {unread > 99 ? '99+' : unread}
                            </span>
                        ) : null}
                    </Link>
                    {allowThemeSwitching ? <ThemeSwitcher variant="toolbar" /> : null}
                    <LanguageSwitcher variant="toolbar" />
                    <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-[color:var(--app-border)] sm:block" />
                    <Menu>
                        <MenuButton
                            aria-label={`${t('navigation.account_menu')}: ${displayName}`}
                            className={`flex h-10 items-center gap-2.5 rounded-md px-1 text-start text-[color:var(--app-foreground)] transition-colors duration-150 hover:bg-[color:var(--app-surface-muted)] sm:px-1.5 ${focusRing}`}
                        >
                            <UserAvatar
                                src={user?.avatar_url}
                                name={displayName}
                                size={30}
                                className="!bg-[color:var(--app-surface-muted)] !text-[color:var(--app-foreground)] ring-1 ring-[color:var(--app-border)]"
                            />
                            <span className="hidden min-w-0 lg:block">
                                <span className="block max-w-[10rem] truncate text-sm font-semibold leading-snug">{displayName}</span>
                                {roles[0] && (
                                    <span className="mt-0.5 block max-w-[10rem] truncate text-[11px] leading-snug text-[color:var(--app-muted-foreground)]">
                                        {t(`roles.${roles[0]}`) === `roles.${roles[0]}` ? roles[0] : t(`roles.${roles[0]}`)}
                                    </span>
                                )}
                            </span>
                            <ChevronDown className="hidden h-4 w-4 shrink-0 text-[color:var(--app-muted-foreground)] sm:block" aria-hidden="true" />
                        </MenuButton>
                        <MenuItems
                            anchor="bottom end"
                            transition
                            className="z-50 w-72 max-w-[calc(100vw-1rem)] overflow-hidden rounded-panel border border-[color:var(--app-border)] bg-[color:var(--app-surface)] text-[color:var(--app-foreground)] shadow-lg outline-none transition duration-100 ease-out [--anchor-gap:8px] [--anchor-padding:8px] data-[closed]:scale-[0.98] data-[closed]:opacity-0"
                        >
                            <div className="border-b border-[color:var(--app-border)] bg-[color:var(--app-surface-muted)] px-4 py-3.5">
                                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[color:var(--app-muted-foreground)]">{t('navigation.signed_in_as')}</p>
                                <p className="break-words text-sm font-semibold">{displayName}</p>
                                {user?.email && <p className="mt-0.5 break-all text-xs text-[color:var(--app-muted-foreground)]">{user.email}</p>}
                                {roles.length > 0 && (
                                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                                        {roles.map((role) => (
                                            <span
                                                key={role}
                                                className="rounded-md border border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-2 py-0.5 text-xs text-[color:var(--app-muted-foreground)]"
                                            >
                                                {t(`roles.${role}`) === `roles.${role}` ? role : t(`roles.${role}`)}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="p-1.5">
                                <MenuItem>
                                    <Link href={route('profile.edit')} className="flex min-h-10 items-center gap-3 rounded-md px-3 text-sm data-[focus]:bg-[color:var(--app-surface-muted)]">
                                        <SettingsIcon className="h-[18px] w-[18px] text-[color:var(--app-muted-foreground)]" aria-hidden="true" />
                                        {t('navigation.profile')}
                                    </Link>
                                </MenuItem>
                                <MenuItem>
                                    <Link
                                        href={route('notifications.index')}
                                        className="flex min-h-10 items-center gap-3 rounded-md px-3 text-sm data-[focus]:bg-[color:var(--app-surface-muted)]"
                                    >
                                        <BellIcon className="h-[18px] w-[18px] text-[color:var(--app-muted-foreground)]" aria-hidden="true" />
                                        {t('navigation.notifications')}
                                    </Link>
                                </MenuItem>
                            </div>
                            <div className="border-t border-[color:var(--app-border)] p-1.5">
                                <MenuItem>
                                    <Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        className="flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-start text-sm text-red-700 data-[focus]:bg-red-50 dark:text-red-400 dark:data-[focus]:bg-red-950/40"
                                    >
                                        <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
                                        {t('common.logout')}
                                    </Link>
                                </MenuItem>
                            </div>
                        </MenuItems>
                    </Menu>
                </div>
            </header>
        </>
    );
}
