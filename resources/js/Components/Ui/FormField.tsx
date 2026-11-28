import InputError from '@/Components/InputError';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n';
import { PropsWithChildren } from 'react';

/** EUISIS FormField: label (with the required mark), the control, a helper line and the error. */
export default function FormField({
    label,
    required = false,
    optional = false,
    error,
    hint,
    className,
    children,
}: PropsWithChildren<{
    label: string;
    required?: boolean;
    optional?: boolean;
    error?: string;
    hint?: string;
    className?: string;
}>) {
    const { t } = useI18n();

    return (
        <label className={cn('block space-y-1.5', className)}>
            <span className="flex items-center gap-2 text-sm font-medium text-[color:var(--app-foreground)]">
                <span>
                    {label}
                    {required ? (
                        <span className="ml-1 text-red-600" aria-hidden="true">
                            *
                        </span>
                    ) : null}
                </span>
                {optional ? <span className="text-xs font-normal text-[color:var(--app-muted-foreground)]">{t('common.optional')}</span> : null}
            </span>
            {children}
            {hint ? <p className="text-xs text-[color:var(--app-muted-foreground)]">{hint}</p> : null}
            <InputError message={error} />
        </label>
    );
}
