import SignInPage from '@/Components/Auth/SignInPage';
import { useI18n } from '@/lib/i18n';

/** Requester portal sign-in, posting to route('requester.login'). */
export default function RequesterLogin({ status }: { status?: string }) {
    const { t } = useI18n();

    return (
        <SignInPage
            headTitle={t('requester.login_title')}
            subtitle={t('requester.login_description')}
            status={status}
            action={route('requester.login')}
            resetHref={route('requester.password.request')}
            register={{
                href: route('requester.register'),
                prompt: t('requester.no_account'),
                label: t('requester.create_account'),
            }}
        />
    );
}
