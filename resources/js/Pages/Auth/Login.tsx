import SignInPage from '@/Components/Auth/SignInPage';
import { useI18n } from '@/lib/i18n';

/** Staff sign-in, posting to route('login'). */
export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { t } = useI18n();

    return (
        <SignInPage
            headTitle={t('auth.login')}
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
