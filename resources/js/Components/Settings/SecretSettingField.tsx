import { EyeIcon } from '@/Components/NavIcons';
import FieldRow from '@/Components/Settings/FieldRow';
import StatusBadge from '@/Components/Ui/StatusBadge';
import { useI18n } from '@/lib/i18n';
import { useId, useState } from 'react';

const linkClass = 'shrink-0 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

type Props = {
    label: string;
    description?: string | null;
    configured: boolean;
    value: string;
    /** The line under the input: what is saved now, or that nothing is. */
    hint: string;
    error?: string;
    disabled?: boolean;
    onChange: (value: string) => void;
};

/**
 * A write-only secret (EUISIS SecretSettingField). The stored value is never
 * sent to the browser: the field shows whether one exists, and a blank entry
 * keeps it.
 */
export default function SecretSettingField({ label, description, configured, value, hint, error, disabled = false, onChange }: Props) {
    const { t } = useI18n();
    const id = useId();
    const hintId = `${id}-hint`;
    const errorId = error ? `${id}-error` : undefined;
    const [visible, setVisible] = useState(false);

    return (
        <FieldRow
            htmlFor={id}
            label={label}
            description={description}
            error={error}
            errorId={errorId}
            badge={(
                <StatusBadge
                    value={configured ? 'active' : 'inactive'}
                    label={configured ? t('settings.ui.configured') : t('settings.ui.not_configured')}
                />
            )}
        >
            <div className="relative">
                <input
                    id={id}
                    type={visible ? 'text' : 'password'}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    disabled={disabled}
                    autoComplete="new-password"
                    spellCheck={false}
                    placeholder={configured ? t('settings.ui.secret_keep_placeholder') : t('settings.ui.secret_new_placeholder')}
                    aria-describedby={[hintId, errorId].filter(Boolean).join(' ')}
                    aria-invalid={Boolean(error)}
                    className="input-ui pr-10"
                />
                {value !== '' && (
                    <button
                        type="button"
                        onClick={() => setVisible((shown) => !shown)}
                        aria-pressed={visible}
                        aria-label={visible ? t('settings.ui.hide_secret') : t('settings.ui.show_secret')}
                        title={visible ? t('settings.ui.hide_secret') : t('settings.ui.show_secret')}
                        className="absolute inset-y-0 right-1 my-auto flex h-8 w-8 items-center justify-center rounded-control text-[color:var(--app-muted-foreground)] hover:text-[color:var(--app-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <EyeIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>
            <div className="flex items-center justify-between gap-2">
                <p id={hintId} className="text-xs text-[color:var(--app-muted-foreground)]">{hint}</p>
                {!disabled && value !== '' && (
                    <button type="button" onClick={() => { onChange(''); setVisible(false); }} className={linkClass}>
                        {t('settings.ui.clear_entry')}
                    </button>
                )}
            </div>
        </FieldRow>
    );
}
