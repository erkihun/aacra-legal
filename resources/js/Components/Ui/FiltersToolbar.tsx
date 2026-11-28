import { Children, isValidElement, PropsWithChildren, ReactElement, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n';

type ControlProps = {
    className?: string;
    placeholder?: string;
    type?: string;
    'aria-label'?: string;
    title?: string;
};

const CONTROLS = new Set(['input', 'select', 'textarea']);

/** EUISIS filterFieldClassName: the search box grows to fill the row, the rest are 12rem. */
function fieldClassName(wide: boolean) {
    return cn(
        'flex min-w-0 flex-col gap-1.5 [&>input]:w-full [&>select]:w-full [&>div]:w-full',
        wide ? 'w-full sm:min-w-64 sm:flex-[2_1_16rem]' : 'w-full sm:w-48',
    );
}

/**
 * The EUISIS FilterPanel: one bordered card whose fields sit in a wrapping row,
 * each captioned above its control, with Filter and Reset at the end of the row.
 * Pages pass their controls as children and their buttons as `actions`.
 */
export default function FiltersToolbar({
    title,
    actions,
    children,
    className,
}: PropsWithChildren<{ title?: string; actions?: ReactNode; className?: string }>) {
    const { t } = useI18n();
    let wideGiven = false;

    const fields = Children.toArray(children).map((child, index) => {
        if (!isValidElement(child)) return child;
        const element = child as ReactElement<ControlProps>;
        const isControl = typeof element.type === 'string' && CONTROLS.has(element.type);
        const isNote =
            (element.type === 'p' || element.type === 'span') ||
            (element.type === 'div' && /surface-muted/.test(element.props.className ?? ''));
        if (!isControl && !isNote) {
            // A widget that draws its own control (a date picker): give it a field's frame.
            return (
                <div key={index} className={fieldClassName(false)}>
                    {element}
                </div>
            );
        }
        if (isNote) {
            // A count or note beside the fields reads as a quiet hint, as EUISIS puts it under the panel.
            return (
                <div key={index} className="flex min-h-[var(--control-h-md)] items-center text-sm text-[color:var(--app-muted-foreground)] [&>*]:border-0 [&>*]:bg-transparent [&>*]:p-0">
                    {element}
                </div>
            );
        }

        const isText = element.type === 'input' && !['date', 'number', 'checkbox', 'radio'].includes(element.props.type ?? 'text');
        const wide = isText && !wideGiven;
        if (wide) wideGiven = true;
        const caption = element.props['aria-label'] ?? element.props.title ?? (isText ? t('filters.search') : undefined);

        return (
            <label key={index} className={fieldClassName(wide)}>
                {caption ? <span className="text-xs font-medium text-[color:var(--app-muted-foreground)]">{caption}</span> : null}
                {element}
            </label>
        );
    });

    return (
        <section
            role="search"
            aria-label={title ?? t('filters.label')}
            className={cn('filter-panel rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] p-4', className)}
        >
            <div className="flex min-w-0 flex-wrap items-end gap-3">
                {fields}
                {actions ? <div className="filter-panel-actions flex items-center gap-2">{actions}</div> : null}
            </div>
        </section>
    );
}
