import { Link } from '@inertiajs/react';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/cn';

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

/** EUISIS paginationItemClassName. */
function itemClass(active = false) {
    return cn(
        'focus-ring inline-flex h-8 min-w-8 items-center justify-center rounded-control px-2 text-[13px] tabular-nums transition-colors',
        active
            ? 'bg-primary font-semibold text-[color:var(--color-on-primary,#fff)]'
            : 'border border-[color:var(--app-border)] text-[color:var(--app-foreground)] hover:bg-[color:var(--app-surface-muted)]',
    );
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
        </svg>
    );
}

/**
 * The EUISIS list pagination bar: the visible range on the left, previous,
 * page numbers and next on the right. Directly under a DataTable it joins the
 * table card as its footer (euisis-theme.css `.list-pagination`).
 */
export default function Pagination({ links, meta }: { links: PaginationLink[]; meta?: PaginationMeta }) {
    const { t } = useI18n();

    const total = meta?.total ?? 0;
    const lastPage = meta?.last_page ?? 1;
    const hasPages = lastPage > 1 || links.some((link) => link.url !== null && !link.active && /^\d+$/.test(stripTags(link.label)));

    if (total <= 0 && !hasPages) {
        return null;
    }

    const previous = links[0];
    const next = links[links.length - 1];
    const pages = links.slice(1, -1);
    const range = t('pagination.range')
        .replace(':from', String(meta?.from ?? 0))
        .replace(':total', String(total))
        .replace(':to', String(meta?.to ?? 0));

    return (
        <nav
            aria-label={t('common.pagination')}
            className="list-pagination flex flex-wrap items-center justify-between gap-3 rounded-card border border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-4 py-3"
        >
            <p role="status" className="whitespace-nowrap text-xs tabular-nums text-[color:var(--app-muted-foreground)]">
                {total > 0 ? range : null}
            </p>
            {hasPages ? (
                <div className="flex flex-wrap items-center gap-1">
                    <PageLink link={previous} label={t('common.previous')}>
                        <Chevron direction="left" />
                    </PageLink>
                    {pages.map((link, index) => {
                        const label = stripTags(link.label);
                        if (!/^\d+$/.test(label)) {
                            return (
                                <span key={`gap-${index}`} className="px-1 text-[color:var(--app-muted-foreground)]" aria-hidden="true">
                                    …
                                </span>
                            );
                        }
                        return (
                            <PageLink key={label} link={link} label={`${t('pagination.page')} ${label}`} active={link.active}>
                                {label}
                            </PageLink>
                        );
                    })}
                    <PageLink link={next} label={t('common.next')}>
                        <Chevron direction="right" />
                    </PageLink>
                </div>
            ) : null}
        </nav>
    );
}

function PageLink({ link, label, active = false, children }: { link?: PaginationLink; label: string; active?: boolean; children: React.ReactNode }) {
    if (!link?.url || active) {
        return (
            <span aria-label={label} aria-current={active ? 'page' : undefined} aria-disabled={!active || undefined} className={cn(itemClass(active), !active && 'pointer-events-none opacity-50')}>
                {children}
            </span>
        );
    }
    return (
        <Link href={link.url} aria-label={label} preserveScroll className={itemClass(false)}>
            {children}
        </Link>
    );
}

function stripTags(label: string): string {
    return label.replace(/<[^>]*>/g, '').replace(/&laquo;|&raquo;|&hellip;/g, '').trim();
}
