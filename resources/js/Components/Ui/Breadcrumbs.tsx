import { ChevronRight } from '@/Components/NavIcons';
import { cn } from '@/lib/cn';
import { useI18n } from '@/lib/i18n';
import { Link } from '@inertiajs/react';

export type BreadcrumbItem = {
    label: string;
    href?: string;
};

/**
 * EUISIS breadcrumb trail. Phones show only the way back ("‹ Parent"); the
 * full trail is read out (sr-only) and shown from `sm` up.
 */
export default function Breadcrumbs({ items, className }: { items: BreadcrumbItem[]; className?: string }) {
    const { t } = useI18n();

    if (items.length < 2) {
        return null;
    }

    const parent = items[items.length - 2];
    const parentClass = 'inline-flex max-w-full items-center gap-1 rounded-sm font-medium text-[color:var(--app-foreground)] sm:hidden';

    return (
        <nav aria-label={t('navigation.breadcrumb')} className={cn('min-w-0 overflow-x-auto text-xs text-[color:var(--app-muted-foreground)]', className)}>
            {parent.href ? (
                <Link href={parent.href} className={`${parentClass} transition-colors hover:text-primary`} aria-hidden="true" tabIndex={-1}>
                    <ChevronRight className="h-3 w-3 shrink-0 rotate-180 opacity-60 rtl:rotate-0" aria-hidden="true" />
                    <span className="truncate">{parent.label}</span>
                </Link>
            ) : (
                <span className={parentClass} aria-hidden="true">
                    <ChevronRight className="h-3 w-3 shrink-0 rotate-180 opacity-60 rtl:rotate-0" aria-hidden="true" />
                    <span className="truncate">{parent.label}</span>
                </span>
            )}
            <ol className="sr-only flex min-w-max items-center gap-1.5 whitespace-nowrap sm:not-sr-only sm:flex">
                {items.map((item, index) => {
                    const last = index === items.length - 1;

                    return (
                        <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
                            {index > 0 && <ChevronRight className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />}
                            {last ? (
                                <span aria-current="page" className="max-w-[16rem] truncate font-medium text-[color:var(--app-foreground)]">
                                    {item.label}
                                </span>
                            ) : item.href ? (
                                <Link
                                    href={item.href}
                                    className="max-w-[12rem] truncate rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <span className="max-w-[12rem] truncate">{item.label}</span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
