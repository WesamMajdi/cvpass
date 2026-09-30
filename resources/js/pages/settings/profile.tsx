import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { useLocale } from '@/hooks/use-locale';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;
    const { t } = useLocale();

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'), { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title={t('Profile settings')} />

            <SettingsLayout>
                <form onSubmit={submit} className="card flex flex-col gap-5 p-6 sm:p-7">
                    <div>
                        <h2 className="font-display text-lg font-bold text-slate-900">{t('Profile information')}</h2>
                        <p className="text-sm text-slate-500">{t('Update your name and email address')}</p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                            <label htmlFor="name" className="field-label">
                                {t('Full name')}
                            </label>
                            <input id="name" className="field" value={data.name} onChange={(e) => setData('name', e.target.value)} required autoComplete="name" />
                            <InputError className="mt-1.5" message={errors.name} />
                        </div>
                        <div>
                            <label htmlFor="email" className="field-label">
                                {t('Email address')}
                            </label>
                            <input
                                id="email"
                                type="email"
                                dir="ltr"
                                className="field"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                autoComplete="username"
                            />
                            <InputError className="mt-1.5" message={errors.email} />
                        </div>
                    </div>

                    {mustVerifyEmail && auth.user.email_verified_at === null && (
                        <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                            {t('Your email address is unverified.')}{' '}
                            <Link href={route('verification.send')} method="post" as="button" className="font-semibold underline">
                                {t('Re-send the verification email.')}
                            </Link>
                            {status === 'verification-link-sent' && <p className="mt-1 font-medium text-emerald-700">{t('A new verification link has been sent to your email address.')}</p>}
                        </div>
                    )}

                    <div className="flex items-center gap-4 border-t border-slate-100 pt-5">
                        <button type="submit" disabled={processing} className="btn btn-primary">
                            {processing && <LoaderCircle className="animate-spin" />}
                            {t('Save changes')}
                        </button>
                        <Transition show={recentlySuccessful} enter="transition" enterFrom="opacity-0" leave="transition" leaveTo="opacity-0">
                            <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                                <CheckCircle2 className="size-4" />
                                {t('Saved')}
                            </p>
                        </Transition>
                    </div>
                </form>

                <DeleteUser />
            </SettingsLayout>
        </AppLayout>
    );
}
