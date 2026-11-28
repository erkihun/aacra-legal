import ApplicationLogo from '@/Components/ApplicationLogo';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import ThemeSwitcher from '@/Components/ThemeSwitcher';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { type PropsWithChildren, useRef, useState } from 'react';
import { useActionButtonIcons } from '@/lib/actionIcons';
import { useUiStyle } from '@/lib/brand';

type RequesterUser = {
    id: string;
    full_name: string;
    email: string;
    department?: { name_en: string; name_am?: string | null };
};

type RequesterPageProps = PageProps & {
    requesterAuth?: { user: RequesterUser };
};

type NavItem = {
    label: string;
    routeName: string;
    pattern: string;
};

export default function RequesterLayout({
    children,
    breadcrumbs,
}: PropsWithChildren<{ breadcrumbs?: Array<{ label: string; href?: string }> }>) {
    const { t, locale } = useI18n();
    const { props, url } = usePage<RequesterPageProps>();
    const appMeta = props.appMeta;
    const requester = props.requesterAuth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);
    const shellRef = useRef<HTMLDivElement>(null);
    useActionButtonIcons(shellRef);
    useUiStyle(appMeta.appearance?.ui_style);

    const deptName = locale === 'am'
        ? requester?.department?.name_am ?? requester?.department?.name_en
        : requester?.department?.name_en;

    const navItems: NavItem[] = [
        { label: t('requester.nav_dashboard'), routeName: 'requester.dashboard', pattern: '/requester/dashboard' },
        { label: t('requester.nav_advisory'), routeName: 'requester.advisory.index', pattern: '/requester/advisory' },
        { label: t('requester.nav_lawsuit'), routeName: 'requester.lawsuit-requests.index', pattern: '/requester/lawsuit-requests' },
    ];

    const isActive = (pattern: string) => url.startsWith(pattern);

    const logout = () => {
        router.post(route('requester.logout'));
    };

    return (
        <div ref={shellRef} className="portal-shell admin-shell min-h-screen bg-[color:var(--app-background)]">
            {/* Top navigation bar */}
            <header data-admin-header className="sticky top-0 z-30 border-b border-[color:var(--app-border)] bg-[color:var(--app-surface)]">
                <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    {/* Logo / brand */}
                    <Link href={route('requester.dashboard')} className="flex items-center gap-3 shrink-0">
                        <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-control p-1 text-primary ring-1 ring-[color:var(--app-border)]">
                            {appMeta?.logo_url ? (
                                <img src={appMeta.logo_url} alt={appMeta.application_short_name} className="h-full w-full object-contain" />
                            ) : (
                                <ApplicationLogo className="h-5 w-5 fill-current" />
                            )}
                        </span>
                        <div className="hidden sm:block">
                            <p className="text-[15px] font-medium leading-snug text-[color:var(--app-foreground)]">
                                {t('requester.portal_name')}
                            </p>
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-[color:var(--app-muted-foreground)]">{appMeta?.organization_name}</p>
                        </div>
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden items-center gap-1 md:flex">
                        {navItems.map((item) => (
                            <Link
                                key={item.routeName}
                                href={route(item.routeName)}
                                className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                                    isActive(item.pattern)
                                        ? 'bg-primary-50 text-primary dark:bg-primary-950 dark:text-primary-200'
                                        : 'text-[color:var(--app-foreground)] hover:bg-[color:var(--app-surface-muted)]'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Right side controls */}
                    <div className="flex items-center gap-3">
                        {(props.availableLocales?.length ?? 0) > 1 ? <LanguageSwitcher variant="toolbar" /> : null}
                        {appMeta?.appearance?.allow_user_theme_switching ? <ThemeSwitcher variant="toolbar" /> : null}

                        {requester ? (
                            <div className="flex items-center gap-2">
                                <div className="hidden text-right sm:block">
                                    <p className="text-sm font-semibold text-[color:var(--text)]">{requester.full_name}</p>
                                    <p className="text-xs text-[color:var(--muted)]">{deptName}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={logout}
                                    className="btn-base btn-secondary focus-ring text-xs"
                                >
                                    {t('common.logout')}
                                </button>
                            </div>
                        ) : null}

                        {/* Mobile menu toggle */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="flex h-9 w-9 items-center justify-center rounded-md text-[color:var(--app-muted-foreground)] hover:bg-[color:var(--app-surface-muted)] md:hidden"
                            aria-label={t('navigation.toggle_menu')}
                        >
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                                {mobileOpen
                                    ? <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                                    : <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile nav drawer */}
                {mobileOpen ? (
                    <div className="border-t border-[color:var(--border)] bg-[color:var(--surface)] px-4 pb-4 md:hidden">
                        <nav className="flex flex-col gap-1 pt-2">
                            {navItems.map((item) => (
                                <Link
                                    key={item.routeName}
                                    href={route(item.routeName)}
                                    onClick={() => setMobileOpen(false)}
                                    className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                                        isActive(item.pattern)
                                            ? 'bg-primary-50 text-primary dark:bg-primary-950 dark:text-primary-200'
                                            : 'text-[color:var(--app-foreground)] hover:bg-[color:var(--app-surface-muted)]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                ) : null}
            </header>

            {/* Breadcrumbs */}
            {breadcrumbs && breadcrumbs.length > 0 ? (
                <div className="border-b border-[color:var(--app-border)] bg-[color:var(--app-surface)]">
                    <div className="mx-auto flex max-w-[1600px] items-center gap-1.5 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
                        {breadcrumbs.map((crumb, i) => (
                            <span key={i} className="flex items-center gap-2">
                                {i > 0 ? <span className="text-[color:var(--app-muted-foreground)] opacity-60">›</span> : null}
                                {crumb.href ? (
                                    <Link href={crumb.href} className="text-xs text-[color:var(--app-muted-foreground)] transition-colors hover:text-primary">
                                        {crumb.label}
                                    </Link>
                                ) : (
                                    <span className="text-xs font-medium text-[color:var(--app-foreground)]">{crumb.label}</span>
                                )}
                            </span>
                        ))}
                    </div>
                </div>
            ) : null}

            {/* Main content */}
            <main id="main-content" className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
                {children}
            </main>
        </div>
    );
}
