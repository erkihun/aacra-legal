import { Moon, Sun } from '@/Components/NavIcons';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

/**
 * Light / dark switch. `toolbar` is the 36px icon control of the EUISIS top
 * bar; `default` is the bordered control used on public and sign-in pages.
 */
export default function ThemeSwitcher({ variant = 'default' }: { variant?: 'default' | 'toolbar' }) {
    const { theme, toggleTheme } = useTheme();
    const { t } = useI18n();
    const isDark = theme === 'dark';
    const label = isDark ? t('common.light') : t('common.dark');
    const accessibleLabel = `${t('common.theme')}: ${label}`;

    return (
        <button
            type="button"
            onClick={toggleTheme}
            className={
                variant === 'toolbar'
                    ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[color:var(--app-muted-foreground)] transition-colors duration-150 hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
                    : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-[color:var(--app-border)] bg-[color:var(--app-surface)] text-[color:var(--app-muted-foreground)] transition-colors hover:bg-[color:var(--app-surface-muted)] hover:text-[color:var(--app-foreground)]'
            }
            aria-label={accessibleLabel}
            title={accessibleLabel}
            aria-pressed={isDark}
        >
            {isDark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
        </button>
    );
}
