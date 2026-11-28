import { PostItem } from '@/Components/Public/PublicItems';
import { PublicPageHeader, PublicSection, publicCardClass } from '@/Components/Public/PublicPage';
import EmptyState from '@/Components/Ui/EmptyState';
import Pagination from '@/Components/Ui/Pagination';
import PublicLayout from '@/Layouts/PublicLayout';
import { useI18n } from '@/lib/i18n';
import { Head } from '@inertiajs/react';

type PostsIndexProps = {
    posts: {
        data: Array<{
            id: string;
            title: string;
            summary: string;
            published_at?: string | null;
            author?: string | null;
            cover_image_url?: string | null;
            url: string;
        }>;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    featuredPost?: {
        id: string;
        title: string;
        slug: string;
        summary: string;
        body: string;
    } | null;
};

/**
 * Public updates, in the EUISIS Announcements list: the navy page header
 * with breadcrumbs, then the muted band with the card grid and pagination.
 */
export default function PostsIndex({ posts }: PostsIndexProps) {
    const { t } = useI18n();
    const title = t('public.posts.index_title');

    return (
        <PublicLayout title={title} description={t('public.posts.description')}>
            <Head title={title} />

            <PublicPageHeader
                eyebrow={t('public.posts.eyebrow')}
                title={title}
                description={t('public.posts.description')}
                breadcrumbs={[{ label: t('public.nav.updates') }]}
            />

            <PublicSection tone="muted">
                <div className="space-y-8">
                    {posts.data.length === 0 ? (
                        <EmptyState className={publicCardClass} title={t('public.posts.title')} description={t('public.posts.empty')} />
                    ) : (
                        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {posts.data.map((post) => (
                                <li key={post.id} className="min-w-0">
                                    <PostItem post={post} />
                                </li>
                            ))}
                        </ul>
                    )}

                    <Pagination links={posts.links} />
                </div>
            </PublicSection>
        </PublicLayout>
    );
}
