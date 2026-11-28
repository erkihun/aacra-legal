import { Link } from '@inertiajs/react';
import { useI18n } from '@/lib/i18n';

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginationMeta = {
    current_page?: number;
    from?: number | null;
    last_page?: number;
    to?: number | null;
    total?: number;
};

export default function Pagination({
    links,
    meta,
}: {
    links: PaginationLink[];
    meta?: PaginationMeta;
}) {
    const { t } = useI18n();
    const items = links.map((link) => ({
        ...link,
        label: normalizePaginationLabel(link.label, t('common.previous'), t('common.next')),
    }));

    const hasAnotherPage =
        (meta?.last_page ?? 1) > 1
        || items.some((link) => link.url !== null && !link.active);

    if (!hasAnotherPage) {
        return null;
    }

    return (
        <nav className="flex flex-wrap items-center justify-end gap-1 rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-4 py-3" aria-label={t('common.pagination')}>
            {items.map((link, index) =>
                link.url ? (
                    <Link
                        key={`${link.label}-${index}`}
                        href={link.url}
                        className={`focus-ring inline-flex h-8 min-w-[2rem] items-center justify-center rounded-control px-2.5 text-sm font-medium transition-colors ${
                            link.active
                                ? 'bg-primary text-[color:var(--color-on-primary)]'
                                : 'border border-[color:var(--app-border)] text-[color:var(--app-foreground)] hover:bg-[color:var(--app-surface-muted)]'
                        }`}
                    >
                        {link.label}
                    </Link>
                ) : (
                    <span
                        key={`${link.label}-${index}`}
                        className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-control px-2.5 text-sm text-[color:var(--app-muted-foreground)] opacity-60"
                    >
                        {link.label}
                    </span>
                ),
            )}
        </nav>
    );
}

function normalizePaginationLabel(label: string, previousLabel: string, nextLabel: string): string {
    return label
        .replace(/&laquo;\s*Previous/i, previousLabel)
        .replace(/Next\s*&raquo;/i, nextLabel)
        .replace(/&laquo;/g, '<<')
        .replace(/&raquo;/g, '>>')
        .replace(/&hellip;/g, '...');
}
