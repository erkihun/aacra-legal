import PrimaryButton from '@/Components/PrimaryButton';
import FormField from '@/Components/Ui/FormField';
import TextInput from '@/Components/TextInput';
import { finishSuccessfulSubmission } from '@/lib/form-submission';
import { useI18n } from '@/lib/i18n';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';

export default function UpdatePasswordForm({
    className = '',
}: {
    className?: string;
}) {
    const { t } = useI18n();
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                finishSuccessfulSubmission(
                    {
                        data,
                        reset,
                        clearErrors: () => undefined,
                    },
                    {
                        preserveScroll: true,
                        reset: true,
                    },
                );
            },
            onError: (formErrors) => {
                if (formErrors.password) {
                    passwordInput.current?.focus();
                }

                if (formErrors.current_password) {
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className={className}>
            <form onSubmit={updatePassword} className="space-y-5">
                {/* Current, new and confirm share one row from tablet width up, as in EUISIS. */}
                <div className="grid gap-5 md:grid-cols-3">
                <FormField label={t('profile.current_password')} required error={errors.current_password}>
                    <TextInput
                        id="current_password"
                        ref={currentPasswordInput}
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        type="password"
                        className="block w-full"
                        autoComplete="current-password"
                    />
                </FormField>
                <FormField label={t('profile.new_password')} required error={errors.password}>
                    <TextInput
                        id="password"
                        ref={passwordInput}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        type="password"
                        className="block w-full"
                        autoComplete="new-password"
                    />
                </FormField>
                <FormField label={t('auth.confirm_password')} required error={errors.password_confirmation}>
                    <TextInput
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        type="password"
                        className="block w-full"
                        autoComplete="new-password"
                    />
                </FormField>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-[color:var(--app-border)] pt-4">
                    <PrimaryButton disabled={processing}>{t('profile.save')}</PrimaryButton>
                </div>
            </form>
        </section>
    );
}
