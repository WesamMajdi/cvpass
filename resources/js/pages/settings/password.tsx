import InputError from '@/components/input-error';
import { useLocale } from '@/hooks/use-locale';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { Transition } from '@headlessui/react';
import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, LoaderCircle } from 'lucide-react';
import { FormEventHandler, useRef } from 'react';

export default function Password() {
    const { t } = useLocale();
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errs) => {
                if (errs.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (errs.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    const fields = [
        { id: 'current_password' as const, label: 'Current password', ref: currentPasswordInput, autoComplete: 'current-password' },
        { id: 'password' as const, label: 'New password', ref: passwordInput, autoComplete: 'new-password' },
        { id: 'password_confirmation' as const, label: 'Confirm password', ref: undefined, autoComplete: 'new-password' },
    ];

    return (
        <AppLayout>
            <Head title={t('Password')} />

            <SettingsLayout>
                <form onSubmit={updatePassword} className="card flex flex-col gap-5 p-6 sm:p-7">
                    <div>
                        <h2 className="font-display text-lg font-bold text-slate-900">{t('Update password')}</h2>
                        <p className="text-sm text-slate-500">{t('Use a long, random password to keep your account secure.')}</p>
                    </div>

                    {fields.map((field) => (
                        <div key={field.id} className="max-w-md">
                            <label htmlFor={field.id} className="field-label">
                                {t(field.label)}
                            </label>
                            <input
                                id={field.id}
                                ref={field.ref}
                                type="password"
                                className="field"
                                value={data[field.id]}
                                onChange={(e) => setData(field.id, e.target.value)}
                                autoComplete={field.autoComplete}
                            />
                            <InputError message={errors[field.id]} className="mt-1.5" />
                        </div>
                    ))}

                    <div className="flex items-center gap-4 border-t border-slate-100 pt-5">
                        <button type="submit" disabled={processing} className="btn btn-primary">
                            {processing && <LoaderCircle className="animate-spin" />}
                            {t('Save password')}
                        </button>
                        <Transition show={recentlySuccessful} enter="transition" enterFrom="opacity-0" leave="transition" leaveTo="opacity-0">
                            <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                                <CheckCircle2 className="size-4" />
                                {t('Saved')}
                            </p>
                        </Transition>
                    </div>
                </form>
            </SettingsLayout>
        </AppLayout>
    );
}
