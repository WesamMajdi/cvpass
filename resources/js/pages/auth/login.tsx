import { Head, Link, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import { useLocale } from '@/hooks/use-locale';

const IMG = '/images/cvpass/auth';

type LoginForm = {
    [key: string]: any;
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    errors?: Record<string, string>;
}

const copy = {
    en: {
        pageTitle: 'Log in',
        engine: 'ATS Engine v4.2 Active',
        switchTo: 'العربية',
        heading: 'Welcome to CVPass',
        subtitle: 'Sign in to access your resumes, check ATS scores, and download your CVs.',
        google: 'Continue with Google',
        recommended: 'RECOMMENDED',
        divider: 'or continue with email',
        email: 'Email Address',
        emailHint: 'University domain accepted',
        emailPlaceholder: 'name@university.edu or jobseeker@gmail.com',
        password: 'Password',
        forgot: 'Forgot Password?',
        passwordPlaceholder: 'Enter your security password',
        showPassword: 'Show password',
        remember: 'Keep me signed in on this computer',
        submit: 'Sign In to Dashboard',
        noAccount: "Don't have an account?",
        signUp: 'Sign up free',
        trustStrong: '100% Free for Students & Job Seekers.',
        trustRest: ' No credit card required.',
        trustLine2: 'We never sell your resume or personal data.',
        highlights: ['Multiple CV versions', 'Real-time ATS check', '1-click PDF/Image download'],
        privacy: 'Privacy Policy',
        freeTier: 'Academic Free Tier',
        security: 'Security',
        ssl: 'CVPass Security Standard SSL/TLS 256-bit',
    },
    ar: {
        pageTitle: 'تسجيل الدخول',
        engine: 'محرك ATS الإصدار 4.2 يعمل',
        switchTo: 'English',
        heading: 'مرحباً بك في CVPass',
        subtitle: 'سجّل دخولك للوصول إلى سيرك الذاتية، وفحص نتائج ATS، وتحميل ملفاتك.',
        google: 'تسجيل الدخول عبر Google',
        recommended: 'موصى به',
        divider: 'أو تابع باستخدام البريد الإلكتروني',
        email: 'البريد الإلكتروني',
        emailHint: 'يُقبل بريد الجامعة',
        emailPlaceholder: 'name@university.edu أو jobseeker@gmail.com',
        password: 'كلمة المرور',
        forgot: 'نسيت كلمة المرور؟',
        passwordPlaceholder: 'أدخل كلمة المرور',
        showPassword: 'إظهار كلمة المرور',
        remember: 'إبقائي مسجلاً على هذا الجهاز',
        submit: 'الدخول إلى لوحة التحكم',
        noAccount: 'ليس لديك حساب؟',
        signUp: 'أنشئ حساباً مجاناً',
        trustStrong: 'مجاني 100% للطلاب والباحثين عن عمل.',
        trustRest: ' لا حاجة لبطاقة ائتمان.',
        trustLine2: 'لا نبيع سيرتك الذاتية أو بياناتك الشخصية أبداً.',
        highlights: ['نسخ متعددة من السيرة', 'فحص ATS فوري', 'تحميل PDF/صورة بنقرة'],
        privacy: 'سياسة الخصوصية',
        freeTier: 'الباقة الأكاديمية المجانية',
        security: 'الأمان',
        ssl: 'معيار أمان CVPass بتشفير SSL/TLS 256-bit',
    },
};

const highlightIcons = [
    { src: 'folders.svg', className: 'h-[14.25px] w-[16.5px]' },
    { src: 'ats-check.svg', className: 'h-[13.5px] w-[15px]' },
    { src: 'download.svg', className: 'size-3' },
];

export default function Login({ status, canResetPassword, errors: pageErrors }: LoginProps) {
    const { locale, isAr, dir, toggleLocale } = useLocale();
    const t = copy[locale];
    const [googleLoading, setGoogleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const handleGoogleLogin = () => {
        setGoogleLoading(true);
        window.location.href = route('auth.google.redirect');
    };

    return (
        <div dir={dir} className={`min-h-screen bg-cv-surface pb-2 text-cv-on-surface antialiased ${isAr ? 'font-arabic' : 'font-sans'}`}>
            <Head title={t.pageTitle} />

            <main className="flex min-h-screen items-center justify-center px-4 py-14 sm:px-8">
                <div className="relative flex w-full max-w-[512px] flex-col items-center gap-4">
                    <div className="pointer-events-none absolute top-[-64px] left-[-64px] size-64 rounded-xl bg-[rgba(184,196,255,0.4)] blur-[32px]" />
                    <div className="pointer-events-none absolute right-[-64px] bottom-[-64px] size-64 rounded-xl bg-[rgba(201,230,255,0.5)] blur-[32px]" />

                    {/* Utility bar */}
                    <div className="relative flex w-full items-center justify-between px-2">
                        <span className="flex items-center gap-1.5 rounded-xl bg-cv-surface-high px-2.5 py-1">
                            <span className="size-1.5 rounded-xl bg-cv-tertiary" />
                            <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t.engine}</span>
                        </span>
                        <button
                            type="button"
                            onClick={toggleLocale}
                            className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-cv-surface-low"
                        >
                            <img src={`${IMG}/globe.svg`} alt="" className="size-[13.333px]" />
                            <span className={`text-sm leading-5 font-bold tracking-[0.14px] text-cv-primary ${isAr ? '' : 'font-arabic'}`}>{t.switchTo}</span>
                        </button>
                    </div>

                    {/* Authentication sheet */}
                    <div className="relative flex w-full flex-col items-center gap-6 overflow-hidden rounded-lg bg-white px-6 pt-8 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] sm:px-8">
                        <div className="flex w-full flex-col items-center text-center">
                            <div className="pb-4">
                                <span className="flex size-14 items-center justify-center rounded-lg bg-cv-primary shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]">
                                    <img src={`${IMG}/shield.svg`} alt="" className="h-[25px] w-5" />
                                </span>
                            </div>
                            <Link href={route('home')} dir="ltr" className="flex items-center gap-1 pb-1">
                                <span className="font-display text-4xl leading-[44px] font-bold tracking-[-0.9px] text-cv-primary">CV</span>
                                <span className="font-display text-4xl leading-[44px] font-bold tracking-[-0.9px] text-cv-on-surface">Pass</span>
                                <span className="ms-1.5 rounded-[2px] bg-cv-surface-container px-1.5 py-0.5 text-xs leading-4 font-semibold tracking-[0.6px] text-cv-primary uppercase">
                                    EDU
                                </span>
                            </Link>
                            <h1 className="pt-1 font-display text-xl leading-7 font-semibold tracking-[-0.2px] text-cv-on-surface">{t.heading}</h1>
                            <p className="max-w-[384px] pt-2 text-sm leading-5 text-cv-on-surface-variant">{t.subtitle}</p>
                        </div>

                        {/* Google OAuth */}
                        <div className="w-full">
                            <button
                                type="button"
                                id="google-login-btn"
                                onClick={handleGoogleLogin}
                                disabled={googleLoading}
                                className="flex w-full items-center justify-center gap-3.5 rounded-lg bg-cv-surface px-4 pt-4 pb-3 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-cv-surface-low focus:ring-2 focus:ring-cv-primary-container/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {googleLoading ? (
                                    <LoaderCircle className="size-5 animate-spin text-cv-primary" />
                                ) : (
                                    <img src={`${IMG}/google.svg`} alt="" className="size-5" />
                                )}
                                <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">{t.google}</span>
                                <span className="rounded-[2px] bg-cv-surface-high px-1.5 py-0.5 text-[10px] leading-6 font-semibold text-cv-on-surface-variant uppercase">
                                    {t.recommended}
                                </span>
                            </button>
                            {pageErrors?.google && <p className="mt-2 text-center text-sm text-cv-error">{pageErrors.google}</p>}
                        </div>

                        {/* Divider */}
                        <div className="relative flex w-full items-center justify-center">
                            <div className="h-px flex-1 bg-cv-surface-highest" />
                            <span className="absolute bg-white px-3 text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">{t.divider}</span>
                        </div>

                        {/* Email form */}
                        <form onSubmit={submit} className="flex w-full flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="email" className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">
                                        {t.email}
                                    </label>
                                    <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-primary">{t.emailHint}</span>
                                </div>
                                <div className="relative">
                                    <img src={`${IMG}/mail.svg`} alt="" className="pointer-events-none absolute top-[15.33px] h-[13.333px] w-[16.667px] ltr:left-[15.67px] rtl:right-[15.67px]" />
                                    <input
                                        id="email"
                                        type="email"
                                        required
                                        autoFocus
                                        autoComplete="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder={t.emailPlaceholder}
                                        className="w-full rounded-lg bg-cv-surface-low py-3 ps-11 pe-4 text-base text-cv-on-surface outline-none placeholder:text-cv-outline focus:ring-2 focus:ring-cv-primary-container/40"
                                    />
                                </div>
                                <InputError message={errors.email} />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="password" className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-on-surface">
                                        {t.password}
                                    </label>
                                    {canResetPassword && (
                                        <Link
                                            href={route('password.request')}
                                            className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-primary hover:underline"
                                        >
                                            {t.forgot}
                                        </Link>
                                    )}
                                </div>
                                <div className="relative">
                                    <img src={`${IMG}/lock.svg`} alt="" className="pointer-events-none absolute top-[12.83px] h-[17.5px] w-[13.333px] ltr:left-[17.33px] rtl:right-[17.33px]" />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        autoComplete="current-password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder={t.passwordPlaceholder}
                                        className="w-full rounded-lg bg-cv-surface-low px-11 py-3 text-base text-cv-on-surface outline-none placeholder:text-cv-outline focus:ring-2 focus:ring-cv-primary-container/40"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        aria-label={t.showPassword}
                                        aria-pressed={showPassword}
                                        className={`absolute top-2 flex items-center p-1 ltr:right-[14px] rtl:left-[14px] ${showPassword ? 'opacity-100' : 'opacity-80'}`}
                                    >
                                        <img src={`${IMG}/eye.svg`} alt="" className="h-[12.5px] w-[18.333px]" />
                                    </button>
                                </div>
                                <InputError message={errors.password} />
                            </div>

                            <label className="flex cursor-pointer items-center gap-2.5 pt-1 pb-2">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="peer sr-only"
                                />
                                <span className="flex size-4 items-center justify-center rounded-[2px] border border-cv-outline bg-white peer-checked:border-cv-primary peer-checked:bg-cv-primary peer-focus-visible:ring-2 peer-focus-visible:ring-cv-primary-container/40">
                                    {data.remember && <img src={`${IMG}/check.svg`} alt="" className="h-[7.963px] w-[10.442px]" />}
                                </span>
                                <span className="text-sm leading-5 text-cv-on-surface-variant">{t.remember}</span>
                            </label>

                            <button
                                type="submit"
                                id="login-submit-btn"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-cv-primary px-4 py-3 shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)] transition-colors hover:bg-cv-primary-container disabled:opacity-70"
                            >
                                {processing && <LoaderCircle className="size-4 animate-spin text-white" />}
                                <span className="text-sm leading-5 font-semibold tracking-[0.14px] text-white">{t.submit}</span>
                                <img src={`${IMG}/arrow-right.svg`} alt="" className="size-3 rtl:rotate-180" />
                            </button>
                        </form>

                        {status && (
                            <div className="w-full rounded-lg bg-[rgba(0,88,35,0.1)] p-3 text-center text-sm font-medium text-cv-tertiary">{status}</div>
                        )}

                        <div className="-mx-6 w-[calc(100%+3rem)] bg-[rgba(242,243,255,0.5)] px-8 pt-5 pb-4 text-center sm:-mx-8 sm:w-[calc(100%+4rem)]">
                            <span className="text-sm leading-5 text-cv-on-surface-variant">{t.noAccount} </span>
                            <Link href={route('register')} className="text-sm leading-5 font-semibold tracking-[0.14px] text-cv-primary hover:underline">
                                {t.signUp}
                            </Link>
                        </div>
                    </div>

                    {/* Trust card */}
                    <div className="relative flex w-full items-start gap-3 rounded-lg bg-white/80 p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] backdrop-blur-[4px]">
                        <img src={`${IMG}/trust-badge.svg`} alt="" className="h-[35.5px] w-[34.333px] shrink-0" />
                        <p className="text-sm leading-[19.25px] text-cv-on-surface">
                            <strong className="font-bold text-cv-primary">{t.trustStrong}</strong>
                            {t.trustRest}
                            <br />
                            {t.trustLine2}
                        </p>
                    </div>

                    {/* Feature highlights */}
                    <div className="relative grid w-full grid-cols-1 gap-3 px-2 pt-2 sm:grid-cols-3">
                        {t.highlights.map((label, i) => (
                            <div key={label} className="flex items-center gap-2.5 rounded-lg bg-white/60 p-2.5">
                                <img src={`${IMG}/${highlightIcons[i].src}`} alt="" className={`shrink-0 ${highlightIcons[i].className}`} />
                                <span className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface">{label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Meta footer links */}
                    <div className="relative flex w-full flex-col items-center gap-4 py-2">
                        <div className="flex flex-wrap items-center justify-center gap-3 text-xs leading-4 font-medium tracking-[0.24px] text-cv-on-surface-variant">
                            <a href="#" className="hover:text-cv-primary">
                                {t.privacy}
                            </a>
                            <span>•</span>
                            <a href="#" className="hover:text-cv-primary">
                                {t.freeTier}
                            </a>
                            <span>•</span>
                            <a href="#" className="hover:text-cv-primary">
                                {t.security}
                            </a>
                        </div>
                        <p className="text-xs leading-4 font-medium tracking-[0.24px] text-cv-outline">{t.ssl}</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
