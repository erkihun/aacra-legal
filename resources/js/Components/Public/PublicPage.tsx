import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useI18n } from '@/lib/i18n';

/**
 * The public page grid, ported from EUISIS Components/public/PublicPage.tsx.
 * Every public page shares one width and one set of gutters
 * (`max-w-7xl px-4 sm:px-6 lg:px-8`), so the header, hero, content and
 * footer line up on the same edges.
 */
export function PublicContainer({ children, narrow = false, className = '' }: {
    children: ReactNode;
    /** Reading width for long text (post body). */
    narrow?: boolean;
    className?: string;
}) {
    return (
        <div className={`mx-auto w-full min-w-0 px-4 sm:px-6 lg:px-8 ${narrow ? 'max-w-3xl' : 'max-w-7xl'} ${className}`}>
            {children}
        </div>
    );
}

export type Crumb = { label: string; href?: string };

/** Home → Section → Page. Never shown on Home itself. */
export function PublicBreadcrumbs({ items, onDark = false }: { items: Crumb[]; onDark?: boolean }) {
    const { t } = useI18n();

    const linkClass = onDark
        ? 'text-white/85 hover:text-white hover:underline'
        : 'hover:text-[color:var(--app-foreground)] hover:underline';
    const currentClass = onDark ? 'truncate text-white' : 'truncate text-[color:var(--app-foreground)]';

    return (
        <nav aria-label={t('public.breadcrumb')} className="mb-4">
            <ol className={`flex flex-wrap items-center gap-1 text-sm ${onDark ? 'text-white/75' : 'text-[color:var(--app-muted-foreground)]'}`}>
                <li>
                    <Link href={route('home')} className={linkClass}>{t('public.nav.home')}</Link>
                </li>
                {items.map((item, index) => {
                    const last = index === items.length - 1;
                    return (
                        <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
                            <span aria-hidden="true" className={onDark ? 'text-white/50' : 'text-[color:var(--app-border-strong)]'}>/</span>
                            {item.href && !last ? (
                                <Link href={item.href} className={linkClass}>{item.label}</Link>
                            ) : (
                                <span aria-current={last ? 'page' : undefined} className={currentClass}>{item.label}</span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

/**
 * The page title block: the home hero's face (navy gradient, grid, glow and
 * accent line; styles in resources/css/public-site.css), shorter than home.
 */
export function PublicPageHeader({ title, description, breadcrumbs, actions, meta, eyebrow, compact = false }: {
    title: string;
    description?: string;
    breadcrumbs?: Crumb[];
    actions?: ReactNode;
    /** Small metadata line under the title (e.g. a publication date). */
    meta?: ReactNode;
    /** Optional pill above the title, as on the home hero. */
    eyebrow?: string;
    compact?: boolean;
}) {
    return (
        <section aria-labelledby="page-heading" className={`public-hero ${compact ? 'py-6 sm:py-10' : 'py-8 sm:py-14'}`}>
            <div className="public-hero-grid" aria-hidden="true" />
            <div className="public-hero-orb" aria-hidden="true" />

            <PublicContainer className="relative">
                {breadcrumbs && breadcrumbs.length > 0 && (
                    <div className="hidden sm:block">
                        <PublicBreadcrumbs items={breadcrumbs} onDark />
                    </div>
                )}
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div className="min-w-0 max-w-3xl">
                        {eyebrow && (
                            <span className="public-hero-enter mb-4 inline-block rounded-full border border-[color:color-mix(in_srgb,var(--color-accent-on-band)_35%,transparent)] bg-[color:color-mix(in_srgb,var(--color-accent-on-band)_14%,transparent)] px-3 py-1 text-xs font-semibold text-[color:var(--color-accent-on-band)]">
                                {eyebrow}
                            </span>
                        )}
                        <h1
                            id="page-heading"
                            className={`public-hero-enter font-extrabold text-white [overflow-wrap:anywhere] ${compact ? 'text-2xl sm:text-3xl' : 'text-[28px] sm:text-4xl'}`}
                        >
                            {title}
                        </h1>
                        {meta && <div className="public-hero-enter mt-3 text-sm text-white/75">{meta}</div>}
                        {description && <p className="public-hero-enter mt-3 text-base leading-relaxed text-white/85 sm:mt-4 sm:text-lg">{description}</p>}
                    </div>
                    {actions && <div className="public-hero-enter flex shrink-0 flex-wrap gap-3">{actions}</div>}
                </div>
            </PublicContainer>
        </section>
    );
}

/** The small label above a section heading. */
export const publicEyebrowClass = 'mb-2 text-sm font-bold text-primary';

/** Section heading, at the home page's size and weight, with its accent bar. */
export const publicHeadingClass = 'public-heading-accent text-2xl font-bold tracking-tight text-[color:var(--app-foreground)] sm:text-3xl';

/**
 * A band of content, at the home page's rhythm. Bands alternate `default`
 * (white) and `muted` (gray-50) down the page.
 *
 * A section with an `action` puts its heading on the left beside that link;
 * otherwise the heading is centred.
 */
export function PublicSection({ title, eyebrow, description, action, children, id, tone = 'default', className = '' }: {
    title?: string;
    /** Small label above the heading. */
    eyebrow?: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
    id?: string;
    tone?: 'default' | 'muted';
    className?: string;
}) {
    const headingId = id ? `${id}-heading` : undefined;
    const background = tone === 'muted' ? 'bg-[color:var(--app-background)]' : 'bg-[color:var(--app-surface)]';

    return (
        <section
            id={id}
            aria-labelledby={title ? headingId : undefined}
            className={`${background} border-b border-[color:var(--app-border)] py-12 sm:py-20 ${className}`}
        >
            <PublicContainer>
                {(title || action) && (
                    action ? (
                        <div className="mb-8 flex flex-wrap items-end justify-between gap-3 sm:mb-10">
                            <div className="min-w-0 max-w-3xl">
                                {eyebrow && <p className={publicEyebrowClass}>{eyebrow}</p>}
                                {title && <h2 id={headingId} className={publicHeadingClass}>{title}</h2>}
                                {description && <p className="mt-3 text-base text-[color:var(--app-muted-foreground)]">{description}</p>}
                            </div>
                            {action}
                        </div>
                    ) : (
                        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
                            {eyebrow && <p className={publicEyebrowClass}>{eyebrow}</p>}
                            {title && <h2 id={headingId} className={publicHeadingClass}>{title}</h2>}
                            {description && <p className="mt-3 text-base text-[color:var(--app-muted-foreground)]">{description}</p>}
                        </div>
                    )
                )}
                {children}
            </PublicContainer>
        </section>
    );
}

/**
 * The home page's trust/module card: a soft shadow, a gradient rule across
 * the top-left corner and a faint glow behind the icon (PublicCardDecor), and
 * a lift on hover. Every card on the public site is this card.
 */
export const publicCardClass =
    'public-card group relative min-w-0 overflow-hidden border border-[color:var(--app-card-border)] bg-[color:var(--app-card)] p-5 [overflow-wrap:anywhere]';

/** The same card as a link: it lifts and its border darkens on hover. */
export const publicCardInteractiveClass =
    `${publicCardClass} hover:border-[color:var(--app-border-strong)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary`;

/** The decoration inside a public card. Render first among its children. */
export function PublicCardDecor({ glow = true }: { glow?: boolean }) {
    return (
        <>
            <div
                className="absolute left-0 top-0 h-1 w-1/2 bg-gradient-to-r from-primary via-primary/45 to-transparent"
                style={{ borderTopLeftRadius: 'inherit' }}
                aria-hidden="true"
            />
            {glow && (
                <div
                    className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-primary/10 blur-3xl"
                    aria-hidden="true"
                />
            )}
        </>
    );
}

/** The square icon tile on a card, as on the home grids. */
export const publicIconTileClass =
    'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-panel bg-primary/10 text-primary shadow-sm ring-1 ring-primary/15 transition duration-200 group-hover:scale-105';

/*
 * Buttons, as on the home page: chunkier than the admin controls, with the
 * white-on-navy pair used inside the hero. At least 44px tall for touch.
 */
const publicButtonBase =
    'public-button inline-flex min-h-[44px] items-center justify-center gap-2 px-6 py-3 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50';

export const publicButtonPrimary =
    `${publicButtonBase} bg-primary text-[color:var(--color-on-primary)] shadow-md hover:bg-primary-hover focus-visible:ring-primary`;

export const publicButtonSecondary =
    `${publicButtonBase} border border-[color:var(--app-border-strong)] bg-[color:var(--app-surface)] font-semibold text-[color:var(--app-foreground)] hover:bg-[color:var(--app-surface-muted)] focus-visible:ring-primary`;

/** Filled white button, for use on the hero band. */
export const publicButtonOnDark =
    `${publicButtonBase} bg-white text-[color:var(--color-band)] shadow-[0_8px_20px_-10px_rgb(0_0_0_/_0.5)] hover:bg-white/90 focus-visible:ring-white`;

/** Outlined button, for use on the hero band. */
export const publicButtonOnDarkGhost =
    `${publicButtonBase} border border-white/30 bg-white/10 font-semibold text-white backdrop-blur-sm hover:bg-white/20 focus-visible:ring-white`;

/** Inline text link for "View all"-style actions. */
export const publicLinkClass =
    'inline-flex items-center text-sm font-semibold text-primary underline-offset-4 hover:underline focus:outline-none focus-visible:underline';

/*
 * The compact header controls (EUISIS `buttonClassName({ size: 'sm' })`):
 * 32px tall, control radius, used in the sticky header and mobile menu.
 */
const headerButtonBase =
    'public-button inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1';

export const headerButtonPrimary = `${headerButtonBase} bg-primary text-[color:var(--color-on-primary)] hover:bg-primary-hover`;
export const headerButtonOutline =
    `${headerButtonBase} border border-[color:var(--app-border-strong)] bg-[color:var(--app-surface)] text-[color:var(--app-foreground)] hover:bg-[color:var(--app-surface-muted)]`;
export const headerButtonGhost =
    `${headerButtonBase} text-[color:var(--app-muted-foreground)] hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)]`;
export const headerIconButton =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-[color:var(--app-muted-foreground)] transition-colors hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';
