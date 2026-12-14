import { useActionButtonIcons } from '@/lib/actionIcons';
import { useUiStyle } from '@/lib/brand';
import AppHeader from '@/Components/Shell/AppHeader';
import AppSidebar from '@/Components/Shell/AppSidebar';
import { PageHeadingProvider } from '@/Components/Shell/PageHeadingSlot';
import Breadcrumbs, { BreadcrumbItem } from '@/Components/Ui/Breadcrumbs';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

const SIDEBAR_STORAGE_KEY = 'ldms-sidebar-collapsed';
// Page chrome and content share one measure, so titles line up with the content below them.
const CONTENT_WIDTH = 'mx-auto w-full max-w-[1600px]';

/**
 * The EUISIS admin shell: a fixed 280px sidebar (64px icon rail when
 * collapsed), a 64px sticky top bar, a white heading band carrying the
 * breadcrumbs and the page title, the content column and a footer.
 */
export default function AuthenticatedLayout({
    header,
    breadcrumbs = [],
    children,
}: PropsWithChildren<{ header?: ReactNode; breadcrumbs?: BreadcrumbItem[] }>) {
    const { props, url: pageUrl } = usePage<PageProps>();
    const { t } = useI18n();
    const appMeta = props.appMeta;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const shellRef = useRef<HTMLDivElement>(null);
    useActionButtonIcons(shellRef);
    useUiStyle(appMeta.appearance?.ui_style);

    const [collapsed, setCollapsed] = useState<boolean>(() => {
        try {
            const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
            if (stored !== null) return stored === 'true';
        } catch {
            /* Storage is optional. */
        }
        return Boolean(appMeta.appearance?.sidebar_compact_default);
    });

    const toggleSidebarCollapse = useCallback(() => {
        setCollapsed((previous) => {
            const next = !previous;
            try {
                window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
            } catch {
                /* Storage is optional. */
            }
            return next;
        });
    }, []);

    // Inertia keeps the shell mounted between visits; close the drawer after each one.
    useEffect(() => setSidebarOpen(false), [pageUrl]);

    // The heading band: a page's SectionHeader renders into it (PageHeadingSlot).
    const [headingNode, setHeadingNode] = useState<HTMLDivElement | null>(null);
    const [headingClaims, setHeadingClaims] = useState(0);
    const claim = useCallback(() => {
        setHeadingClaims((count) => count + 1);
        return () => setHeadingClaims((count) => count - 1);
    }, []);
    const slot = useMemo(() => ({ node: headingNode, claim }), [headingNode, claim]);

    const showCrumbs = breadcrumbs.length > 1;
    const showBand = Boolean(header) || headingClaims > 0;

    return (
        <PageHeadingProvider value={slot}>
            <div ref={shellRef} className="admin-shell min-h-screen bg-[color:var(--app-background)]">
                <a href="#main-content" className="btn-base btn-primary sr-only fixed left-4 top-4 z-[60] focus:not-sr-only">
                    {t('navigation.skip_to_content')}
                </a>

                {/* Desktop sidebar — fixed, does not scroll with the page */}
                <div className="hidden lg:block">
                    <div
                        className={[
                            'fixed inset-y-0 left-0 z-30 flex h-screen flex-col overflow-hidden transition-[width] duration-200 ease-in-out',
                            collapsed ? 'w-16' : 'w-70',
                        ].join(' ')}
                    >
                        <AppSidebar collapsed={collapsed} onToggleCollapse={toggleSidebarCollapse} />
                    </div>
                </div>

                {/* Mobile drawer: Headless UI owns focus trapping, Escape and scroll locking. */}
                <Dialog open={sidebarOpen} onClose={setSidebarOpen} className="relative z-50 lg:hidden">
                    <DialogBackdrop transition className="fixed inset-0 bg-black/50 transition-opacity duration-200 data-[closed]:opacity-0" />
                    <div className="fixed inset-0 flex">
                        <DialogPanel
                            transition
                            className="h-full w-[min(20rem,calc(100vw-3rem))] overflow-hidden rounded-e-panel border-e border-[color:var(--app-border)] shadow-xl transition duration-200 ease-out data-[closed]:-translate-x-full"
                        >
                            <DialogTitle className="sr-only">{t('navigation.main_navigation')}</DialogTitle>
                            <AppSidebar onClose={() => setSidebarOpen(false)} />
                        </DialogPanel>
                    </div>
                </Dialog>

                {/* Main area — offset by the sidebar width on desktop */}
                <div className={['flex min-h-screen flex-col transition-[margin-left] duration-200 ease-in-out', collapsed ? 'lg:ml-16' : 'lg:ml-70'].join(' ')}>
                    <AppHeader onMenuClick={() => setSidebarOpen(true)} onToggleSidebar={toggleSidebarCollapse} sidebarCollapsed={collapsed} />

                    {appMeta.security?.maintenance_banner_enabled ? (
                        <div
                            role="status"
                            className="shrink-0 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
                        >
                            {t('common.maintenance_notice')}
                        </div>
                    ) : null}

                    {/* Breadcrumbs sit above the title they lead to, in the same band. */}
                    <div className={showBand ? 'app-page-heading app-dot-grid shrink-0 border-b border-[color:var(--app-border)] bg-[color:var(--app-surface)]' : 'hidden'}>
                        <div className={`${CONTENT_WIDTH} px-4 py-5 sm:px-6 lg:px-8`}>
                            {showCrumbs && <Breadcrumbs items={breadcrumbs} className="mb-2.5" />}
                            {header}
                            <div ref={setHeadingNode} />
                        </div>
                    </div>

                    <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8">
                        <div className={CONTENT_WIDTH}>
                            {!showBand && showCrumbs && <Breadcrumbs items={breadcrumbs} className="mb-4" />}
                            {children}
                        </div>
                    </main>

                    <footer className="shrink-0 border-t border-[color:var(--app-border)] px-4 py-3 text-xs text-[color:var(--app-muted-foreground)] sm:px-6 lg:px-8">
                        <div className={`${CONTENT_WIDTH} flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between`}>
                            <p>{appMeta.footer_text || `© ${new Date().getFullYear()} ${appMeta.organization_name || appMeta.application_name}`}</p>
                            <p>{t('app.credit')}</p>
                        </div>
                    </footer>
                </div>
            </div>
        </PageHeadingProvider>
    );
}
