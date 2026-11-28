import { Building2 } from '@/Components/NavIcons';
import { useI18n } from '@/lib/i18n';
import { useEffect, useMemo, type ReactNode } from 'react';

/*
 * Live previews beside a section's cards, after EUISIS
 * resources/js/Components/settings/SettingsPreviews.tsx: what the saved
 * values will look like, drawn from the form as it is being edited.
 */

type Values = Record<string, unknown>;

/** A chosen file's object URL, or the saved asset's URL. */
function useAssetUrl(value: unknown, savedUrl: string | null | undefined): string | null {
    const objectUrl = useMemo(() => (value instanceof File ? URL.createObjectURL(value) : null), [value]);
    useEffect(() => () => {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
    }, [objectUrl]);
    return objectUrl ?? savedUrl ?? null;
}

/** Readable text colour over a background: dark on light colours, white on dark ones. */
function textOn(hex: string): string {
    const match = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!match) return '#FFFFFF';
    const [r, g, b] = [0, 2, 4]
        .map((offset) => parseInt(match[1].slice(offset, offset + 2), 16) / 255)
        .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#0F172A' : '#FFFFFF';
}

function colour(value: unknown, fallback: string): string {
    return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

function PreviewFrame({ title, note, children }: { title: string; note: string; children: ReactNode }) {
    return (
        <div className="min-w-0 overflow-hidden rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[color:var(--app-border)] px-5 py-3">
                <h3 className="text-sm font-semibold text-[color:var(--app-foreground)]">{title}</h3>
                <p className="text-xs text-[color:var(--app-muted-foreground)]">{note}</p>
            </div>
            <div className="bg-[color:var(--app-surface-muted)] p-4 sm:p-5">{children}</div>
        </div>
    );
}

/** How the name, logo and favicon read in the browser tab and the app's header. */
export function BrandingPreview({ values, logoUrl, faviconUrl, headerColor }: {
    values: Values;
    logoUrl?: string | null;
    faviconUrl?: string | null;
    headerColor?: string;
}) {
    const { t } = useI18n();
    const headerBackground = colour(headerColor, '#122170');
    const headerText = textOn(headerBackground);
    const logo = useAssetUrl(values.system_logo, logoUrl);
    const favicon = useAssetUrl(values.favicon, faviconUrl);
    const name = String(values.application_name || '') || t('settings.preview_placeholder');
    const shortName = String(values.application_short_name || '');
    const department = String(values.legal_department_name || '') || t('settings.preview_legal_department');
    const organization = String(values.organization_name || '');
    const tagline = String(values.tagline || '') || t('settings.preview_tagline');

    return (
        <PreviewFrame title={t('settings.preview_identity')} note={t('settings.ui.preview_note')}>
            <div className="overflow-hidden rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] shadow-sm">
                <div className="flex items-center gap-2 border-b border-[color:var(--app-border)] bg-[color:var(--app-surface-muted)] px-3 py-2">
                    <span aria-hidden="true" className="flex gap-1">
                        {[0, 1, 2].map((dot) => <span key={dot} className="h-2 w-2 rounded-full bg-[color:var(--app-border-strong)]" />)}
                    </span>
                    <span className="flex min-w-0 max-w-xs items-center gap-2 rounded-t-md bg-[color:var(--app-surface)] px-3 py-1 text-xs text-[color:var(--app-foreground)]">
                        {favicon
                            ? <img src={favicon} alt="" className="h-3.5 w-3.5 shrink-0 object-contain" />
                            : <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-sm bg-[color:var(--app-border-strong)]" />}
                        <span className="truncate">{name}</span>
                    </span>
                </div>
                <div className="flex items-center gap-3 px-4 py-3" style={{ backgroundColor: headerBackground, color: headerText }}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--app-surface)_10%,transparent)]">
                        {logo
                            ? <img src={logo} alt="" className="h-full w-full object-contain p-1" />
                            : <Building2 className="h-5 w-5 opacity-70" aria-hidden="true" />}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{name}</span>
                        <span className="block truncate text-xs opacity-75">
                            {[shortName, organization].filter(Boolean).join(' · ') || department}
                        </span>
                    </span>
                </div>
                <div className="space-y-1 px-4 py-3">
                    <p className="truncate text-sm font-medium text-[color:var(--app-foreground)]">{department}</p>
                    <p className="text-xs leading-5 text-[color:var(--app-muted-foreground)]">{tagline}</p>
                </div>
            </div>
        </PreviewFrame>
    );
}

/** The office's contact block as the public site shows it. */
export function ContactPreview({ rows }: { rows: Array<{ label: string; value?: string | null; multiline?: boolean }> }) {
    const { t } = useI18n();

    return (
        <PreviewFrame title={t('settings.preview_contact')} note={t('settings.ui.preview_note')}>
            <dl className="divide-y divide-[color:var(--app-border)] overflow-hidden rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] text-sm shadow-sm">
                {rows.map((row) => (
                    <div key={row.label} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
                        <dt className="text-[color:var(--app-muted-foreground)]">{row.label}</dt>
                        <dd className={row.multiline ? 'whitespace-pre-line break-words text-[color:var(--app-foreground)]' : 'break-words font-medium text-[color:var(--app-foreground)]'}>
                            {row.value || '-'}
                        </dd>
                    </div>
                ))}
            </dl>
        </PreviewFrame>
    );
}

// The ACLCMS appearance tokens: button_style pill/rounded/square, card_radius soft/rounded/square.
export function buttonRadiusFor(value: string) {
    return value === 'rounded' ? '0.9rem' : value === 'square' ? '0.35rem' : '999px';
}

export function cardRadiusFor(value: string) {
    return value === 'rounded' ? '1.35rem' : value === 'square' ? '0.45rem' : '1.75rem';
}

const ROW_HEIGHT: Record<string, number> = { compact: 28, comfortable: 36 };
type PreviewPalette = { page: string; surface: string; border: string; text: string; muted: string };
/** Each interface style's light and dark neutrals (resources/css/ui-styles.css). */
const PALETTES: Record<string, Record<'light' | 'dark', PreviewPalette>> = {
    swiss: {
        light: { page: '#F6F6F6', surface: '#FFFFFF', border: '#DCDCDC', text: '#141414', muted: '#5C5C5C' },
        dark: { page: '#111112', surface: '#19191B', border: '#2E2E32', text: '#F4F4F5', muted: '#A3A3AA' },
    },
    classic: {
        light: { page: '#F4F6FB', surface: '#EDF1FB', border: '#D5DDF1', text: '#0F172A', muted: '#5B6472' },
        dark: { page: '#0B1020', surface: '#111827', border: '#1F2937', text: '#F8FAFC', muted: '#94A3B8' },
    },
    soft: {
        light: { page: '#E8EBF0', surface: '#E8EBF0', border: 'transparent', text: '#1C1F26', muted: '#555B66' },
        dark: { page: '#2B2E35', surface: '#2B2E35', border: 'transparent', text: '#F1F3F6', muted: '#B4B9C2' },
    },
    contrast: {
        light: { page: '#FFFFFF', surface: '#FFFFFF', border: '#000000', text: '#000000', muted: '#262626' },
        dark: { page: '#000000', surface: '#000000', border: '#FFFFFF', text: '#FFFFFF', muted: '#E0E0E0' },
    },
};
const SOFT_SHADOW: Record<'light' | 'dark', string> = {
    light: '6px 6px 14px rgb(163 170 182 / 0.55), -6px -6px 14px rgb(255 255 255 / 0.9)',
    dark: '6px 6px 14px rgb(0 0 0 / 0.45), -6px -6px 14px rgb(255 255 255 / 0.05)',
};

/** A small app shell drawn with the chosen colours, radius, density and theme. */
export function AppearancePreview({ values }: { values: Values }) {
    const { t } = useI18n();
    const primary = colour(values.primary_color, '#122170');
    const secondary = colour(values.secondary_color, '#1D3084');
    const accent = colour(values.accent_color, '#D12908');
    const dark = values.default_theme === 'dark';
    const style = String(values.ui_style ?? 'swiss');
    const palette = (PALETTES[style] ?? PALETTES.swiss)[dark ? 'dark' : 'light'];
    const cardShadow = style === 'soft' ? SOFT_SHADOW[dark ? 'dark' : 'light'] : undefined;
    // As in the shell: a light sidebar colour gives way to dark navy in the dark theme.
    const chosenSidebar = colour(values.sidebar_color, '#FFFFFF');
    const sidebar = dark && textOn(chosenSidebar) !== '#FFFFFF' ? '#0B1020' : chosenSidebar;
    const sidebarText = textOn(sidebar);
    const radius = cardRadiusFor(String(values.card_radius ?? 'soft'));
    const buttonRadius = buttonRadiusFor(String(values.button_style ?? 'pill'));
    const rowHeight = ROW_HEIGHT[String(values.table_density)] ?? 36;
    const compactSidebar = Boolean(values.sidebar_compact_default);
    const rows = [t('settings.ui.preview_row_one'), t('settings.ui.preview_row_two'), t('settings.ui.preview_row_three')];

    return (
        <PreviewFrame title={t('settings.preview_branding')} note={t('settings.ui.preview_note')}>
            <div
                aria-hidden="true"
                className="flex h-64 overflow-hidden rounded-card border shadow-sm"
                style={{ backgroundColor: palette.page, borderColor: palette.border, color: palette.text }}
            >
                <div
                    className={`hidden shrink-0 flex-col gap-1.5 p-3 min-[480px]:flex ${compactSidebar ? 'w-14' : 'w-40'}`}
                    style={{ backgroundColor: sidebar, color: sidebarText, borderInlineEnd: `1px solid ${palette.border}` }}
                >
                    <span className={`mb-2 h-3 rounded-sm ${compactSidebar ? 'w-6' : 'w-20'}`} style={{ backgroundColor: sidebarText, opacity: 0.85 }} />
                    {[0, 1, 2, 3].map((item) => (
                        <span
                            key={item}
                            className="flex items-center gap-2 rounded-md px-2 py-1.5"
                            style={item === 1 ? { backgroundColor: `${sidebarText}1F` } : undefined}
                        >
                            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item === 1 ? accent : sidebarText, opacity: item === 1 ? 1 : 0.55 }} />
                            {!compactSidebar && (
                                <span className="h-2 flex-1 rounded-sm" style={{ backgroundColor: sidebarText, opacity: item === 1 ? 0.9 : 0.45 }} />
                            )}
                        </span>
                    ))}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                        <span className="h-3 w-28 rounded-sm" style={{ backgroundColor: palette.text, opacity: 0.8 }} />
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ backgroundColor: accent }}>
                            {t('settings.ui.preview_badge')}
                        </span>
                    </div>
                    <div className="flex-1 overflow-hidden border" style={{ backgroundColor: palette.surface, borderColor: palette.border, borderRadius: radius, boxShadow: cardShadow }}>
                        {rows.map((row, index) => (
                            <div
                                key={row}
                                className="flex items-center justify-between gap-2 px-3 text-xs"
                                style={{ height: rowHeight, borderTop: index ? `1px solid ${palette.border}` : undefined }}
                            >
                                <span className="truncate">{row}</span>
                                <span style={{ color: palette.muted }}>{index + 1}</span>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1.5 text-xs font-medium" style={{ backgroundColor: primary, color: textOn(primary), borderRadius: buttonRadius }}>
                            {t('common.save_changes')}
                        </span>
                        <span
                            className="border px-3 py-1.5 text-xs font-medium"
                            style={{ borderColor: secondary, color: dark ? palette.text : secondary, borderRadius: buttonRadius }}
                        >
                            {t('common.view')}
                        </span>
                    </div>
                </div>
            </div>
            <p className="mt-3 text-xs text-[color:var(--app-muted-foreground)]">{t('settings.preview_surface_description')}</p>
        </PreviewFrame>
    );
}
