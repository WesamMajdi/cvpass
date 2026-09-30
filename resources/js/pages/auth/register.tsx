import { AuthDivider, GoogleButton } from '@/components/cvpass/google-button';
import InputError from '@/components/input-error';
import { useLocale } from '@/hooks/use-locale';
import AuthShell from '@/layouts/auth/auth-shell';
import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function Register() {
    const { t } = useLocale();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <AuthShell title="Create your account" description="Start building a CV that gets you interviews.">
            <Head title={t('Register')} />

            <GoogleButton label="Sign up with Google" />
            <AuthDivider />

            <form onSubmit={submit} className="flex flex-col gap-5">
                <div>
                    <label htmlFor="name" className="field-label">
                        {t('Full name')}
                    </label>
                    <input id="name" required autoFocus autoComplete="name" value={data.name} onChange={(e) => setData('name', e.target.value)} className="field py-3" />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>
                <div>
                    <label htmlFor="email" className="field-label">
                        {t('Email address')}
                    </label>
                    <input
                        id="email"
                        type="email"
                        required
                        dir="ltr"
                        autoComplete="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="name@example.com"
                        className="field py-3"
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label htmlFor="password" className="field-label">
                            {t('Password')}
                        </label>
                        <input
                            id="password"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="field py-3"
                        />
                        <InputError message={errors.password} className="mt-1.5" />
                    </div>
                    <div>
                        <label htmlFor="password_confirmation" className="field-label">
                            {t('Confirm password')}
                        </label>
                        <input
                            id="password_confirmation"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            className="field py-3"
                        />
                        <InputError message={errors.password_confirmation} className="mt-1.5" />
                    </div>
                </div>

                <button type="submit" disabled={processing} className="btn btn-gradient btn-lg w-full">
                    {processing && <LoaderCircle className="animate-spin" />}
                    {t('Create account')}
                </button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-500">
                {t('Already have an account?')}{' '}
                <Link href={route('login')} className="font-semibold text-brand-600 hover:text-brand-700">
                    {t('Sign in')}
                </Link>
            </p>
        </AuthShell>
    );
}
