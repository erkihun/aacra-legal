import { Link } from '@inertiajs/react';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { useDateFormatter } from '@/lib/dates';
import { useI18n } from '@/lib/i18n';
import { PublicCardDecor, publicCardClass, publicCardInteractiveClass, publicIconTileClass } from './PublicPage';

export type PostSummary = {
    id: string;
    title: string;
    summary: string;
    published_at?: string | null;
    author?: string | null;
    cover_image_url?: string | null;
    url: string;
};

/**
 * One public post, in the EUISIS announcement card (PublicItems
 * AnnouncementItem): gradient rule at the corner, soft long shadow, the
 * cover image on top, date and author, title, summary and "Read more".
 */
export function PostItem({ post }: { post: PostSummary }) {
    const { t } = useI18n();
    const { formatDate } = useDateFormatter();

    return (
        <article className={`${publicCardInteractiveClass} h-full`}>
            <PublicCardDecor />
            <Link href={post.url} className="public-card-link relative flex h-full min-w-0 flex-col gap-4 focus:outline-none">
                {post.cover_image_url ? (
                    <img
                        src={post.cover_image_url}
                        alt=""
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="aspect-video w-full rounded-card border border-[color:var(--app-border)] object-cover"
                    />
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[color:var(--app-muted-foreground)]">
                        {post.published_at ? <span>{formatDate(post.published_at)}</span> : null}
                        {post.author ? <span>{post.author}</span> : null}
                    </div>
                    <h3 className="mt-2 text-base font-semibold leading-snug text-[color:var(--app-foreground)] [overflow-wrap:anywhere] group-hover:text-primary">
                        {post.title}
                    </h3>
                    {post.summary ? (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[color:var(--app-muted-foreground)]">{post.summary}</p>
                    ) : null}
                    <span className="mt-auto inline-block pt-3 text-sm font-semibold text-primary">
                        {t('public.read_more')}
                        <span className="sr-only">: {post.title}</span>
                    </span>
                </div>
            </Link>
        </article>
    );
}

type Icon = ComponentType<Omit<SVGProps<SVGSVGElement>, 'ref'>>;

/**
 * The EUISIS home info card (Welcome InfoCard): title and one line on the
 * left, the icon tile on the right.
 */
export function InfoCard({ title, description, icon: IconComponent, footer, muted = false }: {
    title: string;
    description: string;
    icon?: Icon;
    footer?: ReactNode;
    muted?: boolean;
}) {
    return (
        <div className={`${publicCardClass} flex h-full flex-col`}>
            <PublicCardDecor />
            <div className="relative flex flex-1 items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className={`text-[15px] ${muted ? 'font-medium text-[color:var(--app-muted-foreground)]' : 'font-semibold text-[color:var(--app-foreground)]'}`}>
                        {title}
                    </h3>
                    <p className={`${muted ? 'mt-3 text-[color:var(--app-muted-foreground)]' : 'mt-2 text-[color:var(--app-muted-foreground)]'} text-[13px] leading-relaxed`}>
                        {description}
                    </p>
                </div>
                {IconComponent ? (
                    <span className={publicIconTileClass}>
                        <IconComponent className="h-5 w-5" aria-hidden="true" />
                    </span>
                ) : null}
            </div>
            {footer ? <div className="relative mt-auto pt-4">{footer}</div> : null}
        </div>
    );
}

/** A figure in a card: label above, large value below. */
export function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className={publicCardClass}>
            <PublicCardDecor glow={false} />
            <p className="relative text-xs font-semibold text-[color:var(--app-muted-foreground)]">{label}</p>
            <p className="relative mt-2 text-2xl font-extrabold tracking-tight text-[color:var(--app-foreground)] tabular-nums">{value}</p>
        </div>
    );
}
