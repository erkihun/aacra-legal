import PrimaryButton from '@/Components/PrimaryButton';
import FormField from '@/Components/Ui/FormField';
import GuestLayout from '@/Layouts/GuestLayout';
import { useI18n } from '@/lib/i18n';
import { localizeName } from '@/Pages/Complaints/shared';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

type Props = {
    branches: Array<{
        id: string;
        name_en: string;
        name_am?: string | null;
    }>;
};

export default function ComplaintRegister({ branches }: Props) {
    const { locale, t } = useI18n();
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        branch_id: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('complaints.register.store'));
    };

    return (
        <GuestLayout>
            <Head title={t('complaints.register.title')} />

            <div className="mb-6">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[color:var(--app-muted-foreground)]">{t('complaints.register.eyebrow')}</p>
                <h1 className="mt-1 text-xl font-semibold tracking-tight text-[color:var(--app-foreground)]">{t('complaints.register.heading')}</h1>
                <p className="mt-3 text-sm leading-7 text-[color:var(--muted-strong)]">
                    {t('complaints.register.description')}
                </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                    <FormField label={t('complaints.register.fields.name')} required error={form.errors.name}>
                        <input className="input-ui" value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} />
                    </FormField>
                    <FormField label={t('common.email')} required error={form.errors.email}>
                        <input type="email" className="input-ui" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} />
                    </FormField>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <FormField label={t('complaints.register.fields.phone')} optional error={form.errors.phone}>
                        <input className="input-ui" value={form.data.phone} onChange={(event) => form.setData('phone', event.target.value)} />
                    </FormField>
                    <FormField label={t('complaints.register.fields.branch')} optional error={form.errors.branch_id}>
                        <select className="select-ui" value={form.data.branch_id} onChange={(event) => form.setData('branch_id', event.target.value)}>
                            <option value="">{t('complaints.register.placeholders.select_branch')}</option>
                            {branches.map((branch) => (
                                <option key={branch.id} value={branch.id}>
                                    {localizeName(branch, locale)}
                                </option>
                            ))}
                        </select>
                    </FormField>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <FormField label={t('auth.password')} required error={form.errors.password}>
                        <input type="password" className="input-ui" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} />
                    </FormField>
                    <FormField label={t('complaints.register.fields.password_confirmation')} required error={form.errors.password_confirmation}>
                        <input
                            type="password"
                            className="input-ui"
                            value={form.data.password_confirmation}
                            onChange={(event) => form.setData('password_confirmation', event.target.value)}
                        />
                    </FormField>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[color:var(--border)] pt-5">
                    <Link href={route('login')} className="text-sm font-medium text-[color:var(--primary)] underline">
                        {t('complaints.register.actions.login')}
                    </Link>
                    <PrimaryButton disabled={form.processing}>{t('complaints.register.actions.submit')}</PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
