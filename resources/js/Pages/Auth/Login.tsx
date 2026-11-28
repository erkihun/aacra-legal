import SignInStage from '@/Components/Auth/SignInStage';
import { useI18n } from '@/lib/i18n';

/** Staff sign-in: the EUISIS sign-in stage, posting to route('login'). */
export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { t } = useI18n();

    return (
        <SignInStage
            headTitle={t('auth.login')}
            cardHint={t('public.portal.title')}
            status={status}
            action={route('login')}
            resetHref={canResetPassword ? route('password.request') : null}
            register={{
                href: route('register'),
                prompt: t('public.portal.create_account_hint'),
                label: t('auth.register'),
            }}
        />
    );
}
