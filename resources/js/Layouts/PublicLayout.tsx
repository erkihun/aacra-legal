import { BellIcon, GavelIcon, HomeIcon, PhoneIcon } from '@/Components/NavIcons';
import PublicFooter from '@/Components/Public/PublicFooter';
import PublicHeader, { type PublicNavItem } from '@/Components/Public/PublicHeader';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { PropsWithChildren, ReactNode, useMemo } from 'react';
import '../../css/public-site.css';

type PublicLayoutProps = PropsWithChildren<{
    title?: string;
    description?: string;
    headerAction?: ReactNode;
}>;

/**
 * The one layout for every public page, ported from EUISIS
 * Layouts/PublicLayout: skip link, sticky header, main, navy footer.
 * `public-site` carries the shared public look (resources/css/public-site.css).
 */
export default function PublicLayout({ title, description, headerAction, children }: PublicLayoutProps) {
    const { props } = usePage<PageProps>();
    const { t } = useI18n();
    const { appMeta } = props;
    const pageTitle = title ?? appMeta.application_name;

    const navigation = useMemo<PublicNavItem[]>(
        () => [
            { href: route('home'), label: t('public.nav.home'), icon: HomeIcon, activePath: '/' },
            { href: `${route('home')}#services`, label: t('public.nav.services'), icon: GavelIcon },
            { href: route('posts.index'), label: t('public.nav.updates'), icon: BellIcon, activePath: route('posts.index', undefined, false) },
            { href: `${route('home')}#contact`, label: t('public.nav.contact'), icon: PhoneIcon },
        ],
        [t],
    );

    return (
        <>
            <Head title={pageTitle}>
                {description ? <meta head-key="description" name="description" content={description} /> : null}
                <meta head-key="og:title" property="og:title" content={pageTitle} />
                {description ? <meta head-key="og:description" property="og:description" content={description} /> : null}
            </Head>

            <div className="public-theme public-site flex min-h-screen flex-col bg-[color:var(--app-background)] text-[color:var(--app-foreground)]" data-motion="on">
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-[color:var(--app-surface)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[color:var(--app-foreground)] focus:shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                    {t('navigation.skip_to_content')}
                </a>

                <PublicHeader navigation={navigation} headerAction={headerAction} />

                <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
                    {children}
                </main>

                <PublicFooter navigation={navigation} />
            </div>
        </>
    );
}
