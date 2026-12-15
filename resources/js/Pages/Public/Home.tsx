import HeroSlider from '@/Components/Public/HeroSlider';
import { InfoCard, PostItem, StatCard } from '@/Components/Public/PublicItems';
import {
    PublicCardDecor,
    PublicContainer,
    PublicSection,
    publicButtonOnDark,
    publicButtonOnDarkGhost,
    publicButtonPrimary,
    publicButtonSecondary,
    publicCardClass,
    publicEyebrowClass,
    publicHeadingClass,
} from '@/Components/Public/PublicPage';
import {
    BellIcon,
    ChevronRight,
    ClipboardCheckIcon,
    ClipboardTextIcon,
    FilePenIcon,
    HistoryIcon,
    MailIcon,
    MapPinned,
    MessageSquareIcon,
    PhoneIcon,
    ScaleIcon,
    ScrollText,
    ShieldCheck,
    Building2,
    ClockIcon,
} from '@/Components/NavIcons';
import EmptyState from '@/Components/Ui/EmptyState';
import PublicLayout from '@/Layouts/PublicLayout';
import { useI18n } from '@/lib/i18n';
import { Head, Link, usePage } from '@inertiajs/react';
import type { ComponentType, SVGProps } from 'react';
import { PageProps } from '@/types';

type HomeProps = {
    content: {
        hero_eyebrow: string;
        hero_title: string;
        hero_description: string;
        about_title: string;
        about_description: string;
        services_title: string;
        services_description: string;
        service_advisory_title: string;
        service_advisory_description: string;
        service_case_support_title: string;
        service_case_support_description: string;
        service_policy_title: string;
        service_policy_description: string;
        process_title: string;
        process_description: string;
        process_step_one_title: string;
        process_step_one_description: string;
        process_step_two_title: string;
        process_step_two_description: string;
        process_step_three_title: string;
        process_step_three_description: string;
        process_step_four_title: string;
        process_step_four_description: string;
        posts_title: string;
        posts_description: string;
        cta_title: string;
        cta_description: string;
        cta_primary_label: string;
        cta_secondary_label: string;
        contact_title: string;
        contact_description: string;
        contact_hours_value: string;
    };
    slides: Array<{
        title: string;
        subtitle: string;
        button_label: string;
        button_url: string;
        image_url?: string | null;
    }>;
    featuredPosts: Array<{
        id: string;
        title: string;
        slug: string;
        summary: string;
        published_at?: string | null;
        author?: string | null;
        cover_image_url?: string | null;
        url: string;
    }>;
    stats: {
        departments: number;
        advisory_categories: number;
        locales: number;
    };
};

export default function Home({ content, slides, featuredPosts, stats }: HomeProps) {
    const { t } = useI18n();
    const { props } = usePage<PageProps>();
    const { auth, appMeta } = props;
    const permissions = auth.user?.permissions ?? [];
    const canCreateAdvisory = permissions.includes('advisory.create') || permissions.includes('advisory-requests.create');
    const canViewAdvisory = permissions.includes('advisory.view_any') || permissions.includes('advisory.view_own') || permissions.includes('advisory-requests.view');
    const isAuthenticated = auth.user !== null;

    const sanitizedSlides = isAuthenticated
        ? slides
        : slides.map((slide) => {
            if (isAuthEntryLink(slide.button_url)) {
                return {
                    ...slide,
                    button_label: '',
                    button_url: '',
                };
            }

            return slide;
        });

    const primaryCtaHref = isAuthenticated
        ? canCreateAdvisory
            ? route('advisory.create')
            : canViewAdvisory
                ? route('advisory.index')
                : route(appMeta.default_dashboard_route)
        : route('posts.index');
    const primaryCtaLabel = isAuthenticated
        ? canCreateAdvisory
            ? t('public.actions.submit_request')
            : t('public.actions.open_portal')
        : t('public.actions.read_updates');
    const secondaryCtaHref = isAuthenticated
        ? canViewAdvisory
            ? route('advisory.index')
            : route(appMeta.default_dashboard_route)
        : `${route('home')}#services`;
    const secondaryCtaLabel = isAuthenticated
        ? canViewAdvisory
            ? t('public.actions.track_requests')
            : t('navigation.dashboard')
        : t('public.nav.services');
    const tertiaryCtaHref = isAuthenticated ? route('posts.index') : `${route('home')}#contact`;
    const tertiaryCtaLabel = isAuthenticated ? t('public.actions.read_updates') : t('public.nav.contact');

    const heroSlides = sanitizedSlides.length > 0
        ? sanitizedSlides
        : [{ title: content.hero_title, subtitle: content.hero_description, button_label: '', button_url: '', image_url: null }];

    const processSteps = [
        { title: content.process_step_one_title, description: content.process_step_one_description },
        { title: content.process_step_two_title, description: content.process_step_two_description },
        { title: content.process_step_three_title, description: content.process_step_three_description },
        { title: content.process_step_four_title, description: content.process_step_four_description },
    ];

    return (
        <PublicLayout title={t('public.home.title')} description={content.hero_description}>
            <Head title={t('public.home.title')} />

            {/* ─────────────────────────── HERO ────────────────────────────── */}
            <HeroSlider
                slides={heroSlides}
                eyebrow={content.hero_eyebrow}
                primaryCtaHref={primaryCtaHref}
                primaryCtaLabel={primaryCtaLabel}
                secondaryCtaHref={secondaryCtaHref}
                secondaryCtaLabel={secondaryCtaLabel}
                tertiaryCtaHref={tertiaryCtaHref}
                tertiaryCtaLabel={tertiaryCtaLabel}
                previousLabel={t('public.slider.previous')}
                nextLabel={t('public.slider.next')}
                metrics={[
                    { label: t('public.metrics.departments'), value: String(stats.departments) },
                    { label: t('public.metrics.advisory_categories'), value: String(stats.advisory_categories) },
                    { label: t('public.metrics.locales'), value: `${t('settings.locale_options.en')} / ${t('settings.locale_options.am')}` },
                ]}
            />

            {/* ───────────────────────────── ABOUT ─────────────────────────── */}
            <PublicSection
                id="about"
                tone="muted"
                eyebrow={t('public.about.eyebrow')}
                title={appMeta.legal_department_name || content.about_title}
                description={appMeta.tagline || appMeta.organization_description || content.about_description}
            >
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard label={t('public.metrics.departments')} value={String(stats.departments)} />
                    <StatCard label={t('public.metrics.advisory_categories')} value={String(stats.advisory_categories)} />
                    <StatCard label={t('public.metrics.locales')} value={`${stats.locales}`} />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoCard icon={ShieldCheck} title={t('public.highlights.secure_title')} description={t('public.highlights.secure_description')} />
                    <InfoCard icon={ClipboardCheckIcon} title={t('public.highlights.accountable_title')} description={t('public.highlights.accountable_description')} />
                    <InfoCard icon={MessageSquareIcon} title={t('public.highlights.bilingual_title')} description={t('public.highlights.bilingual_description')} />
                </div>
            </PublicSection>

            {/* ─────────────────────────── SERVICES ────────────────────────── */}
            <PublicSection
                id="services"
                eyebrow={t('public.services.eyebrow')}
                title={content.services_title}
                description={content.services_description}
                action={
                    <Link href={isAuthenticated ? primaryCtaHref : `${route('home')}#contact`} className={`${publicButtonPrimary} w-full sm:w-auto`}>
                        {isAuthenticated ? primaryCtaLabel : t('public.nav.contact')}
                    </Link>
                }
            >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoCard icon={ClipboardTextIcon} title={content.service_advisory_title} description={content.service_advisory_description} />
                    <InfoCard icon={ScaleIcon} title={content.service_case_support_title} description={content.service_case_support_description} />
                    <InfoCard icon={ScrollText} title={content.service_policy_title} description={content.service_policy_description} />
                </div>
            </PublicSection>

            {/* ──────────────────────── HOW IT WORKS ───────────────────────── */}
            <PublicSection id="process" tone="muted" eyebrow={t('public.process.eyebrow')} title={content.process_title} description={content.process_description}>

                {/* Desktop stepper */}
                <div className="hidden md:block">
                    <div className="relative">
                        <div className="absolute left-0 right-0 top-5 h-0.5 overflow-hidden bg-primary/20" aria-hidden="true">
                            <div className="public-step-line h-full bg-primary" />
                        </div>
                        <ol className="relative grid grid-cols-4 gap-6">
                            {processSteps.map((step, index) => (
                                <li key={`${index}-${step.title}`} className="flex flex-col items-center text-center">
                                    <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-[color:var(--app-surface)] text-sm font-bold text-primary">
                                        {index + 1}
                                    </div>
                                    <h3 className="mt-3 text-sm font-semibold text-[color:var(--app-foreground)]">{step.title}</h3>
                                    <p className="mt-1 text-[13px] leading-snug text-[color:var(--app-muted-foreground)]">{step.description}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>

                {/* Mobile stepper */}
                <ol className="space-y-4 md:hidden">
                    {processSteps.map((step, index) => (
                        <li key={`${index}-${step.title}`} className="flex gap-4 rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-4">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-[color:var(--color-on-primary)]">
                                {index + 1}
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-[color:var(--app-foreground)]">{step.title}</h3>
                                <p className="mt-0.5 text-xs text-[color:var(--app-muted-foreground)]">{step.description}</p>
                            </div>
                            {index < processSteps.length - 1 && (
                                <ChevronRight className="ml-auto h-5 w-5 shrink-0 text-[color:var(--app-border-strong)]" aria-hidden="true" />
                            )}
                        </li>
                    ))}
                </ol>
            </PublicSection>

            {/* ─────────────────────── REQUESTER PORTAL ────────────────────── */}
            <section aria-labelledby="portal-heading" className="border-b border-[color:var(--app-border)] bg-[color:var(--app-surface)] py-12 sm:py-20">
                <PublicContainer className="grid items-start gap-10 lg:grid-cols-12">
                    <div className="flex flex-col gap-4 public-band rounded-panel p-6 sm:p-8 lg:col-span-5">
                        <FilePenIcon className="h-8 w-8" aria-hidden="true" />
                        <p className="text-xs font-semibold text-white/75">{t('public.portal.eyebrow')}</p>
                        <h2 id="portal-heading" className="public-heading-accent text-2xl font-bold">{t('public.portal.quick_access_title')}</h2>
                        <p className="text-[15px] leading-relaxed text-white/85">{t('public.portal.description')}</p>
                        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            {isAuthenticated ? (
                                <>
                                    <Link href={primaryCtaHref} className={publicButtonOnDark}>{primaryCtaLabel}</Link>
                                    <Link href={secondaryCtaHref} className={publicButtonOnDarkGhost}>{secondaryCtaLabel}</Link>
                                </>
                            ) : (
                                <>
                                    <Link href={route('register')} className={publicButtonOnDark}>{t('public.actions.create_account')}</Link>
                                    <Link href={route('login')} className={publicButtonOnDarkGhost}>{t('auth.login')}</Link>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="grid min-w-0 gap-4 lg:col-span-7">
                        <InfoCard icon={FilePenIcon} title={t('public.portal.submit_card_title')} description={t('public.portal.submit_request_hint')} />
                        <InfoCard icon={HistoryIcon} title={t('public.portal.track_card_title')} description={t('public.portal.track_request_hint')} />
                        <InfoCard icon={BellIcon} title={t('public.portal.notify_card_title')} description={t('public.portal.notifications_hint')} />
                    </div>
                </PublicContainer>
            </section>

            {/* ──────────────────────────── POSTS ──────────────────────────── */}
            <PublicSection
                id="updates"
                tone="muted"
                eyebrow={t('public.posts.eyebrow')}
                title={content.posts_title}
                description={content.posts_description}
                action={
                    <Link href={route('posts.index')} className={`${publicButtonSecondary} w-full sm:w-auto`}>
                        {t('public.posts.view_all')}
                    </Link>
                }
            >
                {featuredPosts.length === 0 ? (
                    <EmptyState className={publicCardClass} title={t('public.posts.title')} description={t('public.posts.empty')} />
                ) : (
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {featuredPosts.map((post) => (
                            <li key={post.id} className="min-w-0">
                                <PostItem post={post} />
                            </li>
                        ))}
                    </ul>
                )}
            </PublicSection>

            {/* ───────────────────────── CTA + CONTACT ─────────────────────── */}
            <section aria-label={content.contact_title} className="bg-[color:var(--app-surface)] py-12 sm:py-20">
                <PublicContainer className="grid items-start gap-10 lg:grid-cols-12">
                    <div className="flex flex-col gap-4 public-band rounded-panel p-6 sm:p-8 lg:col-span-5">
                        <p className="text-xs font-semibold text-white/75">{t('public.cta.eyebrow')}</p>
                        <h2 className="public-heading-accent text-2xl font-bold">{content.cta_title}</h2>
                        <p className="text-[15px] leading-relaxed text-white/85">{content.cta_description}</p>
                        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            {isAuthenticated ? (
                                <>
                                    <Link href={primaryCtaHref} className={publicButtonOnDark}>{content.cta_primary_label || primaryCtaLabel}</Link>
                                    <Link href={secondaryCtaHref} className={publicButtonOnDarkGhost}>{content.cta_secondary_label || secondaryCtaLabel}</Link>
                                </>
                            ) : (
                                <>
                                    <Link href={route('register')} className={publicButtonOnDark}>
                                        {content.cta_primary_label || t('public.actions.submit_request')}
                                    </Link>
                                    <Link href={route('login')} className={publicButtonOnDarkGhost}>
                                        {content.cta_secondary_label || t('public.actions.track_requests')}
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    <div id="contact" className="min-w-0 lg:col-span-7">
                        <p className={publicEyebrowClass}>{t('public.contact.eyebrow')}</p>
                        <h2 className={publicHeadingClass}>{content.contact_title}</h2>
                        <p className="mt-4 text-base text-[color:var(--app-muted-foreground)]">{content.contact_description}</p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <ContactTile icon={Building2} label={t('public.contact.organization')} value={appMeta.organization.name || appMeta.organization_name} />
                            <ContactTile
                                icon={MailIcon}
                                label={t('public.contact.email')}
                                value={appMeta.support.email}
                                href={appMeta.support.email ? `mailto:${appMeta.support.email}` : undefined}
                            />
                            <ContactTile
                                icon={PhoneIcon}
                                label={t('public.contact.phone')}
                                value={appMeta.support.phone}
                                href={appMeta.support.phone ? `tel:${appMeta.support.phone.replace(/\s+/g, '')}` : undefined}
                            />
                            <ContactTile icon={ClockIcon} label={t('public.contact.hours')} value={content.contact_hours_value} />
                            <ContactTile icon={MapPinned} label={t('settings.fields.address')} value={appMeta.organization.address} />
                            <ContactTile icon={ScaleIcon} label={t('settings.fields.legal_department_name')} value={appMeta.legal_department_name} />
                        </div>
                    </div>
                </PublicContainer>
            </section>
        </PublicLayout>
    );
}

function isAuthEntryLink(url: string | null | undefined): boolean {
    if (!url) {
        return false;
    }

    return ['/login', '/register'].some((path) => url === path || url.endsWith(path));
}

type Icon = ComponentType<Omit<SVGProps<SVGSVGElement>, 'ref'>>;

function ContactTile({ icon: IconComponent, label, value, href }: { icon: Icon; label: string; value?: string | null; href?: string }) {
    // A detail that is not configured yet is left out rather than shown as a dash.
    if (!value) return null;

    return (
        <div className={`${publicCardClass} flex items-start gap-3.5 p-4`}>
            <PublicCardDecor glow={false} />
            <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
                <IconComponent className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div className="relative min-w-0">
                <p className="text-xs font-semibold text-[color:var(--app-muted-foreground)]">{label}</p>
                {href ? (
                    <a href={href} className="mt-1 block text-sm font-semibold text-[color:var(--app-foreground)] [overflow-wrap:anywhere] hover:text-primary hover:underline">
                        {value}
                    </a>
                ) : (
                    <p className="mt-1 text-sm font-semibold text-[color:var(--app-foreground)] [overflow-wrap:anywhere]">{value}</p>
                )}
            </div>
        </div>
    );
}

