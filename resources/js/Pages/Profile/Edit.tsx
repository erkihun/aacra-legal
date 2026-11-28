import { KeyIcon } from '@/Components/NavIcons';
import PageContainer from '@/Components/Ui/PageContainer';
import SectionCard from '@/Components/Ui/SectionCard';
import SectionHeader from '@/Components/Ui/SectionHeader';
import Tabs from '@/Components/Ui/Tabs';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { Head } from '@inertiajs/react';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

/** EUISIS profile: the page title in the band, then Account and Security tabs of section cards. */
export default function Edit({
    mustVerifyEmail,
    status,
}: PageProps<{ mustVerifyEmail: boolean; status?: string }>) {
    const { t } = useI18n();

    return (
        <AuthenticatedLayout
            breadcrumbs={[
                { label: t('navigation.dashboard'), href: route('dashboard') },
                { label: t('navigation.profile') },
            ]}
        >
            <Head title={t('profile.title')} />

            <PageContainer>
                <SectionHeader title={t('profile.title')} description={t('profile.description')} />

                <Tabs
                    items={[
                        {
                            key: 'account',
                            label: t('profile.tab_account'),
                            content: <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} className="max-w-none" />,
                        },
                        {
                            key: 'security',
                            label: t('profile.tab_security'),
                            content: (
                                <SectionCard
                                    id="profile-password-title"
                                    icon={<KeyIcon />}
                                    title={t('profile.password_title')}
                                    description={t('profile.password_help')}
                                >
                                    <UpdatePasswordForm className="max-w-none" />
                                </SectionCard>
                            ),
                        },
                    ]}
                />
            </PageContainer>
        </AuthenticatedLayout>
    );
}
