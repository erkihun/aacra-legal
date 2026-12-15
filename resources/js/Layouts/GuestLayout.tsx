import ApplicationLogo from '@/Components/ApplicationLogo';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import ThemeSwitcher from '@/Components/ThemeSwitcher';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { PropsWithChildren, useRef } from 'react';
import { useActionButtonIcons } from '@/lib/actionIcons';

/**
 * The EUISIS sign-in layout: the brand above one centred card on the muted
 * surface, the organisation and the sign-in message below it.
 */
export default function Guest({ children }: PropsWithChildren) {
    const { t } = useI18n();
    const { props } = usePage<PageProps>();
    const appMeta = props.appMeta;
    const shellRef = useRef<HTMLDivElement>(null);
    useActionButtonIcons(shellRef);
    const organizationName = appMeta.legal_department_name || appMeta.organization_name || '';
    const footerText = appMeta.footer_text || appMeta.tagline || '';

    return (
        <div ref={shellRef} className="public-theme relative flex min-h-screen flex-col items-center justify-center bg-[color:var(--app-surface-muted)] px-4 py-12">
            <div className="absolute end-4 top-4 flex items-center gap-2">
                {props.availableLocales.length > 1 ? <LanguageSwitcher /> : null}
                {appMeta.appearance.allow_user_theme_switching ? <ThemeSwitcher /> : null}
            </div>

            <Link href={route('home')} className="mb-8 flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden">
                    {appMeta.logo_url ? (
                        <img src={appMeta.logo_url} alt="" className="h-full w-full object-contain" />
                    ) : (
                        <ApplicationLogo className="h-8 w-8 fill-slate-800 dark:fill-white" />
                    )}
                </span>
                <span className="text-base font-bold tracking-tight text-[color:var(--app-foreground)]">{appMeta.application_name}</span>
            </Link>

            {appMeta.security.maintenance_banner_enabled ? (
                <div
                    role="status"
                    className="mb-4 w-full max-w-sm rounded-card border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
                >
                    {t('common.maintenance_notice')}
                </div>
            ) : null}

            <div className="w-full max-w-sm rounded-panel border has-[.grid]:max-w-2xl border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-8 py-8 shadow-md">{children}</div>

            <div className="mt-8 space-y-1 text-center">
                {organizationName ? <p className="text-xs text-[color:var(--app-muted-foreground)]">{organizationName}</p> : null}
                {footerText ? <p className="max-w-md text-xs text-[color:var(--app-muted-foreground)]">{footerText}</p> : null}
                {appMeta.support.email || appMeta.support.phone ? (
                    <p className="text-xs text-[color:var(--app-muted-foreground)]">
                        {[appMeta.support.email, appMeta.support.phone].filter(Boolean).join(' · ')}
                    </p>
                ) : null}
            </div>
        </div>
    );
}
