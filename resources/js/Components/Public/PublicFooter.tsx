import { Link, usePage } from '@inertiajs/react';
import { BellIcon, ClipboardClockIcon, ClockIcon, HomeIcon, MailIcon, MapPinned, PhoneIcon } from '@/Components/NavIcons';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import type { PublicNavItem } from './PublicHeader';

const linkClass =
    'inline-flex min-h-11 max-w-full items-center gap-2 py-2 text-sm text-white/75 [overflow-wrap:anywhere] hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 lg:min-h-8 lg:py-1';

/**
 * Public footer, ported from EUISIS Components/public/PublicFooter: the navy
 * band with identity, site navigation, quick links and contact columns, and
 * the copyright bar. Every column renders only when it has content.
 */
export default function PublicFooter({ navigation }: { navigation: PublicNavItem[] }) {
    const { props } = usePage<PageProps>();
    const { t } = useI18n();
    const { appMeta, auth } = props;

    const organization = appMeta.legal_department_name || appMeta.organization_name || appMeta.application_name;
    const description = appMeta.footer_text || appMeta.organization.description || t('welcome.footer');

    const quickLinks: PublicNavItem[] = [
        { href: route('home'), label: t('public.nav.home'), icon: HomeIcon },
        { href: route('posts.index'), label: t('public.nav.updates'), icon: BellIcon },
        { href: auth.user ? route('advisory.index') : route('login'), label: t('public.actions.track_requests'), icon: ClipboardClockIcon },
    ];

    const email = appMeta.support.email;
    const phone = appMeta.support.phone;
    const address = appMeta.organization.address;
    const hours = appMeta.organization.working_hours_text;
    const hasContact = Boolean(email || phone || address || hours);

    const iconClass = 'h-4 w-4 shrink-0';
    const heading = 'mb-3 text-sm font-semibold text-white';

    return (
        <footer className="bg-[color:var(--color-band-deep)] pb-[env(safe-area-inset-bottom)] text-white [overflow-wrap:anywhere]">
            <div className={`mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-2 sm:gap-8 sm:px-6 sm:py-10 lg:gap-12 lg:px-8 *:min-w-0 ${hasContact ? 'lg:grid-cols-[2fr_1.6fr_1.2fr_1.2fr]' : 'lg:grid-cols-[2fr_2fr_1.4fr]'}`}>
                <div className="sm:col-span-2 lg:col-span-1">
                    <p className="text-base font-bold text-white">{appMeta.application_name}</p>
                    {organization !== appMeta.application_name ? (
                        <p className="mt-1 text-sm font-medium text-white/85">{organization}</p>
                    ) : null}
                    {description ? <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75">{description}</p> : null}
                </div>

                {navigation.length > 0 && (
                    <nav aria-label={t('public.footer.navigation')}>
                        <p className={heading}>{t('public.footer.navigation')}</p>
                        <ul className="grid grid-cols-2 gap-x-6">
                            {navigation.map((item) => (
                                <li key={`footer-${item.href}`} className="min-w-0">
                                    <Link href={item.href} className={linkClass}>
                                        <item.icon className={iconClass} aria-hidden="true" />
                                        <span className="min-w-0">{item.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}

                <nav aria-label={t('public.footer.quick_links')}>
                    <p className={heading}>{t('public.footer.quick_links')}</p>
                    <ul>
                        {quickLinks.map((item) => (
                            <li key={`quick-${item.label}`}>
                                <Link href={item.href} className={linkClass}>
                                        <item.icon className={iconClass} aria-hidden="true" />
                                        <span className="min-w-0">{item.label}</span>
                                    </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {hasContact ? (
                    <div>
                        <p className={heading}>{t('public.contact.title')}</p>
                        <ul className="space-y-1 text-sm text-white/75">
                            {address ? <li className="flex items-start gap-2 py-2 lg:py-1"><MapPinned className={`${iconClass} mt-0.5`} aria-hidden="true" /><span className="min-w-0">{address}</span></li> : null}
                            {email ? (
                                <li>
                                    <a href={`mailto:${email}`} className="inline-flex min-h-11 max-w-full items-center gap-2 py-2 hover:text-white hover:underline lg:min-h-8 lg:py-1">
                                        <MailIcon className={iconClass} aria-hidden="true" />
                                        <span className="min-w-0">{email}</span>
                                    </a>
                                </li>
                            ) : null}
                            {phone ? (
                                <li>
                                    <a href={`tel:${phone.replace(/\s+/g, '')}`} className="inline-flex min-h-11 max-w-full items-center gap-2 py-2 hover:text-white hover:underline lg:min-h-8 lg:py-1">
                                        <PhoneIcon className={iconClass} aria-hidden="true" />
                                        {phone}
                                    </a>
                                </li>
                            ) : null}
                            {hours ? <li className="flex items-start gap-2 py-2 lg:py-1"><ClockIcon className={`${iconClass} mt-0.5`} aria-hidden="true" /><span className="min-w-0">{hours}</span></li> : null}
                        </ul>
                    </div>
                ) : null}
            </div>

            <div className="border-t border-white/15">
                <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <p>{`© ${new Date().getFullYear()} ${organization}`}</p>
                    {appMeta.tagline ? <p>{appMeta.tagline}</p> : null}
                    <p>{t('app.credit')}</p>
                </div>
            </div>
        </footer>
    );
}
