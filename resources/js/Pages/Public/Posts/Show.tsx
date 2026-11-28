import { PublicCardDecor, PublicContainer, PublicPageHeader, publicButtonPrimary, publicButtonSecondary, publicCardClass } from '@/Components/Public/PublicPage';
import PublicLayout from '@/Layouts/PublicLayout';
import { useDateFormatter } from '@/lib/dates';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

type PostsShowProps = {
    post: {
        id: string;
        title: string;
        summary: string;
        body: string;
        published_at?: string | null;
        author?: string | null;
        cover_image_url?: string | null;
    };
    relatedPosts: Array<{
        id: string;
        title: string;
        summary: string;
        published_at?: string | null;
        url: string;
    }>;
};

/**
 * One public update, in the EUISIS Announcement show page: the navy page
 * header with breadcrumbs and publication line, then the white reading band.
 * ACLCMS's portal call-to-action and related updates sit in the side column.
 */
export default function PostsShow({ post, relatedPosts }: PostsShowProps) {
    const { t } = useI18n();
    const { formatDate } = useDateFormatter();
    const { props } = usePage<PageProps>();
    const isAuthenticated = props.auth.user !== null;

    return (
        <PublicLayout title={post.title} description={post.summary}>
            <Head title={post.title} />

            <PublicPageHeader
                title={post.title}
                description={post.summary}
                breadcrumbs={[{ label: t('public.nav.updates'), href: route('posts.index') }, { label: post.title }]}
                meta={
                    post.published_at || post.author ? (
                        <span className="flex flex-wrap gap-x-4 gap-y-1">
                            {post.published_at ? (
                                <span>
                                    {t('status.published')}: {formatDate(post.published_at)}
                                </span>
                            ) : null}
                            {post.author ? <span>{post.author}</span> : null}
                        </span>
                    ) : undefined
                }
            />

            <div className="bg-white py-12 sm:py-20 dark:bg-slate-950">
                <PublicContainer className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <article className="min-w-0 max-w-3xl">
                        {post.cover_image_url ? (
                            <img
                                src={post.cover_image_url}
                                alt={post.title}
                                className="mb-6 max-h-96 w-full rounded-card border border-gray-200 object-cover dark:border-slate-800"
                            />
                        ) : null}

                        <div className="public-prose whitespace-pre-wrap text-base leading-8 text-gray-800 [overflow-wrap:anywhere] dark:text-slate-200">
                            {post.body}
                        </div>

                        <div className="mt-10 border-t border-gray-200 pt-6 dark:border-slate-800">
                            <Link href={route('posts.index')} className={publicButtonSecondary}>
                                {t('public.posts.back_to_updates')}
                            </Link>
                        </div>
                    </article>

                    <aside className="min-w-0 space-y-4 self-start">
                        <div className={publicCardClass}>
                            <PublicCardDecor />
                            <p className="relative text-xs font-semibold text-primary dark:text-blue-300">{t('public.cta.eyebrow')}</p>
                            <h2 className="relative mt-2 text-lg font-bold text-gray-900 dark:text-slate-100">{t('public.cta.side_title')}</h2>
                            <p className="relative mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{t('public.cta.side_description')}</p>
                            <div className="relative mt-5 grid gap-3">
                                {isAuthenticated ? (
                                    <>
                                        <Link href={route('dashboard')} className={`${publicButtonPrimary} w-full`}>
                                            {t('navigation.dashboard')}
                                        </Link>
                                        <Link href={route('advisory.index')} className={`${publicButtonSecondary} w-full`}>
                                            {t('public.actions.track_requests')}
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link href={route('posts.index')} className={`${publicButtonPrimary} w-full`}>
                                            {t('public.actions.read_updates')}
                                        </Link>
                                        <Link href={`${route('home')}#contact`} className={`${publicButtonSecondary} w-full`}>
                                            {t('public.nav.contact')}
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        <section aria-labelledby="related-heading" className={publicCardClass}>
                            <PublicCardDecor glow={false} />
                            <h2 id="related-heading" className="relative text-lg font-bold text-gray-900 dark:text-slate-100">
                                {t('public.posts.related_title')}
                            </h2>
                            {relatedPosts.length === 0 ? (
                                <p className="relative mt-3 text-sm text-gray-500 dark:text-slate-400">{t('public.posts.empty')}</p>
                            ) : (
                                <ul className="relative mt-3 divide-y divide-gray-200 dark:divide-slate-800">
                                    {relatedPosts.map((item) => (
                                        <li key={item.id} className="py-3">
                                            {item.published_at ? (
                                                <p className="text-xs text-gray-500 dark:text-slate-400">{formatDate(item.published_at)}</p>
                                            ) : null}
                                            <Link
                                                href={item.url}
                                                className="mt-0.5 block text-sm font-semibold text-gray-900 [overflow-wrap:anywhere] hover:text-primary hover:underline dark:text-slate-100"
                                            >
                                                {item.title}
                                            </Link>
                                            {item.summary ? (
                                                <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-slate-400">{item.summary}</p>
                                            ) : null}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </aside>
                </PublicContainer>
            </div>
        </PublicLayout>
    );
}
