import { AuthDivider, GoogleButton } from '@/components/cvpass/google-button';
import InputError from '@/components/input-error';
import { useLocale } from '@/hooks/use-locale';
import AuthShell from '@/layouts/auth/auth-shell';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    errors?: Record<string, string>;
}

export default function Login({ status, canResetPassword, errors: pageErrors }: LoginProps) {
    const { t } = useLocale();
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <AuthShell title="Welcome back" description="Sign in to manage your CVs, scores and plan.">
            <Head title={t('Log in')} />

            {status && <div className="mb-6 rounded-xl bg-emerald-50 p-3 text-center text-sm font-medium text-emerald-700">{status}</div>}

            <GoogleButton />
            {pageErrors?.google && <p className="mt-2 text-center text-sm text-rose-600">{t(pageErrors.google)}</p>}

            <AuthDivider />

            <form onSubmit={submit} className="flex flex-col gap-5">
                <div>
                    <label htmlFor="email" className="field-label">
                        {t('Email address')}
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        autoFocus
                        autoComplete="email"
                        dir="ltr"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="name@example.com"
                        className="field py-3"
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="password" className="text-sm font-medium text-slate-700">
                            {t('Password')}
                        </label>
                        {canResetPassword && (
                            <Link href={route('password.request')} className="text-sm font-medium text-brand-600 hover:text-brand-700">
                                {t('Forgot password?')}
                            </Link>
                        )}
                    </div>
                    <div className="relative">
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="field py-3 pe-11"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={t('Show password')}
                            className="absolute top-1/2 end-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                        >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                    </div>
                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
                    <input
                        type="checkbox"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        className="size-4 rounded border-slate-300 text-brand-600 accent-brand-600"
                    />
                    {t('Keep me signed in')}
                </label>

                <button type="submit" disabled={processing} className="btn btn-primary btn-lg w-full">
                    {processing && <LoaderCircle className="animate-spin" />}
                    {t('Sign in')}
                </button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-500">
                {t("Don't have an account?")}{' '}
                <Link href={route('register')} className="font-semibold text-brand-600 hover:text-brand-700">
                    {t('Create one')}
                </Link>
            </p>
        </AuthShell>
    );
}
