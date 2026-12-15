import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const SHORT_LABELS: Record<string, string> = { en: 'EN', am: 'አማ' };

/**
 * EUISIS language switch: a segmented control of the available languages.
 * Choosing one saves it on the server (locale.update), as before.
 */
export default function LanguageSwitcher({ variant = 'default' }: { variant?: 'default' | 'toolbar' }) {
    const { props } = usePage<PageProps>();
    const { t } = useI18n();
    const [processing, setProcessing] = useState(false);
    const locales = props.availableLocales ?? [];

    if (locales.length <= 1) {
        return null;
    }

    const choose = (locale: string) => {
        if (locale === props.locale || processing) return;
        setProcessing(true);
        router.post(
            route('locale.update'),
            { locale },
            {
                preserveScroll: true,
                preserveState: false,
                replace: true,
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <div
            className={
                variant === 'toolbar'
                    ? 'flex h-9 shrink-0 items-center gap-0.5 rounded-md bg-[color:var(--app-surface-muted)] p-0.5'
                    : 'flex items-center gap-0.5 rounded-control border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-0.5'
            }
            role="group"
            aria-label={t('common.language')}
            aria-busy={processing}
        >
            {locales.map((option) => {
                const active = props.locale === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => choose(option.value)}
                        disabled={processing}
                        aria-pressed={active}
                        aria-label={option.label}
                        title={option.label}
                        className={[
                            'rounded-sm text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait',
                            variant === 'toolbar' ? 'flex h-8 min-w-[2rem] items-center justify-center px-1.5' : 'px-2.5 py-1',
                            active
                                ? variant === 'toolbar'
                                    ? 'bg-[color:var(--app-surface)] text-[color:var(--app-foreground)] shadow-sm'
                                    : 'bg-primary text-[color:var(--color-on-primary)]'
                                : 'text-[color:var(--app-muted-foreground)] hover:text-[color:var(--app-foreground)]',
                        ].join(' ')}
                    >
                        {SHORT_LABELS[option.value] ?? option.value.toUpperCase()}
                    </button>
                );
            })}
        </div>
    );
}
