import { accentOnBand, bandColor, darken, darkThemeVariant, hoverVariant, inkColor, isLight, readableForeground, sidebarAccent } from '@/lib/brandColor';

/** EUISIS interface style presets (resources/css/ui-styles.css); swiss is the base tokens. */
export const UI_STYLES = ['swiss', 'classic', 'soft', 'contrast'] as const;
export type UiStyle = (typeof UI_STYLES)[number];

export const SIDEBAR_DEFAULT = '#ffffff';
/** The dark sidebar a light colour gives way to in the dark theme. */
const SIDEBAR_DARK = '#0b1020';

/** The EUISIS brand defaults: institutional navy, its secondary, and the signal red. */
export const BRAND_DEFAULTS = {
    primary: '#122170',
    secondary: '#1d3084',
    accent: '#d12908',
} as const;

/**
 * Colours that were the ACLCMS defaults before it took on the EUISIS design.
 * A stored value equal to one of them was never chosen by anyone, so it reads
 * as "use the default" and the EUISIS palette applies.
 */
const LEGACY_DEFAULTS: Record<keyof typeof BRAND_DEFAULTS, string> = {
    primary: '#0f766e',
    secondary: '#0ea5e9',
    accent: '#f59e0b',
};

export function brandColor(kind: keyof typeof BRAND_DEFAULTS, value?: string | null): string {
    const configured = (value ?? '').trim();

    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(configured) || configured.toLowerCase() === LEGACY_DEFAULTS[kind]) {
        return BRAND_DEFAULTS[kind];
    }

    return configured;
}

const ROOT_PROPERTIES = [
    '--color-primary-strong',
    '--color-primary-soft',
    '--color-primary-hover-strong',
    '--color-primary-hover-soft',
    '--color-on-primary-strong',
    '--color-on-primary-soft',
    '--color-secondary',
    '--color-accent-strong',
    '--color-accent-soft',
    '--color-band',
    '--color-band-deep',
    '--color-band-end',
    '--color-accent-on-band',
    '--color-primary-ink-strong',
    '--primary',
    '--secondary',
    '--accent',
    '--sidebar-bg-light',
    '--sidebar-bg-dark',
    '--sidebar-fg-light',
    '--sidebar-fg-dark',
    '--sidebar-accent-light',
    '--sidebar-accent-dark',
] as const;

/**
 * Writes the brand onto <html> the way the EUISIS shell does: both theme
 * variants of the primary, never `--color-primary` itself, so the `.dark`
 * rule in the stylesheet still picks the lighter variant.
 */
export function applyBrandColors(appearance?: {
    primary_color?: string | null;
    secondary_color?: string | null;
    accent_color?: string | null;
    sidebar_color?: string | null;
    ui_style?: string | null;
}) {
    if (typeof document === 'undefined') {
        return;
    }

    const root = document.documentElement.style;
    const primary = brandColor('primary', appearance?.primary_color);
    const secondary = brandColor('secondary', appearance?.secondary_color);
    const accent = brandColor('accent', appearance?.accent_color);

    // Older inline values would outrank the aliases in the stylesheet.
    for (const name of ROOT_PROPERTIES) root.removeProperty(name);

    root.setProperty('--color-primary-strong', primary);
    root.setProperty('--color-primary-soft', darkThemeVariant(primary));
    root.setProperty('--color-primary-hover-strong', hoverVariant(primary));
    root.setProperty('--color-primary-hover-soft', hoverVariant(darkThemeVariant(primary)));
    root.setProperty('--color-on-primary-strong', readableForeground(primary));
    root.setProperty('--color-on-primary-soft', readableForeground(darkThemeVariant(primary)));
    root.setProperty('--color-secondary', secondary);
    root.setProperty('--color-accent-strong', accent);
    root.setProperty('--color-accent-soft', darkThemeVariant(accent));

    // The public pages' coloured bands and brand-coloured text (resources/css/public-theme.css).
    const band = bandColor(primary);
    root.setProperty('--color-band', band);
    root.setProperty('--color-band-deep', darken(band, 0.25));
    root.setProperty('--color-band-end', bandColor(secondary));
    root.setProperty('--color-accent-on-band', accentOnBand(accent, band));
    root.setProperty('--color-primary-ink-strong', inkColor(primary));

    // The interface style covers every page, public and signed-in alike.
    document.documentElement.dataset.uiStyle = resolveUiStyle(appearance?.ui_style);

    /*
     * Sidebar surface, per theme, as EUISIS's AuthenticatedLayout writes it.
     * Light mode uses the configured colour as chosen. Dark mode only honours
     * it when it is already dark — a white sidebar beside a dark page is not a
     * look anyone picks on purpose. Text, icons and the selected item follow
     * whichever background is in play.
     */
    const sidebar = /^#[0-9a-f]{6}$/i.test((appearance?.sidebar_color ?? '').trim()) ? appearance!.sidebar_color!.trim() : SIDEBAR_DEFAULT;
    const sidebarDark = isLight(sidebar) ? SIDEBAR_DARK : sidebar;
    root.setProperty('--sidebar-bg-light', sidebar);
    root.setProperty('--sidebar-bg-dark', sidebarDark);
    root.setProperty('--sidebar-fg-light', readableForeground(sidebar));
    root.setProperty('--sidebar-fg-dark', readableForeground(sidebarDark));
    root.setProperty('--sidebar-accent-light', sidebarAccent(primary, sidebar));
    root.setProperty('--sidebar-accent-dark', sidebarAccent(darkThemeVariant(primary), sidebarDark));
}

export function resolveUiStyle(value?: string | null): UiStyle {
    return UI_STYLES.includes(value as UiStyle) ? (value as UiStyle) : 'swiss';
}
