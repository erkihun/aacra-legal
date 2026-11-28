import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import { LogOut, MenuIcon, SettingsIcon, X } from '@/Components/NavIcons';
import ThemeSwitcher from '@/Components/ThemeSwitcher';
import UserAvatar from '@/Components/UserAvatar';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { headerButtonGhost, headerButtonOutline, headerButtonPrimary, headerIconButton } from './PublicPage';

export type PublicNavItem = {
    href: string;
    label: string;
    /** Path that marks this item as the current page; omitted for in-page anchors. */
    activePath?: string;
};

/** Current path from Inertia, so the active state is correct on every visit. */
function usePath(): string {
    const { url } = usePage();
    return url.split('?')[0].split('#')[0] || '/';
}

function isActive(path: string, target?: string): boolean {
    if (!target) return false;
    if (target === '/') return path === '/';
    return path === target || path.startsWith(`${target}/`);
}

/**
 * The public site header, ported from EUISIS Components/public/PublicHeader:
 * a 3px accent rail, a 64px sticky bar with identity, centred navigation,
 * language/theme and sign-in; a Headless UI drawer below `lg`.
 */
export default function PublicHeader({ navigation, headerAction }: { navigation: PublicNavItem[]; headerAction?: ReactNode }) {
    const { props } = usePage<PageProps>();
    const { t } = useI18n();
    const { appMeta, auth } = props;
    const path = usePath();
    const [menuOpen, setMenuOpen] = useState(false);

    const user = auth.user;
    const appName = appMeta.application_name;
    const department = appMeta.legal_department_name || appMeta.organization_name;
    const allowTheme = appMeta.appearance.allow_user_theme_switching;

    // Any navigation (link, back button, redirect) closes the menu.
    useEffect(() => router.on('navigate', () => setMenuOpen(false)), []);

    // A CSS-hidden open Dialog still traps focus and locks page scrolling.
    // Close it when rotation or resizing reveals the desktop navigation.
    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 1024px)');
        const closeOnDesktop = () => {
            if (desktop.matches) setMenuOpen(false);
        };
        desktop.addEventListener('change', closeOnDesktop);
        return () => desktop.removeEventListener('change', closeOnDesktop);
    }, []);

    const navLinkClass = (active: boolean) =>
        [
            'relative inline-flex h-16 items-center whitespace-nowrap px-3 text-sm font-medium transition-colors',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
            active ? 'text-primary dark:text-blue-300' : 'text-gray-600 hover:text-gray-900 dark:text-slate-300 dark:hover:text-white',
        ].join(' ');

    const accountLinks = user ? (
        <Link href={route(appMeta.default_dashboard_route)} className={headerButtonGhost} onClick={() => setMenuOpen(false)}>
            {t('public.actions.open_portal')}
        </Link>
    ) : (
        <>
            <Link href={route('login')} className={headerButtonPrimary} onClick={() => setMenuOpen(false)}>
                {t('auth.login')}
            </Link>
            <Link href={route('register')} className={headerButtonOutline} onClick={() => setMenuOpen(false)}>
                {t('public.actions.create_account')}
            </Link>
        </>
    );

    return (
        <header className="public-header sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-slate-800 dark:bg-slate-950">
            {/* The accent rail: the one place the signal colour is always present. */}
            <div aria-hidden="true" className="h-[3px] bg-accent" />

            <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
                <Link
                    href={route('home')}
                    className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-control focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                    {appMeta.logo_url ? (
                        <img
                            src={appMeta.logo_url}
                            alt=""
                            width={88}
                            height={36}
                            decoding="async"
                            className="h-9 w-auto max-w-[88px] shrink-0 object-contain"
                        />
                    ) : (
                        <ApplicationLogo className="h-8 w-8 shrink-0 fill-current text-primary dark:text-blue-300" />
                    )}
                    <span className="flex min-w-0 flex-col leading-tight">
                        <span className="truncate text-sm font-semibold text-gray-900 dark:text-slate-100">{appName}</span>
                        {department ? (
                            <span className="hidden truncate text-xs text-gray-500 sm:block dark:text-slate-400">{department}</span>
                        ) : null}
                    </span>
                </Link>

                <nav aria-label={t('navigation.main_navigation')} className="hidden flex-1 justify-center lg:flex">
                    <ul className="flex items-center">
                        {navigation.map((item) => {
                            const active = isActive(path, item.activePath);
                            return (
                                <li key={item.href}>
                                    <Link href={item.href} className={navLinkClass(active)} aria-current={active ? 'page' : undefined}>
                                        {item.label}
                                        {active && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 bg-primary dark:bg-blue-300" />}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="ms-auto hidden items-center gap-1.5 lg:flex">
                    <LanguageSwitcher variant="toolbar" />
                    {allowTheme ? <ThemeSwitcher variant="toolbar" /> : null}
                    {headerAction}
                    {user ? (
                        <>
                            {accountLinks}
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        aria-label={user.name}
                                        className="inline-flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                    >
                                        <UserAvatar src={user.avatar_url} name={user.name} size={30} />
                                    </button>
                                </Dropdown.Trigger>
                                <Dropdown.Content contentClasses="min-w-[180px] border border-gray-100 bg-white py-1 dark:border-slate-700 dark:bg-slate-800">
                                    <div className="border-b border-gray-100 px-4 py-2 dark:border-slate-700">
                                        <p className="truncate text-sm font-semibold text-gray-900 dark:text-slate-100">{user.name}</p>
                                        <p className="truncate text-xs text-gray-500 dark:text-slate-400">{user.email}</p>
                                    </div>
                                    <Dropdown.Link href={route('profile.edit')} className="dark:text-slate-200 dark:hover:bg-slate-700 dark:focus:bg-slate-700">
                                        <span className="flex items-center gap-2">
                                            <SettingsIcon className="h-4 w-4" aria-hidden="true" />
                                            {t('navigation.profile')}
                                        </span>
                                    </Dropdown.Link>
                                    <Dropdown.Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        className="dark:text-slate-200 dark:hover:bg-slate-700 dark:focus:bg-slate-700"
                                    >
                                        <span className="flex items-center gap-2">
                                            <LogOut className="h-4 w-4" aria-hidden="true" />
                                            {t('common.logout')}
                                        </span>
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </>
                    ) : (
                        accountLinks
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen(true)}
                    aria-label={t('navigation.open_menu')}
                    aria-haspopup="dialog"
                    aria-expanded={menuOpen}
                    aria-controls="public-mobile-menu"
                    className={`${headerIconButton} ms-auto lg:hidden`}
                >
                    <MenuIcon className="h-5 w-5" aria-hidden="true" />
                </button>
            </div>

            {/*
             * Mobile menu. Headless UI's Dialog traps focus, closes on Escape
             * and on a backdrop tap, and returns focus to the menu button.
             */}
            <Dialog open={menuOpen} onClose={setMenuOpen} className="relative z-50 lg:hidden">
                <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
                <DialogPanel
                    id="public-mobile-menu"
                    className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-y-auto overscroll-contain bg-white pb-[env(safe-area-inset-bottom)] shadow-xl dark:bg-slate-950"
                >
                    <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-gray-200 px-4 dark:border-slate-800">
                        <DialogTitle className="min-w-0 truncate text-sm font-semibold text-gray-900 dark:text-slate-100">{appName}</DialogTitle>
                        <button
                            type="button"
                            onClick={() => setMenuOpen(false)}
                            aria-label={t('navigation.close_menu')}
                            className={headerIconButton}
                        >
                            <X className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </div>

                    <nav aria-label={t('navigation.main_navigation')} className="min-h-20 flex-1 overflow-y-auto overscroll-contain px-2 py-3">
                        <ul className="space-y-0.5">
                            {navigation.map((item) => {
                                const active = isActive(path, item.activePath);
                                const cls = [
                                    'flex min-h-[44px] items-center rounded-control px-3 py-2 text-sm font-medium [overflow-wrap:anywhere]',
                                    active
                                        ? 'bg-primary/10 text-primary dark:text-blue-300'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-slate-200 dark:hover:bg-slate-800',
                                ].join(' ');

                                return (
                                    <li key={`mobile-${item.href}`}>
                                        <Link
                                            href={item.href}
                                            className={cls}
                                            aria-current={active ? 'page' : undefined}
                                            onClick={() => setMenuOpen(false)}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    <div className="shrink-0 space-y-3 border-t border-gray-200 p-4 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-2">
                            <LanguageSwitcher variant="toolbar" />
                            {allowTheme ? <ThemeSwitcher variant="toolbar" /> : null}
                        </div>
                        {user ? (
                            <div className="flex min-w-0 items-center gap-3">
                                <UserAvatar src={user.avatar_url} name={user.name} size={32} />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-slate-100">{user.name}</p>
                                    <p className="truncate text-xs text-gray-500 dark:text-slate-400">{user.email}</p>
                                </div>
                            </div>
                        ) : null}
                        <div className="flex flex-wrap gap-2">
                            {accountLinks}
                            {user ? (
                                <>
                                    <Link href={route('profile.edit')} className={headerButtonGhost} onClick={() => setMenuOpen(false)}>
                                        {t('navigation.profile')}
                                    </Link>
                                    <Link href={route('logout')} method="post" as="button" className={headerButtonGhost}>
                                        {t('common.logout')}
                                    </Link>
                                </>
                            ) : null}
                        </div>
                        {headerAction ? <div>{headerAction}</div> : null}
                    </div>
                </DialogPanel>
            </Dialog>
        </header>
    );
}
