import { UploadIcon, X } from '@/Components/NavIcons';
import FieldRow, { smallButtonClass } from '@/Components/Settings/FieldRow';
import StatusBadge from '@/Components/Ui/StatusBadge';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n';
import { useEffect, useId, useMemo, useRef, type ChangeEvent } from 'react';

type Props = {
    label: string;
    description?: string | null;
    previewUrl?: string | null;
    configured: boolean;
    /** The file chosen for upload on save, held by the form. */
    value: File | null;
    error?: string;
    disabled?: boolean;
    accept?: string;
    /** Wide (16:9) preview, for photos rather than logos and icons. */
    wide?: boolean;
    onChange: (file: File | null) => void;
};

const FORMAT_NAMES: Record<string, string> = {
    'image/png': 'PNG',
    'image/jpeg': 'JPG',
    'image/webp': 'WEBP',
    'image/x-icon': 'ICO',
    'image/vnd.microsoft.icon': 'ICO',
};

/** The accepted formats as short names: "PNG, JPG, WEBP". */
function formatList(accept: string): string {
    return accept
        .split(',')
        .map((type) => type.trim())
        .map((type) => FORMAT_NAMES[type] ?? type.replace(/^\./, '').replace('image/', '').toUpperCase())
        .filter((type, index, all) => type !== '' && all.indexOf(type) === index)
        .join(', ');
}

/** An uploaded asset: the current image, a replace button, and the chosen file until it is saved (EUISIS ImageSettingField). */
export default function ImageSettingField({
    label,
    description,
    previewUrl,
    configured,
    value,
    error,
    disabled = false,
    accept = 'image/png,image/jpeg,image/webp,image/x-icon,image/vnd.microsoft.icon',
    wide = false,
    onChange,
}: Props) {
    const { t } = useI18n();
    const id = useId();
    const errorId = error ? `${id}-error` : undefined;
    const inputRef = useRef<HTMLInputElement>(null);
    const file = value instanceof File ? value : null;
    const localPreview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

    useEffect(() => () => {
        if (localPreview) URL.revokeObjectURL(localPreview);
    }, [localPreview]);

    // A discarded or saved upload leaves the picker empty, so the same file can be chosen again.
    useEffect(() => {
        if (!file && inputRef.current) inputRef.current.value = '';
    }, [file]);

    const choose = (event: ChangeEvent<HTMLInputElement>) => {
        onChange(event.target.files?.[0] ?? null);
    };

    const clear = () => onChange(null);

    const shown = localPreview ?? previewUrl ?? null;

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
            <div className="flex items-center gap-4">
                <div
                    className={cn(
                        'flex h-16 shrink-0 items-center justify-center overflow-hidden rounded-card border border-dashed border-[color:var(--app-border-strong)] bg-[color:var(--app-surface-muted)]',
                        wide ? 'w-28' : 'w-16 p-1.5',
                    )}
                >
                    {shown ? (
                        <img
                            src={shown}
                            alt={t('settings.ui.current_image').replace(':name', label)}
                            className={cn('h-full w-full', wide ? 'object-cover' : 'object-contain')}
                        />
                    ) : (
                        <UploadIcon className="h-5 w-5 text-[color:var(--app-muted-foreground)]" aria-hidden="true" />
                    )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                    <input
                        ref={inputRef}
                        id={id}
                        type="file"
                        accept={accept}
                        disabled={disabled}
                        onChange={choose}
                        className="sr-only"
                        aria-describedby={errorId}
                        aria-invalid={Boolean(error)}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            className={cn('btn-base btn-secondary focus-ring', smallButtonClass)}
                            disabled={disabled}
                            onClick={() => inputRef.current?.click()}
                        >
                            {configured || file ? t('settings.ui.replace_file') : t('settings.ui.choose_file')}
                        </button>
                    </div>
                    {file ? (
                        <p className="flex min-w-0 items-center gap-2 text-xs">
                            <StatusBadge value="submitted" label={t('settings.ui.pending_upload')} />
                            <span className="min-w-0 truncate text-[color:var(--app-foreground)]">{file.name}</span>
                            <button
                                type="button"
                                onClick={clear}
                                aria-label={t('settings.ui.remove_chosen_file')}
                                title={t('settings.ui.remove_chosen_file')}
                                className="shrink-0 rounded-sm p-0.5 text-[color:var(--app-muted-foreground)] hover:text-[color:var(--app-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                        </p>
                    ) : (
                        <p className="text-xs text-[color:var(--app-muted-foreground)]">{formatList(accept)}</p>
                    )}
                </div>
            </div>
        </FieldRow>
    );
}
