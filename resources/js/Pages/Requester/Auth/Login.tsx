import SignInStage from '@/Components/Auth/SignInStage';
import { useI18n } from '@/lib/i18n';

/** Requester portal sign-in: the same EUISIS stage, posting to route('requester.login'). */
export default function RequesterLogin({ status }: { status?: string }) {
    const { t } = useI18n();

    return (
        <SignInStage
            headTitle={t('requester.login_title')}
            cardHint={t('requester.login_description')}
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
