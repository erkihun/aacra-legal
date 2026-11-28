import {
    BellIcon,
    Building2,
    GlobalIcon,
    MailIcon,
    MessageSquareIcon,
    MonitorIcon,
    PaletteIcon,
    SendIcon,
    SettingsIcon,
    ShieldCheck,
    type NavIcon,
} from '@/Components/NavIcons';
import ColorSettingField from '@/Components/Settings/ColorSettingField';
import FieldRow, { FieldError, Switch, smallButtonClass } from '@/Components/Settings/FieldRow';
import ImageSettingField from '@/Components/Settings/ImageSettingField';
import SecretSettingField from '@/Components/Settings/SecretSettingField';
import SettingsCard, { SettingsAlert } from '@/Components/Settings/SettingsCard';
import SettingsNav, { type SettingsNavGroup } from '@/Components/Settings/SettingsNav';
import { AppearancePreview, BrandingPreview, ContactPreview } from '@/Components/Settings/SettingsPreviews';
import {
    ChipsSetting,
    NumberSetting,
    SelectSetting,
    SwitchSetting,
    TextareaSetting,
    TextSetting,
} from '@/Components/Settings/SettingField';
import BackButton from '@/Components/Ui/BackButton';
import PageContainer from '@/Components/Ui/PageContainer';
import SectionHeader from '@/Components/Ui/SectionHeader';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { cn } from '@/lib/cn';
import { finishSuccessfulSubmission } from '@/lib/form-submission';
import { useI18n } from '@/lib/i18n';
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';

type SettingsGroupKey =
    | 'general'
    | 'organization'
    | 'localization'
    | 'notifications'
    | 'email'
    | 'sms'
    | 'telegram'
    | 'security'
    | 'appearance'
    | 'public_website';

type SettingsPageProps = {
    settingsGroups: Record<SettingsGroupKey, Record<string, any>>;
    activeTab: SettingsGroupKey;
    groups: Array<{ key: SettingsGroupKey; label: string; update_route: string }>;
    locales: Array<{ value: string; label: string }>;
    timezones: string[];
    dashboardRoutes: Array<{ value: string; label: string }>;
    themeOptions: Array<{ value: string; label: string }>;
    buttonStyleOptions: Array<{ value: string; label: string }>;
    cardRadiusOptions: Array<{ value: string; label: string }>;
    tableDensityOptions: Array<{ value: string; label: string }>;
    uiStyleOptions?: Array<{ value: string; label: string }>;
};

type NavGroupKey = 'organization' | 'communication' | 'security';

/* Where each settings group sits in the section navigation, as EUISIS groups its sections. */
const SECTIONS: Record<SettingsGroupKey, { icon: NavIcon; group: NavGroupKey }> = {
    general: { icon: SettingsIcon, group: 'organization' },
    organization: { icon: Building2, group: 'organization' },
    localization: { icon: GlobalIcon, group: 'organization' },
    appearance: { icon: PaletteIcon, group: 'organization' },
    public_website: { icon: MonitorIcon, group: 'organization' },
    notifications: { icon: BellIcon, group: 'communication' },
    email: { icon: MailIcon, group: 'communication' },
    sms: { icon: MessageSquareIcon, group: 'communication' },
    telegram: { icon: SendIcon, group: 'communication' },
    security: { icon: ShieldCheck, group: 'security' },
};

const NAV_GROUPS: NavGroupKey[] = ['organization', 'communication', 'security'];

/** The Notifications switch that turns each channel on, for the "Off" marker in the section list. */
const CHANNEL_SWITCHES: Partial<Record<SettingsGroupKey, string>> = {
    email: 'email_notifications_enabled',
    sms: 'sms_notifications_enabled',
    telegram: 'telegram_notifications_enabled',
};

/** Upload fields cleared after a successful save, per group. */
const FILE_FIELDS: Partial<Record<SettingsGroupKey, string[]>> = {
    general: ['system_logo', 'favicon', 'stamp'],
};

export default function SystemSettingsIndex({
    settingsGroups,
    activeTab,
    groups,
    locales,
    timezones,
    dashboardRoutes,
    themeOptions,
    buttonStyleOptions,
    cardRadiusOptions,
    tableDensityOptions,
    uiStyleOptions = [],
}: SettingsPageProps) {
    const { t } = useI18n();

    const generalForm = useForm({
        application_name: settingsGroups.general.application_name ?? '',
        application_short_name: settingsGroups.general.application_short_name ?? '',
        organization_name: settingsGroups.general.organization_name ?? '',
        legal_department_name: settingsGroups.general.legal_department_name ?? '',
        tagline: settingsGroups.general.tagline ?? '',
        support_email: settingsGroups.general.support_email ?? '',
        support_phone: settingsGroups.general.support_phone ?? '',
        default_dashboard_route: settingsGroups.general.default_dashboard_route ?? 'dashboard',
        system_logo: null as File | null,
        favicon: null as File | null,
        stamp: null as File | null,
    });

    const organizationForm = useForm({
        office_name: settingsGroups.organization.office_name ?? '',
        address: settingsGroups.organization.address ?? '',
        contact_phone: settingsGroups.organization.contact_phone ?? '',
        contact_email: settingsGroups.organization.contact_email ?? '',
        working_hours_text: settingsGroups.organization.working_hours_text ?? '',
        organization_description: settingsGroups.organization.organization_description ?? '',
        footer_text: settingsGroups.organization.footer_text ?? '',
    });

    const localizationForm = useForm({
        default_locale: settingsGroups.localization.default_locale ?? 'en',
        supported_locales: (settingsGroups.localization.supported_locales ?? ['en', 'am']) as string[],
        fallback_locale: settingsGroups.localization.fallback_locale ?? 'en',
        timezone: settingsGroups.localization.timezone ?? 'Africa/Addis_Ababa',
        date_format: settingsGroups.localization.date_format ?? 'Y-m-d',
        datetime_format: settingsGroups.localization.datetime_format ?? 'Y-m-d H:i',
    });

    const notificationForm = useForm({
        database_notifications_enabled: Boolean(settingsGroups.notifications.database_notifications_enabled ?? true),
        email_notifications_enabled: Boolean(settingsGroups.notifications.email_notifications_enabled ?? true),
        sms_notifications_enabled: Boolean(settingsGroups.notifications.sms_notifications_enabled ?? true),
        telegram_notifications_enabled: Boolean(settingsGroups.notifications.telegram_notifications_enabled ?? true),
        advisory_due_reminder_days: String(settingsGroups.notifications.advisory_due_reminder_days ?? 2),
        hearing_reminder_days: String(settingsGroups.notifications.hearing_reminder_days ?? 3),
        appeal_deadline_reminder_days: String(settingsGroups.notifications.appeal_deadline_reminder_days ?? 5),
    });

    const emailForm = useForm({
        mail_from_name: settingsGroups.email.mail_from_name ?? '',
        mail_from_address: settingsGroups.email.mail_from_address ?? '',
        mail_driver_label: settingsGroups.email.mail_driver_label ?? '',
        mail_host_label: settingsGroups.email.mail_host_label ?? '',
        mail_port_label: settingsGroups.email.mail_port_label ?? '',
    });

    const smsForm = useForm({
        sms_enabled: Boolean(settingsGroups.sms.sms_enabled ?? true),
        provider_name: settingsGroups.sms.provider_name ?? '',
        sender_name: settingsGroups.sms.sender_name ?? '',
        provider_base_url: settingsGroups.sms.provider_base_url ?? '',
        configuration_notes: settingsGroups.sms.configuration_notes ?? '',
    });

    const telegramForm = useForm({
        telegram_enabled: Boolean(settingsGroups.telegram.telegram_enabled ?? true),
        bot_username: settingsGroups.telegram.bot_username ?? '',
        bot_token: '',
        bot_token_masked: settingsGroups.telegram.bot_token_masked ?? '',
        bot_token_configured: Boolean(settingsGroups.telegram.bot_token_configured ?? false),
        default_chat_target: settingsGroups.telegram.default_chat_target ?? '',
        configuration_notes: settingsGroups.telegram.configuration_notes ?? '',
    });

    const securityForm = useForm({
        password_min_length: String(settingsGroups.security.password_min_length ?? 8),
        password_complexity_enabled: Boolean(settingsGroups.security.password_complexity_enabled ?? false),
        session_timeout_minutes: String(settingsGroups.security.session_timeout_minutes ?? 120),
        allowed_file_types: ((settingsGroups.security.allowed_file_types ?? []) as string[]).join(', '),
        max_upload_size_mb: String(settingsGroups.security.max_upload_size_mb ?? 10),
        maintenance_banner_enabled: Boolean(settingsGroups.security.maintenance_banner_enabled ?? false),
    });

    const appearanceForm = useForm({
        default_theme: settingsGroups.appearance.default_theme ?? 'light',
        allow_user_theme_switching: Boolean(settingsGroups.appearance.allow_user_theme_switching ?? true),
        sidebar_compact_default: Boolean(settingsGroups.appearance.sidebar_compact_default ?? false),
        table_density: settingsGroups.appearance.table_density ?? 'comfortable',
        primary_color: settingsGroups.appearance.primary_color ?? '#122170',
        secondary_color: settingsGroups.appearance.secondary_color ?? '#1d3084',
        accent_color: settingsGroups.appearance.accent_color ?? '#d12908',
        button_style: settingsGroups.appearance.button_style ?? 'pill',
        card_radius: settingsGroups.appearance.card_radius ?? 'soft',
        sidebar_color: settingsGroups.appearance.sidebar_color ?? '#ffffff',
        ui_style: settingsGroups.appearance.ui_style ?? 'swiss',
    });

    const publicWebsiteForm = useForm({
        hero_eyebrow: settingsGroups.public_website.hero_eyebrow ?? '',
        hero_title: settingsGroups.public_website.hero_title ?? '',
        hero_description: settingsGroups.public_website.hero_description ?? '',
        about_title: settingsGroups.public_website.about_title ?? '',
        about_description: settingsGroups.public_website.about_description ?? '',
        services_title: settingsGroups.public_website.services_title ?? '',
        services_description: settingsGroups.public_website.services_description ?? '',
        service_advisory_title: settingsGroups.public_website.service_advisory_title ?? '',
        service_advisory_description: settingsGroups.public_website.service_advisory_description ?? '',
        service_case_support_title: settingsGroups.public_website.service_case_support_title ?? '',
        service_case_support_description: settingsGroups.public_website.service_case_support_description ?? '',
        service_policy_title: settingsGroups.public_website.service_policy_title ?? '',
        service_policy_description: settingsGroups.public_website.service_policy_description ?? '',
        process_title: settingsGroups.public_website.process_title ?? '',
        process_description: settingsGroups.public_website.process_description ?? '',
        process_step_one_title: settingsGroups.public_website.process_step_one_title ?? '',
        process_step_one_description: settingsGroups.public_website.process_step_one_description ?? '',
        process_step_two_title: settingsGroups.public_website.process_step_two_title ?? '',
        process_step_two_description: settingsGroups.public_website.process_step_two_description ?? '',
        process_step_three_title: settingsGroups.public_website.process_step_three_title ?? '',
        process_step_three_description: settingsGroups.public_website.process_step_three_description ?? '',
        process_step_four_title: settingsGroups.public_website.process_step_four_title ?? '',
        process_step_four_description: settingsGroups.public_website.process_step_four_description ?? '',
        posts_title: settingsGroups.public_website.posts_title ?? '',
        posts_description: settingsGroups.public_website.posts_description ?? '',
        cta_title: settingsGroups.public_website.cta_title ?? '',
        cta_description: settingsGroups.public_website.cta_description ?? '',
        cta_primary_label: settingsGroups.public_website.cta_primary_label ?? '',
        cta_secondary_label: settingsGroups.public_website.cta_secondary_label ?? '',
        contact_title: settingsGroups.public_website.contact_title ?? '',
        contact_description: settingsGroups.public_website.contact_description ?? '',
        contact_hours_value: settingsGroups.public_website.contact_hours_value ?? '',
        hero_slides: (settingsGroups.public_website.hero_slides ?? []).map((slide: any, index: number) => ({
            title: slide.title ?? '',
            subtitle: slide.subtitle ?? '',
            button_label: slide.button_label ?? '',
            button_url: slide.button_url ?? '',
            display_order: String(slide.display_order ?? index + 1),
            is_active: Boolean(slide.is_active ?? true),
            image: null as File | null,
            image_path: slide.image_path ?? null,
            image_url: slide.image_url ?? null,
        })),
    });

    const forms: Record<SettingsGroupKey, any> = {
        general: generalForm,
        organization: organizationForm,
        localization: localizationForm,
        notifications: notificationForm,
        email: emailForm,
        sms: smsForm,
        telegram: telegramForm,
        security: securityForm,
        appearance: appearanceForm,
        public_website: publicWebsiteForm,
    };

    /*
     * After a save the form's baseline becomes what was saved, so "Unsaved
     * changes" clears; chosen uploads are emptied in the baseline as well.
     */
    const markSaved = (form: any, resetFields: string[] = []) => {
        form.setDefaults({
            ...form.data,
            ...Object.fromEntries(resetFields.map((field) => [field, null])),
        });
    };

    const submitWithFiles = (form: any, routeName: string, resetFields: string[] = []) => {
        form.transform((data: any) => ({
            ...data,
            _method: 'put',
        }));

        form.post(routeName, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                markSaved(form, resetFields);
                finishSuccessfulSubmission(form, {
                    preserveScroll: true,
                    reset: resetFields,
                });
            },
            onError: focusFirstInvalid,
            onFinish: () => {
                form.transform((data: any) => data);
            },
        });
    };

    const submitSection = (form: any, routeName: string) => {
        form.put(routeName, {
            preserveScroll: true,
            onSuccess: () => {
                markSaved(form);
                finishSuccessfulSubmission(form, {
                    preserveScroll: true,
                    syncDefaults: true,
                });
            },
            onError: focusFirstInvalid,
        });
    };

    const submitLocalization = (form: any, routeName: string) => {
        form.transform((data: any) => ({
            ...data,
            _method: 'put',
        }));
        form.post(routeName, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                markSaved(form);
                finishSuccessfulSubmission(form, {
                    preserveScroll: true,
                    syncDefaults: true,
                });
            },
            onError: focusFirstInvalid,
            onFinish: () => form.transform((data: any) => data),
        });
    };

    /* Each group posts the way it always has: uploads and the localization form as multipart, the rest as PUT. */
    const submitGroup = (key: SettingsGroupKey, routeName: string) => {
        const form = forms[key];
        if (key === 'localization') {
            submitLocalization(form, routeName);
        } else if (['general', 'organization', 'notifications', 'email', 'public_website'].includes(key)) {
            submitWithFiles(form, routeName, FILE_FIELDS[key] ?? []);
        } else {
            submitSection(form, routeName);
        }
    };

    const available = groups.map((group) => group.key);
    const [active, setActive] = useState<SettingsGroupKey>(() => (available.includes(activeTab) ? activeTab : available[0]));
    const contentRef = useRef<HTMLDivElement>(null);
    const current = groups.find((group) => group.key === active) ?? groups[0];

    const select = (id: string) => {
        const key = id as SettingsGroupKey;
        if (key === active || !available.includes(key)) return;
        setActive(key);

        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.set('tab', key);
            window.history.replaceState(window.history.state, '', url.toString());
        }

        if (contentRef.current && contentRef.current.getBoundingClientRect().top < 0) {
            contentRef.current.scrollIntoView({ block: 'start' });
        }
    };

    // A channel whose Notifications switch is saved off is marked "Off" in the section list.
    const channelOff = (key: SettingsGroupKey): boolean => {
        const switchKey = CHANNEL_SWITCHES[key];
        return switchKey !== undefined && settingsGroups.notifications?.[switchKey] === false;
    };

    const navGroups: SettingsNavGroup[] = NAV_GROUPS.map((navGroup) => ({
        label: t(`settings.ui.nav_groups.${navGroup}`),
        items: groups
            .filter((group) => SECTIONS[group.key]?.group === navGroup)
            .map((group) => ({
                id: group.key,
                label: group.label,
                icon: SECTIONS[group.key].icon,
                status: channelOff(group.key) ? t('settings.ui.channel_off') : undefined,
            })),
    })).filter((navGroup) => navGroup.items.length > 0);

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                { label: t('navigation.dashboard'), href: route('dashboard') },
                { label: t('navigation.system_settings') },
            ]}
        >
            <Head title={t('settings.title')} />

            <PageContainer>
                <SectionHeader
                    eyebrow={t('settings.eyebrow')}
                    title={t('settings.title')}
                    description={t('settings.description')}
                    action={<BackButton fallbackHref={route('dashboard')} />}
                />

                {current ? (
                    <div className="grid items-start gap-5 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[14.5rem_minmax(0,1fr)]">
                        <SettingsNav groups={navGroups} active={current.key} label={t('settings.ui.sections_nav')} onSelect={select} />
                        <div ref={contentRef} className="min-w-0 max-w-5xl scroll-mt-20">
                            <SettingsGroupPanel
                                key={current.key}
                                group={current.key}
                                title={current.label}
                                form={forms[current.key]}
                                onSubmit={() => submitGroup(current.key, current.update_route)}
                                locales={locales}
                                timezones={timezones}
                                dashboardRoutes={dashboardRoutes}
                                themeOptions={themeOptions}
                                buttonStyleOptions={buttonStyleOptions}
                                cardRadiusOptions={cardRadiusOptions}
                                tableDensityOptions={tableDensityOptions}
                                uiStyleOptions={uiStyleOptions}
                                settingsGroups={settingsGroups}
                                channelOff={channelOff(current.key)}
                                onOpenNotifications={available.includes('notifications') ? () => select('notifications') : undefined}
                            />
                        </div>
                    </div>
                ) : null}
            </PageContainer>
        </AuthenticatedLayout>
    );
}

/** After a failed save, focus the first field the server rejected. */
function focusFirstInvalid() {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[data-settings-form] [aria-invalid="true"]')?.focus();
    });
}

// ── One section's form ───────────────────────────────────────────────────────

function SettingsGroupPanel({
    group,
    title,
    form,
    onSubmit,
    locales,
    timezones,
    dashboardRoutes,
    themeOptions,
    buttonStyleOptions,
    cardRadiusOptions,
    tableDensityOptions,
    uiStyleOptions = [],
    settingsGroups,
    channelOff,
    onOpenNotifications,
}: {
    group: SettingsGroupKey;
    title: string;
    form: any;
    onSubmit: () => void;
    locales: Array<{ value: string; label: string }>;
    timezones: string[];
    dashboardRoutes: Array<{ value: string; label: string }>;
    themeOptions: Array<{ value: string; label: string }>;
    buttonStyleOptions: Array<{ value: string; label: string }>;
    cardRadiusOptions: Array<{ value: string; label: string }>;
    tableDensityOptions: Array<{ value: string; label: string }>;
    uiStyleOptions?: Array<{ value: string; label: string }>;
    settingsGroups: Record<SettingsGroupKey, Record<string, any>>;
    channelOff: boolean;
    onOpenNotifications?: () => void;
}) {
    const { t } = useI18n();
    const telegramTestForm = useForm({});
    const formRef = useRef<HTMLFormElement>(null);
    const isDirty = Boolean(form.isDirty);

    // Ctrl/Cmd+S saves the open section.
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
                event.preventDefault();
                formRef.current?.requestSubmit();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!isDirty || form.processing) return;
        onSubmit();
    };

    const discard = () => {
        form.reset();
        form.clearErrors();
    };

    const card = (key: string) => t(`settings.ui.cards.${group}.${key}`);
    const cardHelp = (key: string) => {
        const translationKey = `settings.ui.cards.${group}.${key}_help`;
        const text = t(translationKey);
        return text === translationKey ? undefined : text;
    };
    const field = (name: string) => t(`settings.fields.${name}`);

    const isTelegram = group === 'telegram';
    const sendTelegramTest = () => telegramTestForm.post(route('settings.telegram.test'), {
        preserveScroll: true,
        onSuccess: () => {
            finishSuccessfulSubmission(telegramTestForm, {
                preserveScroll: true,
            });
        },
    });

    return (
        <form ref={formRef} onSubmit={submit} className="space-y-5" data-settings-form>
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-[color:var(--app-foreground)]">{title}</h2>
                    <p className="mt-1 max-w-2xl text-sm text-[color:var(--app-muted-foreground)]">{t(`settings.ui.descriptions.${group}`)}</p>
                </div>
                {isTelegram && (
                    <div className="flex shrink-0 flex-col items-end gap-1">
                        <button
                            type="button"
                            className={cn('btn-base btn-secondary focus-ring', smallButtonClass)}
                            disabled={form.processing || telegramTestForm.processing || isDirty}
                            title={isDirty ? t('settings.ui.save_before_test') : t('settings.hints.telegram_test')}
                            onClick={sendTelegramTest}
                        >
                            {t('settings.actions.send_test_telegram')}
                        </button>
                        {isDirty && <p className="text-xs text-[color:var(--app-muted-foreground)]">{t('settings.ui.save_before_test')}</p>}
                    </div>
                )}
            </header>

            {channelOff && (
                <SettingsAlert tone="info" title={t('settings.ui.channel_off_title')}>
                    <p>{t('settings.ui.channel_off_help')}</p>
                    {onOpenNotifications && (
                        <button type="button" className={cn('btn-base btn-secondary focus-ring mt-2', smallButtonClass)} onClick={onOpenNotifications}>
                            {t('settings.ui.channel_off_action')}
                        </button>
                    )}
                </SettingsAlert>
            )}

            {group === 'general' && (
                <>
                    <BrandingPreview
                        values={form.data}
                        logoUrl={settingsGroups.general.system_logo_url}
                        faviconUrl={settingsGroups.general.favicon_url}
                        headerColor={settingsGroups.appearance?.primary_color}
                    />
                    <SettingsCard title={card('identity')} description={cardHelp('identity')}>
                        <TextSetting form={form} name="application_name" label={field('application_name')} required />
                        <TextSetting form={form} name="application_short_name" label={field('application_short_name')} required />
                        <TextSetting form={form} name="organization_name" label={field('organization_name')} required />
                        <TextSetting form={form} name="legal_department_name" label={field('legal_department_name')} required />
                        <TextSetting form={form} name="tagline" label={field('tagline')} />
                        <SelectSetting form={form} name="default_dashboard_route" label={field('default_dashboard_route')} options={dashboardRoutes} required />
                    </SettingsCard>
                    <SettingsCard title={card('support')} description={cardHelp('support')}>
                        <TextSetting form={form} name="support_email" label={field('support_email')} type="email" />
                        <TextSetting form={form} name="support_phone" label={field('support_phone')} type="tel" />
                    </SettingsCard>
                    <SettingsCard title={card('branding')} description={cardHelp('branding')}>
                        <ImageSettingField
                            label={field('system_logo')}
                            description={t('settings.hints.system_logo')}
                            previewUrl={settingsGroups.general.system_logo_url}
                            configured={Boolean(settingsGroups.general.system_logo_url)}
                            value={form.data.system_logo}
                            error={form.errors.system_logo}
                            disabled={form.processing}
                            onChange={(file) => form.setData('system_logo', file)}
                        />
                        <ImageSettingField
                            label={field('favicon')}
                            description={t('settings.hints.favicon')}
                            previewUrl={settingsGroups.general.favicon_url}
                            configured={Boolean(settingsGroups.general.favicon_url)}
                            value={form.data.favicon}
                            error={form.errors.favicon}
                            disabled={form.processing}
                            accept="image/png,image/x-icon,image/vnd.microsoft.icon"
                            onChange={(file) => form.setData('favicon', file)}
                        />
                        <ImageSettingField
                            label={field('stamp')}
                            description={t('settings.hints.stamp')}
                            previewUrl={settingsGroups.general.stamp_url}
                            configured={Boolean(settingsGroups.general.stamp_url)}
                            value={form.data.stamp}
                            error={form.errors.stamp}
                            disabled={form.processing}
                            accept="image/png"
                            onChange={(file) => form.setData('stamp', file)}
                        />
                    </SettingsCard>
                </>
            )}

            {group === 'organization' && (
                <>
                    <ContactPreview
                        rows={[
                            { label: field('office_name'), value: form.data.office_name },
                            { label: field('contact_email'), value: form.data.contact_email },
                            { label: field('contact_phone'), value: form.data.contact_phone },
                            { label: field('working_hours_text'), value: form.data.working_hours_text },
                            { label: field('address'), value: form.data.address, multiline: true },
                            { label: field('footer_text'), value: form.data.footer_text, multiline: true },
                        ]}
                    />
                    <SettingsCard title={card('office')} description={cardHelp('office')}>
                        <TextSetting form={form} name="office_name" label={field('office_name')} required />
                        <TextSetting form={form} name="working_hours_text" label={field('working_hours_text')} />
                    </SettingsCard>
                    <SettingsCard title={card('contact')} description={cardHelp('contact')}>
                        <TextSetting form={form} name="contact_phone" label={field('contact_phone')} type="tel" />
                        <TextSetting form={form} name="contact_email" label={field('contact_email')} type="email" />
                        <TextareaSetting form={form} name="address" label={field('address')} rows={3} />
                    </SettingsCard>
                    <SettingsCard title={card('content')} description={cardHelp('content')}>
                        <TextareaSetting form={form} name="organization_description" label={field('organization_description')} rows={4} />
                        <TextareaSetting form={form} name="footer_text" label={field('footer_text')} rows={3} />
                    </SettingsCard>
                </>
            )}

            {group === 'localization' && (
                <>
                    <SettingsCard title={card('language')} description={cardHelp('language')}>
                        <SelectSetting form={form} name="default_locale" label={field('default_locale')} options={locales} required />
                        <SelectSetting form={form} name="fallback_locale" label={field('fallback_locale')} options={locales} required />
                        <ChipsSetting form={form} name="supported_locales" label={field('supported_locales')} options={locales} required />
                    </SettingsCard>
                    <SettingsCard title={card('date_time')} description={cardHelp('date_time')}>
                        <SelectSetting
                            form={form}
                            name="timezone"
                            label={field('timezone')}
                            options={timezones.map((timezone) => ({ value: timezone, label: timezone }))}
                            required
                        />
                        <TextSetting form={form} name="date_format" label={field('date_format')} required />
                        <TextSetting form={form} name="datetime_format" label={field('datetime_format')} required />
                    </SettingsCard>
                </>
            )}

            {group === 'notifications' && (
                <>
                    <SettingsCard title={card('channels')} description={cardHelp('channels')}>
                        <div className="grid sm:grid-cols-2">
                            <SwitchSetting form={form} name="database_notifications_enabled" label={field('database_notifications_enabled')} compact />
                            <SwitchSetting form={form} name="email_notifications_enabled" label={field('email_notifications_enabled')} compact />
                            <SwitchSetting form={form} name="sms_notifications_enabled" label={field('sms_notifications_enabled')} compact />
                            <SwitchSetting form={form} name="telegram_notifications_enabled" label={field('telegram_notifications_enabled')} compact />
                        </div>
                    </SettingsCard>
                    <SettingsCard title={card('reminders')} description={cardHelp('reminders')}>
                        <NumberSetting form={form} name="advisory_due_reminder_days" label={field('advisory_due_reminder_days')} required />
                        <NumberSetting form={form} name="hearing_reminder_days" label={field('hearing_reminder_days')} required />
                        <NumberSetting form={form} name="appeal_deadline_reminder_days" label={field('appeal_deadline_reminder_days')} required />
                    </SettingsCard>
                </>
            )}

            {group === 'email' && (
                <>
                    <SettingsCard title={card('sender')} description={cardHelp('sender')}>
                        <TextSetting form={form} name="mail_from_name" label={field('mail_from_name')} required />
                        <TextSetting form={form} name="mail_from_address" label={field('mail_from_address')} type="email" required />
                    </SettingsCard>
                    <SettingsCard title={card('transport')} description={cardHelp('transport')}>
                        <TextSetting form={form} name="mail_driver_label" label={field('mail_driver_label')} />
                        <TextSetting form={form} name="mail_host_label" label={field('mail_host_label')} />
                        <TextSetting form={form} name="mail_port_label" label={field('mail_port_label')} />
                    </SettingsCard>
                </>
            )}

            {group === 'sms' && (
                <>
                    <SettingsCard title={card('provider')} description={cardHelp('provider')}>
                        <SwitchSetting form={form} name="sms_enabled" label={field('sms_enabled')} />
                        <TextSetting form={form} name="provider_name" label={field('provider_name')} />
                        <TextSetting form={form} name="provider_base_url" label={field('provider_base_url')} />
                    </SettingsCard>
                    <SettingsCard title={card('sender')} description={cardHelp('sender')}>
                        <TextSetting form={form} name="sender_name" label={field('sender_name')} />
                    </SettingsCard>
                    <SettingsCard title={card('notes')} description={cardHelp('notes')}>
                        <TextareaSetting form={form} name="configuration_notes" label={field('configuration_notes')} rows={4} />
                    </SettingsCard>
                </>
            )}

            {group === 'telegram' && (
                <>
                    <SettingsAlert tone="neutral" title={t('settings.hints.telegram')}>
                        <ul className="mt-1 list-disc space-y-1 ps-5 text-[color:var(--app-muted-foreground)]">
                            <li>{t('settings.hints.telegram_overview')}</li>
                            <li>{t('settings.hints.telegram_credentials')}</li>
                            <li>{t('settings.hints.telegram_security')}</li>
                        </ul>
                    </SettingsAlert>
                    <SettingsCard title={card('bot')} description={cardHelp('bot')}>
                        <SwitchSetting form={form} name="telegram_enabled" label={field('telegram_enabled')} description={t('settings.hints.telegram_enabled')} />
                        <TextSetting form={form} name="bot_username" label={field('bot_username')} description={t('settings.hints.bot_username')} />
                        <SecretSettingField
                            label={field('bot_token')}
                            description={t('settings.hints.bot_token')}
                            configured={Boolean(form.data.bot_token_configured)}
                            value={form.data.bot_token}
                            hint={form.data.bot_token_configured && form.data.bot_token_masked
                                ? t('settings.hints.bot_token_configured').replace(':token', form.data.bot_token_masked)
                                : t('settings.hints.bot_token_missing')}
                            error={form.errors.bot_token}
                            disabled={form.processing}
                            onChange={(value) => form.setData('bot_token', value)}
                        />
                    </SettingsCard>
                    <SettingsCard title={card('delivery')} description={cardHelp('delivery')} footer={<p className="text-xs leading-5 text-[color:var(--app-muted-foreground)]">{t('settings.hints.telegram_test')}</p>}>
                        <TextSetting form={form} name="default_chat_target" label={field('default_chat_target')} description={t('settings.hints.default_chat_target')} />
                        <TextareaSetting form={form} name="configuration_notes" label={field('configuration_notes')} description={t('settings.hints.telegram_notes')} rows={4} />
                    </SettingsCard>
                </>
            )}

            {group === 'security' && (
                <>
                    <SettingsCard title={card('passwords')} description={cardHelp('passwords')}>
                        <NumberSetting form={form} name="password_min_length" label={field('password_min_length')} required />
                        <SwitchSetting form={form} name="password_complexity_enabled" label={field('password_complexity_enabled')} />
                    </SettingsCard>
                    <SettingsCard title={card('sessions')} description={cardHelp('sessions')}>
                        <NumberSetting form={form} name="session_timeout_minutes" label={field('session_timeout_minutes')} required />
                    </SettingsCard>
                    <SettingsCard title={card('uploads')} description={cardHelp('uploads')}>
                        <NumberSetting form={form} name="max_upload_size_mb" label={field('max_upload_size_mb')} required />
                        <TextareaSetting form={form} name="allowed_file_types" label={field('allowed_file_types')} description={t('settings.hints.allowed_file_types')} rows={3} mono />
                    </SettingsCard>
                    <SettingsCard title={card('maintenance')} description={cardHelp('maintenance')}>
                        <SwitchSetting form={form} name="maintenance_banner_enabled" label={field('maintenance_banner_enabled')} />
                    </SettingsCard>
                </>
            )}

            {group === 'appearance' && (
                <>
                    <AppearancePreview values={form.data} />
                    <SettingsCard title={card('colors')} description={cardHelp('colors')}>
                        {(['primary_color', 'secondary_color', 'accent_color', 'sidebar_color'] as const).map((name) => (
                            <ColorSettingField
                                key={name}
                                label={field(name)}
                                description={name === 'sidebar_color' ? t('settings.hints.sidebar_color') : undefined}
                                required
                                value={form.data[name] ?? ''}
                                error={form.errors[name]}
                                disabled={form.processing}
                                onChange={(value) => form.setData(name, value)}
                            />
                        ))}
                    </SettingsCard>
                    <SettingsCard title={card('theme')} description={cardHelp('theme')}>
                        <SelectSetting form={form} name="ui_style" label={field('ui_style')} description={t('settings.hints.ui_style')} options={uiStyleOptions} required />
                        <SelectSetting form={form} name="default_theme" label={field('default_theme')} options={themeOptions} required />
                        <SwitchSetting form={form} name="allow_user_theme_switching" label={field('allow_user_theme_switching')} />
                    </SettingsCard>
                    <SettingsCard title={card('layout')} description={cardHelp('layout')}>
                        <SelectSetting form={form} name="table_density" label={field('table_density')} options={tableDensityOptions} required />
                        <SelectSetting form={form} name="button_style" label={field('button_style')} options={buttonStyleOptions} required />
                        <SelectSetting form={form} name="card_radius" label={field('card_radius')} options={cardRadiusOptions} required />
                        <SwitchSetting form={form} name="sidebar_compact_default" label={field('sidebar_compact_default')} />
                    </SettingsCard>
                </>
            )}

            {group === 'public_website' && (
                <PublicWebsiteCards form={form} card={card} cardHelp={cardHelp} field={field} savedSlides={settingsGroups.public_website.hero_slides ?? []} />
            )}

            <SaveBar isDirty={isDirty} processing={form.processing} onDiscard={discard} />
        </form>
    );
}

// ── Public website ───────────────────────────────────────────────────────────

function PublicWebsiteCards({
    form,
    card,
    cardHelp,
    field,
    savedSlides,
}: {
    form: any;
    card: (key: string) => string;
    cardHelp: (key: string) => string | undefined;
    field: (name: string) => string;
    savedSlides: Array<Record<string, any>>;
}) {
    const { t } = useI18n();

    const updateSlide = (index: number, key: string, value: any) => {
        form.setData((data: typeof form.data) => ({
            ...data,
            hero_slides: data.hero_slides.map((slide: any, slideIndex: number) =>
                slideIndex === index ? { ...slide, [key]: value } : slide,
            ),
        }));
    };

    const text = (name: string, required = false) => <TextSetting form={form} name={name} label={field(name)} required={required} />;
    const area = (name: string, rows = 3) => <TextareaSetting form={form} name={name} label={field(name)} rows={rows} />;

    return (
        <>
            <SettingsCard title={card('hero')} description={cardHelp('hero')}>
                {text('hero_eyebrow')}
                {text('hero_title', true)}
                {area('hero_description', 4)}
            </SettingsCard>

            <SettingsCard title={field('hero_slides')} description={t('settings.hints.hero_slides')}>
                {form.errors.hero_slides && (
                    <div className="px-5 py-3">
                        <FieldError>{form.errors.hero_slides}</FieldError>
                    </div>
                )}
                {form.data.hero_slides.map((slide: any, index: number) => (
                    <HeroSlideRows
                        key={index}
                        index={index}
                        slide={slide}
                        savedImageUrl={savedSlides[index]?.image_url ?? slide.image_url}
                        errors={form.errors}
                        disabled={form.processing}
                        onChange={(key, value) => updateSlide(index, key, value)}
                    />
                ))}
            </SettingsCard>

            <SettingsCard title={card('about')} description={cardHelp('about')}>
                {text('about_title', true)}
                {area('about_description', 4)}
            </SettingsCard>

            <SettingsCard title={card('services')} description={cardHelp('services')}>
                {text('services_title', true)}
                {area('services_description')}
                {text('service_advisory_title', true)}
                {area('service_advisory_description')}
                {text('service_case_support_title', true)}
                {area('service_case_support_description')}
                {text('service_policy_title', true)}
                {area('service_policy_description')}
            </SettingsCard>

            <SettingsCard title={card('process')} description={cardHelp('process')}>
                {text('process_title', true)}
                {area('process_description')}
                {text('process_step_one_title', true)}
                {area('process_step_one_description')}
                {text('process_step_two_title', true)}
                {area('process_step_two_description')}
                {text('process_step_three_title', true)}
                {area('process_step_three_description')}
                {text('process_step_four_title', true)}
                {area('process_step_four_description')}
            </SettingsCard>

            <SettingsCard title={card('posts')} description={cardHelp('posts')}>
                {text('posts_title', true)}
                {area('posts_description')}
            </SettingsCard>

            <SettingsCard title={card('cta')} description={cardHelp('cta')}>
                {text('cta_title', true)}
                {area('cta_description')}
                {text('cta_primary_label', true)}
                {text('cta_secondary_label', true)}
            </SettingsCard>

            <SettingsCard title={card('contact')} description={cardHelp('contact')}>
                {text('contact_title', true)}
                {area('contact_description')}
                {text('contact_hours_value', true)}
            </SettingsCard>
        </>
    );
}

/** One hero slide: a heading row with its active switch, then its fields. */
function HeroSlideRows({
    index,
    slide,
    savedImageUrl,
    errors,
    disabled,
    onChange,
}: {
    index: number;
    slide: any;
    savedImageUrl?: string | null;
    errors: Record<string, string | undefined>;
    disabled: boolean;
    onChange: (key: string, value: any) => void;
}) {
    const { t } = useI18n();
    const baseId = useId();
    const slideLabel = t('settings.slide_label').replace(':number', String(index + 1));
    const error = (key: string) => errors[`hero_slides.${index}.${key}`];

    const input = (key: string, label: string, type = 'text', extra: ReactNode = null) => {
        const id = `${baseId}-${key}`;
        const message = error(key);
        const errorId = message ? `${id}-error` : undefined;
        return (
            <FieldRow htmlFor={id} label={label} required error={message} errorId={errorId}>
                <input
                    id={id}
                    type={type}
                    min={type === 'number' ? 1 : undefined}
                    value={slide[key] ?? ''}
                    disabled={disabled}
                    aria-describedby={errorId}
                    aria-invalid={Boolean(message)}
                    onChange={(event) => onChange(key, event.target.value)}
                    className={cn('input-ui', type === 'number' && 'max-w-48 tabular-nums')}
                />
                {extra}
            </FieldRow>
        );
    };

    const subtitleId = `${baseId}-subtitle`;
    const subtitleError = error('subtitle');
    const activeLabelId = `${baseId}-active-label`;

    return (
        <div className="divide-y divide-[color:var(--app-border)]">
            <div className="flex items-center justify-between gap-4 bg-[color:var(--app-surface-muted)] px-5 py-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-[color:var(--app-muted-foreground)]">{slideLabel}</h4>
                <div className="flex items-center gap-2">
                    <span id={activeLabelId} className="text-xs font-medium text-[color:var(--app-foreground)]">{t('settings.fields.slide_is_active')}</span>
                    <Switch checked={Boolean(slide.is_active)} disabled={disabled} labelledBy={activeLabelId} onChange={(checked) => onChange('is_active', checked)} />
                </div>
            </div>
            {error('is_active') && (
                <div className="px-5 py-2">
                    <FieldError>{error('is_active')}</FieldError>
                </div>
            )}
            {input('title', t('settings.fields.slide_title'))}
            <FieldRow htmlFor={subtitleId} label={t('settings.fields.slide_subtitle')} required error={subtitleError} errorId={subtitleError ? `${subtitleId}-error` : undefined}>
                <textarea
                    id={subtitleId}
                    rows={4}
                    value={slide.subtitle ?? ''}
                    disabled={disabled}
                    aria-invalid={Boolean(subtitleError)}
                    aria-describedby={subtitleError ? `${subtitleId}-error` : undefined}
                    onChange={(event) => onChange('subtitle', event.target.value)}
                    className="textarea-ui"
                />
            </FieldRow>
            {input('button_label', t('settings.fields.slide_button_label'))}
            {input('button_url', t('settings.fields.slide_button_url'))}
            {input('display_order', t('settings.fields.slide_display_order'), 'number')}
            <ImageSettingField
                label={t('settings.fields.slide_image')}
                previewUrl={savedImageUrl}
                configured={Boolean(slide.image_path || savedImageUrl)}
                value={slide.image ?? null}
                error={error('image')}
                disabled={disabled}
                accept="image/png,image/jpeg,image/webp"
                wide
                onChange={(file) => onChange('image', file)}
            />
        </div>
    );
}

// ── Save bar ─────────────────────────────────────────────────────────────────

/** EUISIS save bar: pinned to the bottom of the window only while there is something to save. */
function SaveBar({ isDirty, processing, onDiscard }: { isDirty: boolean; processing: boolean; onDiscard: () => void }) {
    const { t } = useI18n();

    return (
        <div className={cn('z-10 -mx-1 px-1 pb-4 pt-1', isDirty && 'sticky bottom-0')}>
            <div
                className={cn(
                    'flex flex-wrap items-center justify-between gap-3 rounded-card border px-4 py-3 shadow-lg backdrop-blur-md',
                    isDirty
                        ? 'border-amber-300 bg-amber-50/95 dark:border-amber-500/40 dark:bg-amber-950/90'
                        : 'border-[color:var(--app-border)] bg-[color-mix(in_srgb,var(--app-surface)_92%,transparent)]',
                )}
            >
                <p aria-live="polite" className="flex min-w-0 items-center gap-2 text-sm">
                    {isDirty ? (
                        <>
                            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                            <span className="font-medium text-amber-900 dark:text-amber-100">{t('settings.ui.unsaved_changes')}</span>
                        </>
                    ) : (
                        <>
                            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <path d="m9 12 2 2 4-4" />
                            </svg>
                            <span className="text-[color:var(--app-muted-foreground)]">{t('settings.ui.all_saved')}</span>
                        </>
                    )}
                </p>
                <div className="flex flex-1 justify-end gap-2 sm:flex-none">
                    {isDirty && (
                        <button type="button" className="btn-base btn-ghost focus-ring" onClick={onDiscard} disabled={processing}>
                            {t('settings.ui.discard_changes')}
                        </button>
                    )}
                    <button type="submit" className="btn-base btn-primary focus-ring" disabled={!isDirty || processing} title={t('settings.ui.save_shortcut')}>
                        {t('common.save_changes')}
                    </button>
                </div>
            </div>
        </div>
    );
}
