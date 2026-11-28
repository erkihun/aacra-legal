import { darkThemeVariant, hoverVariant, readableForeground } from '@/lib/brandColor';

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
    '--primary',
    '--secondary',
    '--accent',
] as const;

/**
 * Writes the brand onto <html> the way the EUISIS shell does: both theme
 * variants of the primary, never `--color-primary` itself, so the `.dark`
 * rule in the stylesheet still picks the lighter variant.
 */
export function applyBrandColors(appearance?: { primary_color?: string | null; secondary_color?: string | null; accent_color?: string | null }) {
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
}
