import ApplicationLogo from '@/Components/ApplicationLogo';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import ThemeSwitcher from '@/Components/ThemeSwitcher';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, KeyboardEvent, ReactNode, useRef, useState } from 'react';

/**
 * The sign-in page: a brand-coloured panel on the left (on phones, a compact band on top) and a calm
 * form on the right. Motion is kept simple and every bit of it explains something: the page rises
 * in once, the emblem floats, a rejected attempt shakes the form, and a bar runs while signing in.
 * All of it stops under the reduced-motion preference (resources/css/sign-in.css).
 *
 * Used by the staff sign-in (Pages/Auth/Login) and the requester portal sign-in
 * (Pages/Requester/Auth/Login): each passes its own route, links and wording; the form keeps the
 * same fields (email, password, remember).
 */
export type SignInPageProps = {
    /** Document title. */
    headTitle: string;
    /** The line under "Welcome back". */
    subtitle?: string;
    status?: string;
    /** Where the form posts (route('login') or route('requester.login')). */
    action: string;
    /** The password reset page, when one exists. */
    resetHref?: string | null;
    /** The registration block under the form, when one applies. */
    register?: { href: string; prompt: string; label: string } | null;
};

/** 24-unit line glyphs for the brand panel. */
const ICONS = {
    scales: 'M12 3v18m-7 0h14M5 7h14M5 7l-3 7a3 3 0 0 0 6 0L5 7Zm14 0-3 7a3 3 0 0 0 6 0l-3-7Z',
    advisory: 'M8 10h8m-8 4h5m-7 6 3-3h9a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3',
    // A gavel (Lucide).
    litigation: 'm14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8',
    // A document with lines (Lucide file-text).
    lawsuit: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Zm-1 0v5h6M16 13H8m8 4H8m2-8H8',
    mail: 'M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75',
    lock: 'M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z',
};

function Icon({ d, className, strokeWidth = 1.75 }: { d: string; className?: string; strokeWidth?: number }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={d} />
        </svg>
    );
}

/** Staggered entrance: each block rises in a little after the one before it. */
function Rise({ delay, className = '', children }: { delay: number; className?: string; children: ReactNode }) {
    return (
        <div className={`si-rise ${className}`} style={{ animationDelay: `${delay}ms` }}>
            {children}
        </div>
    );
}

export default function SignInPage({ headTitle, subtitle, status, action, resetHref, register }: SignInPageProps) {
    const { t } = useI18n();
    const { props } = usePage<PageProps>();
    const appMeta = props.appMeta;

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const formRef = useRef<HTMLDivElement>(null);

    const systemName = appMeta.application_name;
    const department = appMeta.legal_department_name || appMeta.organization_name || '';
    const orgName = appMeta.organization_name || appMeta.legal_department_name || appMeta.application_name;
    const about = appMeta.tagline || '';
    const support = [appMeta.support.email, appMeta.support.phone].filter(Boolean).join(' · ');
    // A configured logo that fails to load gives way to the built-in mark instead of a broken-image glyph.
    const [logoFailed, setLogoFailed] = useState(false);
    const logoUrl = logoFailed ? '' : appMeta.logo_url || '';

    const logo = (size: string, fill: string) =>
        logoUrl ? (
            <img src={logoUrl} onError={() => setLogoFailed(true)} alt="" decoding="async" className={`${size} object-contain`} />
        ) : (
            <ApplicationLogo className={`${size} ${fill}`} />
        );

    // Every rejected attempt shakes the form once, even with the same message as before. The class
    // is restarted in place, so the form keeps its focus and values (a remount would not).
    const shake = () => {
        const form = formRef.current;
        if (!form) return;
        form.classList.remove('si-shake');
        void form.offsetWidth;
        form.classList.add('si-shake');
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(action, { onError: shake, onFinish: () => reset('password') });
    };

    const watchCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
        if (typeof event.getModifierState === 'function') setCapsLock(event.getModifierState('CapsLock'));
    };

    const services: Array<{ key: keyof typeof ICONS; label: string }> = [
        { key: 'advisory', label: t('auth.stage.services.advisory') },
        { key: 'litigation', label: t('auth.stage.services.litigation') },
        { key: 'lawsuit', label: t('auth.stage.services.lawsuit') },
    ];

    const fieldClass = (invalid: boolean) =>
        `h-11 w-full rounded-control border bg-[color:var(--app-surface)] pl-10 pr-10 text-sm text-[color:var(--app-foreground)] placeholder:text-[color:var(--app-muted-foreground)] transition-[border-color,box-shadow] focus:outline-none focus:ring-4 ${
            invalid
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                : 'border-[color:var(--app-border-strong)] hover:border-[color:var(--app-foreground)] focus:border-primary focus:ring-primary/15'
        }`;

    return (
        <div className="public-theme flex min-h-screen flex-col bg-[color:var(--app-background)] lg:flex-row">
            <Head title={headTitle} />

            {/* ── Brand panel ─────────────────────────────────────────────── */}
            <aside className="si-panel relative isolate overflow-hidden text-white lg:flex lg:w-[46%] lg:max-w-[640px] lg:flex-col">
                {/* A soft glow drifting slowly behind everything. */}
                <div className="si-drift pointer-events-none absolute -left-24 -top-24 -z-10 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.16),transparent)]" aria-hidden="true" />
                <div className="si-drift pointer-events-none absolute -bottom-32 -right-24 -z-10 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-accent-strong)_28%,transparent),transparent)]" style={{ animationDelay: '-8s' }} aria-hidden="true" />

                <div className="relative flex items-center gap-3 px-6 py-5 lg:px-12 lg:pt-10">
                    <Link href={route('home')} className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                            {logo('h-6 w-6', 'fill-white')}
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{systemName}</span>
                            {department ? <span className="block truncate text-xs text-white/60">{department}</span> : null}
                        </span>
                    </Link>
                </div>

                <div className="relative hidden flex-1 flex-col items-center justify-center px-12 pb-6 text-center lg:flex">
                    {/* The emblem: scales of justice floating inside a slowly turning ring. */}
                    <Rise delay={80} className="mb-10">
                        <div className="relative mx-auto h-28 w-28">
                            <div className="si-spin absolute inset-0 rounded-full border border-dashed border-white/25" aria-hidden="true" />
                            <div className="absolute inset-3 rounded-full bg-white/[0.06] ring-1 ring-white/15" aria-hidden="true" />
                            <div className="si-float absolute inset-0 flex items-center justify-center">
                                <Icon d={ICONS.scales} className="h-12 w-12 text-white" strokeWidth={1.4} />
                            </div>
                        </div>
                    </Rise>

                    <Rise delay={160}>
                        <h1 className="max-w-md text-[2.1rem] font-bold leading-[1.12] tracking-tight xl:text-[2.4rem]">
                            {t('auth.stage.headline')}{' '}
                            <span className="text-[color:var(--color-accent-on-band)]">{t('auth.stage.headline_accent')}</span>
                        </h1>
                    </Rise>
                    {about ? (
                        <Rise delay={240}>
                            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">{about}</p>
                        </Rise>
                    ) : null}

                    <ul className="mt-9 w-full max-w-sm space-y-3 text-left">
                        {services.map((service, i) => (
                            <li key={service.key}>
                                <Rise delay={320 + i * 90} className="flex items-center gap-3 rounded-card bg-white/[0.06] px-4 py-3 ring-1 ring-white/10">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-[color:var(--color-accent-on-band)]">
                                        <Icon d={ICONS[service.key]} className="h-4 w-4" />
                                    </span>
                                    <span className="text-sm font-medium text-white/90">{service.label}</span>
                                </Rise>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative hidden px-12 pb-8 text-xs text-white/45 lg:block">
                    © {new Date().getFullYear()} {orgName}
                    <span className="mt-1 block">{t('app.credit')}</span>
                </p>
            </aside>

            {/* ── Form ───────────────────────────────────────────────────── */}
            <main className="relative flex flex-1 flex-col">
                {processing ? (
                    <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-primary/15" aria-hidden="true">
                        <div className="si-progress h-full w-1/3 bg-primary" />
                    </div>
                ) : null}

                <div className="flex items-center justify-end gap-2 px-6 py-5 lg:px-10">
                    <LanguageSwitcher variant="toolbar" />
                    {appMeta.appearance.allow_user_theme_switching ? <ThemeSwitcher variant="toolbar" /> : null}
                </div>

                <div className="flex flex-1 items-center justify-center px-6 pb-10">
                    <div ref={formRef} className="w-full max-w-[400px]">
                        <Rise delay={120}>
                            <h2 className="text-2xl font-bold tracking-tight text-[color:var(--app-foreground)]">{t('auth.welcome_back')}</h2>
                            <p className="mt-1.5 text-sm text-[color:var(--app-muted-foreground)]">{subtitle ?? t('auth.sign_in_hint')}</p>
                        </Rise>

                        {appMeta.security.maintenance_banner_enabled ? (
                            <Rise delay={160} className="mt-6">
                                <div role="status" className="flex items-start gap-2.5 rounded-card border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-300">
                                    <Icon d="M12 9v3.75m0 3.75h.008M10.34 3.94 1.82 18a1.875 1.875 0 0 0 1.6 2.82h17.16a1.875 1.875 0 0 0 1.6-2.82L13.66 3.94a1.875 1.875 0 0 0-3.32 0Z" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                                    {t('common.maintenance_notice')}
                                </div>
                            </Rise>
                        ) : null}

                        {status ? (
                            <Rise delay={160} className="mt-6">
                                <div role="status" className="flex items-start gap-2.5 rounded-card border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-400">
                                    <Icon d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                                    {status}
                                </div>
                            </Rise>
                        ) : null}

                        <form onSubmit={submit} className="mt-8 space-y-5">
                            <Rise delay={200}>
                                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[color:var(--app-foreground)]">
                                    {t('auth.email')}
                                </label>
                                <div className="relative">
                                    <Icon d={ICONS.mail} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--app-muted-foreground)]" />
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        autoComplete="username"
                                        autoFocus
                                        required
                                        aria-invalid={errors.email ? 'true' : undefined}
                                        aria-describedby={errors.email ? 'email-error' : undefined}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="you@example.com"
                                        className={fieldClass(Boolean(errors.email))}
                                    />
                                </div>
                                {errors.email ? (
                                    <p id="email-error" role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.email}</p>
                                ) : null}
                            </Rise>

                            <Rise delay={260}>
                                <div className="mb-1.5 flex items-center justify-between gap-3">
                                    <label htmlFor="password" className="text-sm font-medium text-[color:var(--app-foreground)]">
                                        {t('auth.password')}
                                    </label>
                                    {resetHref ? (
                                        <Link href={resetHref} className="text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                                            {t('auth.forgot_password')}
                                        </Link>
                                    ) : null}
                                </div>
                                <div className="relative">
                                    <Icon d={ICONS.lock} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--app-muted-foreground)]" />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        autoComplete="current-password"
                                        required
                                        aria-invalid={errors.password ? 'true' : undefined}
                                        aria-describedby={[errors.password ? 'password-error' : null, capsLock ? 'caps-lock-warning' : null].filter(Boolean).join(' ') || undefined}
                                        onChange={(e) => setData('password', e.target.value)}
                                        onKeyDown={watchCapsLock}
                                        onKeyUp={watchCapsLock}
                                        onBlur={() => setCapsLock(false)}
                                        placeholder="••••••••"
                                        className={fieldClass(Boolean(errors.password))}
                                    />
                                    <button
                                        type="button"
                                        data-no-icon
                                        onClick={() => setShowPassword((v) => !v)}
                                        aria-label={showPassword ? t('auth.hide_password') : t('auth.show_password')}
                                        aria-pressed={showPassword}
                                        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-control text-[color:var(--app-muted-foreground)] transition-colors hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                    >
                                        {showPassword ? (
                                            <Icon d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" className="h-4 w-4" strokeWidth={2} />
                                        ) : (
                                            <Icon d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" className="h-4 w-4" strokeWidth={2} />
                                        )}
                                    </button>
                                </div>
                                {capsLock ? (
                                    <p id="caps-lock-warning" role="status" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                                        <Icon d="M12 4 5 11h4v5h6v-5h4l-7-7ZM9 20h6" className="h-3.5 w-3.5" strokeWidth={2} />
                                        {t('auth.caps_lock')}
                                    </p>
                                ) : null}
                                {errors.password ? (
                                    <p id="password-error" role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.password}</p>
                                ) : null}
                            </Rise>

                            <Rise delay={320}>
                                <label htmlFor="remember" className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[color:var(--app-muted-foreground)]">
                                    <input
                                        id="remember"
                                        type="checkbox"
                                        name="remember"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-4 w-4 rounded border-[color:var(--app-border-strong)] bg-[color:var(--app-surface)] text-primary focus:ring-2 focus:ring-primary focus:ring-offset-0"
                                    />
                                    {t('auth.remember_me')}
                                </label>
                            </Rise>

                            <Rise delay={380}>
                                <button
                                    type="submit"
                                    data-no-icon
                                    disabled={processing}
                                    className="public-button group flex h-11 w-full items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-[color:var(--color-on-primary)] transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--app-background)] disabled:cursor-wait disabled:opacity-80"
                                >
                                    {processing ? (
                                        <>
                                            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                            {t('auth.signing_in')}
                                        </>
                                    ) : (
                                        <>
                                            {t('auth.sign_in')}
                                            <Icon d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2.25} />
                                        </>
                                    )}
                                </button>
                            </Rise>
                        </form>

                        {register ? (
                            <Rise delay={440} className="mt-8 text-center text-sm text-[color:var(--app-muted-foreground)]">
                                {register.prompt}{' '}
                                <Link href={register.href} className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                                    {register.label}
                                </Link>
                            </Rise>
                        ) : null}
                    </div>
                </div>

                {support ? <p className="px-6 pb-6 text-center text-xs text-[color:var(--app-muted-foreground)] lg:px-10">{support}</p> : null}
            </main>
        </div>
    );
}
