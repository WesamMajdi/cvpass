import { PricingGrid } from '@/components/billing/pricing-grid';
import { CV_TEMPLATES } from '@/components/cv/cv-template-preview';
import { TemplateThumb } from '@/components/cv/template-thumb';
import { useLocale } from '@/hooks/use-locale';
import SiteLayout from '@/layouts/site-layout';
import { cn } from '@/lib/utils';
import { type Plan, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BadgeCheck,
    Check,
    ChevronDown,
    Download,
    Eye,
    FileText,
    Gauge,
    Languages,
    LayoutTemplate,
    Lock,
    PenLine,
    ScanSearch,
    ShieldCheck,
    Sparkles,
    Target,
    Wallet,
} from 'lucide-react';

const features = [
    { icon: Eye, title: 'Live preview as you type', body: 'Every change appears instantly on an A4 page, exactly as recruiters will see it.', tint: 'from-brand-500 to-violet-brand' },
    { icon: Gauge, title: 'Built-in ATS scanner', body: 'Get a score out of 100 with clear, line-by-line fixes for keywords, format and structure.', tint: 'from-emerald-500 to-teal-500' },
    { icon: Languages, title: 'Arabic & English, done right', body: 'Native right-to-left typography, so Arabic CVs export cleanly without broken text.', tint: 'from-sky-500 to-cyan-500' },
    { icon: LayoutTemplate, title: '8 professional templates', body: 'From ATS Classic to Elegant Banner — switch designs in one click without retyping.', tint: 'from-amber-500 to-orange-500' },
    { icon: Download, title: 'One-click PDF & image export', body: 'Download print-ready PDFs with a real text layer that applicant tracking systems can read.', tint: 'from-rose-500 to-pink-500' },
    { icon: Lock, title: 'Private & secure', body: 'Your data stays yours. Share a public link only when you decide to publish.', tint: 'from-slate-600 to-slate-800' },
];

const steps = [
    { icon: Wallet, title: 'Choose a plan & template', body: 'Start with a single CV or a monthly plan, then pick the design that fits your field.' },
    { icon: PenLine, title: 'Fill in your details', body: 'Guided sections for experience, education, skills and projects, with smart tips as you write.' },
    { icon: Target, title: 'Check your score & download', body: 'Fix what the ATS scanner flags, hit 85+, then export your PDF and apply with confidence.' },
];

const faqs = [
    {
        q: 'How do I pay?',
        a: 'Choose a plan, then pay with Jawwal Pay, PalPay or a bank transfer and submit the transaction number. Your plan is activated as soon as the payment is verified.',
    },
    { q: 'What counts as one CV?', a: 'Each new CV you create uses one credit. You can edit, re-design and re-download an existing CV as many times as you like.' },
    { q: 'What happens when my monthly plan ends?', a: 'Your CVs stay saved and editable. You just need an active plan to create new ones.' },
    { q: 'Can I write my CV in Arabic?', a: 'Yes. The builder fully supports Arabic and English, including right-to-left layout in every template.' },
    { q: 'Is my CV ATS-friendly?', a: 'Our templates follow ATS parsing rules, and the built-in scanner shows exactly what to fix before you apply.' },
];

const atsSystems = ['Workday', 'Taleo', 'Greenhouse', 'Lever', 'SAP SuccessFactors', 'iCIMS', 'BambooHR', 'SmartRecruiters'];

const showcase: { id: string; color: string }[] = [
    { id: 'modern', color: '#2563eb' },
    { id: 'classic', color: '#0f172a' },
    { id: 'elegant', color: '#0e7490' },
    { id: 'timeline', color: '#7c3aed' },
];

function SectionHeading({ eyebrow, title, body, className }: { eyebrow: string; title: string; body?: string; className?: string }) {
    const { t } = useLocale();
    return (
        <div className={cn('mx-auto flex max-w-2xl flex-col items-center gap-4 text-center', className)}>
            <span className="eyebrow">
                <Sparkles className="size-3.5" />
                {t(eyebrow)}
            </span>
            <h2 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[44px]">{t(title)}</h2>
            {body && <p className="text-base leading-7 text-slate-500 sm:text-lg">{t(body)}</p>}
        </div>
    );
}

interface WelcomeProps {
    latestCv?: { id: number; title: string; updated_at: string } | null;
    cvCount?: number;
    plans: Plan[];
}

export default function Welcome({ latestCv = null, cvCount = 0, plans = [] }: WelcomeProps) {
    const { auth } = usePage<SharedData>().props;
    const { t, isAr } = useLocale();
    const Arrow = isAr ? ArrowLeft : ArrowRight;
    const startHref = auth.user ? route('cv.create') : route('register');

    return (
        <SiteLayout active="home">
            <Head title={t('Professional ATS-friendly CV builder')} />

            {/* ── Hero ─────────────────────────────────────────────────────── */}
            <section className="relative -mt-16 overflow-hidden pt-16">
                <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
                <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-300/40 via-sky-300/30 to-cyan-200/30 blur-3xl" />

                <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pt-20 lg:pb-28">
                    <div className="flex animate-fade-up flex-col items-center text-center lg:items-start lg:text-start">
                        <span className="eyebrow">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                            </span>
                            {t('ATS-ready CVs in Arabic & English')}
                        </span>

                        <h1 className="mt-6 font-display text-4xl leading-[1.1] font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                            {t('Build a CV that')} <span className="text-gradient">{t('gets you hired')}</span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                            {t('Pick a professional template, fill in your details, and watch your CV come to life with a live ATS score. Download a polished PDF in minutes.')}
                        </p>

                        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                            <Link href={startHref} className="btn btn-gradient btn-lg">
                                {t('Start building your CV')}
                                <Arrow />
                            </Link>
                            <Link href={route('pricing')} className="btn btn-secondary btn-lg">
                                {t('View pricing')}
                            </Link>
                        </div>

                        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-600 lg:justify-start">
                            {['Live ATS score', '8 pro templates', 'PDF & image export'].map((item) => (
                                <li key={item} className="flex items-center gap-2">
                                    <span className="flex size-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                        <Check className="size-3" strokeWidth={3} />
                                    </span>
                                    {t(item)}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* CV mockup built from a real template */}
                    <div className="relative mx-auto w-full max-w-[460px] lg:max-w-[500px]">
                        <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-brand-500/20 via-sky-500/10 to-transparent blur-2xl" />
                        <div className="relative rotate-[-1.5deg] rounded-2xl bg-white p-2 shadow-lift ring-1 ring-slate-900/5 transition duration-500 hover:rotate-0">
                            <TemplateThumb data={{ template: 'modern', theme_color: '#2563eb' }} className="rounded-xl" ratio={1.28} />
                        </div>

                        {/* Floating: ATS score */}
                        <div className="absolute -start-4 top-10 flex animate-float items-center gap-3 rounded-2xl bg-white/95 p-3 pe-4 shadow-lift ring-1 ring-slate-900/5 backdrop-blur sm:-start-10">
                            <div className="relative size-12">
                                <svg viewBox="0 0 36 36" className="size-12 -rotate-90">
                                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
                                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#g)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="97.4" strokeDashoffset="5.8" />
                                    <defs>
                                        <linearGradient id="g" x1="0" x2="1">
                                            <stop offset="0" stopColor="#10b981" />
                                            <stop offset="1" stopColor="#059669" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-slate-900">94</span>
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">{t('ATS score')}</p>
                                <p className="text-sm font-bold text-emerald-600">{t('Excellent')}</p>
                            </div>
                        </div>

                        {/* Floating: keywords */}
                        <div className="absolute -end-3 top-1/2 flex animate-float items-center gap-2.5 rounded-2xl bg-white/95 p-3 shadow-lift ring-1 ring-slate-900/5 backdrop-blur [animation-delay:1.2s] sm:-end-8">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                                <ScanSearch className="size-4.5" />
                            </span>
                            <div>
                                <p className="text-xs font-medium text-slate-500">{t('Keywords matched')}</p>
                                <p className="text-sm font-bold text-slate-900">18 / 19</p>
                            </div>
                        </div>

                        {/* Floating: export */}
                        <div className="absolute start-8 -bottom-5 flex animate-float items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lift [animation-delay:2.4s]">
                            <BadgeCheck className="size-4 text-emerald-400" />
                            {t('PDF ready to send')}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Returning user ──────────────────────────────────────────── */}
            {auth.user && (
                <section className="px-4 sm:px-6 lg:px-8">
                    <div className="card mx-auto flex max-w-7xl flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                        <div className="flex items-center gap-4">
                            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                                <FileText className="size-5" />
                            </span>
                            <div>
                                <p className="font-display text-lg font-bold text-slate-900">{t('Welcome back, {name}!', { name: auth.user.name.split(' ')[0] })}</p>
                                <p className="text-sm text-slate-500">
                                    {latestCv
                                        ? t('You have {n} saved resume(s). Your last edit: “{title}”.', { n: cvCount, title: latestCv.title })
                                        : t('You have no saved resumes yet. Start your first one now.')}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {latestCv && (
                                <Link href={route('cv.edit', latestCv.id)} className="btn btn-primary">
                                    {t('Continue editing')}
                                </Link>
                            )}
                            <Link href={route('cv.index')} className="btn btn-secondary">
                                {t('My Resumes')}
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* ── ATS systems marquee ─────────────────────────────────────── */}
            <section className="py-12">
                <p className="mb-6 text-center text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">{t('Optimized for the systems recruiters use')}</p>
                <div className="relative mx-auto max-w-5xl overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" dir="ltr">
                    <div className="flex w-max animate-marquee gap-12">
                        {[...atsSystems, ...atsSystems].map((name, i) => (
                            <span key={i} className="font-display text-xl font-bold whitespace-nowrap text-slate-300">
                                {name}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Features ────────────────────────────────────────────────── */}
            <section id="features" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                <SectionHeading
                    eyebrow="Everything you need"
                    title="A smarter way to write your CV"
                    body="Stop fighting with Word margins. Focus on your story — we handle the layout, the formatting and the ATS rules."
                />
                <div className="mx-auto mt-14 grid max-w-7xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map(({ icon: Icon, title, body, tint }) => (
                        <div key={title} className="group card relative overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7">
                            <div className="pointer-events-none absolute -end-10 -top-10 size-32 rounded-full bg-gradient-to-br from-brand-100/0 to-brand-100/0 transition duration-500 group-hover:from-brand-100/60 group-hover:to-sky-100/40" />
                            <span className={cn('relative flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md', tint)}>
                                <Icon className="size-5" />
                            </span>
                            <h3 className="relative mt-5 font-display text-lg font-bold text-slate-900">{t(title)}</h3>
                            <p className="relative mt-2 text-sm leading-6 text-slate-500">{t(body)}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── How it works ────────────────────────────────────────────── */}
            <section id="how" className="relative scroll-mt-20 overflow-hidden bg-slate-950 px-4 py-20 text-white sm:px-6 lg:px-8 lg:py-28">
                <div className="pointer-events-none absolute top-0 left-1/4 size-[500px] rounded-full bg-brand-600/25 blur-3xl" />
                <div className="pointer-events-none absolute right-0 bottom-0 size-[400px] rounded-full bg-sky-600/20 blur-3xl" />
                <div className="relative mx-auto max-w-7xl">
                    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-brand-200">
                            <ShieldCheck className="size-3.5" />
                            {t('How it works')}
                        </span>
                        <h2 className="font-display text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl lg:text-[44px]">{t('Three steps to a job-winning CV')}</h2>
                        <p className="text-base leading-7 text-slate-400 sm:text-lg">
                            {t('Most CVs are rejected by software before a person reads them. We make sure yours gets through.')}
                        </p>
                    </div>

                    <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
                        {steps.map(({ icon: Icon, title, body }, i) => (
                            <div key={title} className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.07]">
                                <div className="flex items-center justify-between">
                                    <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-brand shadow-glow">
                                        <Icon className="size-5" />
                                    </span>
                                    <span className="font-display text-5xl font-extrabold text-white/10">0{i + 1}</span>
                                </div>
                                <h3 className="mt-6 font-display text-xl font-bold">{t(title)}</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-400">{t(body)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Templates ───────────────────────────────────────────────── */}
            <section id="templates" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                <SectionHeading eyebrow="Templates" title="Templates recruiters love" body="Every template is tested against real applicant tracking systems. Switch anytime — your content stays." />
                <div className="mx-auto mt-14 grid max-w-7xl grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                    {showcase.map(({ id, color }) => {
                        const tpl = CV_TEMPLATES.find((item) => item.id === id);
                        return (
                            <div key={id} className="group relative flex flex-col gap-3">
                                {/* Overlay link: the template itself contains links, so it can't be wrapped in <a> */}
                                <Link href={startHref} className="absolute inset-0 z-10 rounded-2xl" aria-label={t('Use this template')} />
                                <div className="relative overflow-hidden rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-slate-900/5 transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-lift">
                                    <TemplateThumb data={{ template: id, theme_color: color }} className="rounded-xl" ratio={1.35} />
                                    <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-slate-950/60 via-transparent to-transparent p-4 opacity-0 transition group-hover:opacity-100">
                                        <span className="btn btn-sm bg-white text-slate-900">{t('Use this template')}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-2 px-1">
                                    <span className="truncate text-sm font-semibold text-slate-800">{t(tpl?.name ?? id)}</span>
                                    {tpl?.atsSafe && <span className="chip bg-emerald-50 text-emerald-700">ATS</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* ── Pricing ─────────────────────────────────────────────────── */}
            <section id="pricing" className="scroll-mt-20 bg-gradient-to-b from-white to-slate-50 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
                <SectionHeading eyebrow="Pricing" title="Simple, transparent pricing" body="Pay in shekels with local payment methods. No hidden fees, no automatic renewals." />
                <div className="mt-16">
                    <PricingGrid plans={plans} />
                </div>
                <p className="mt-10 text-center text-sm text-slate-500">
                    {t('Pay with Jawwal Pay, PalPay or bank transfer — your plan is activated once the payment is verified.')}
                </p>
            </section>

            {/* ── FAQ ─────────────────────────────────────────────────────── */}
            <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
                <SectionHeading eyebrow="FAQ" title="Questions? We've got answers" />
                <div className="mx-auto mt-12 flex max-w-3xl flex-col gap-3">
                    {faqs.map((faq) => (
                        <details key={faq.q} className="group card overflow-hidden p-0 open:shadow-lift">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-start font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                                {t(faq.q)}
                                <ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180 group-open:text-brand-600" />
                            </summary>
                            <p className="px-6 pb-6 text-sm leading-7 text-slate-600">{t(faq.a)}</p>
                        </details>
                    ))}
                </div>
            </section>

            {/* ── Final CTA ───────────────────────────────────────────────── */}
            <section className="px-4 pb-20 sm:px-6 lg:px-8">
                <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-600 to-violet-brand px-6 py-16 text-center shadow-lift sm:px-12 lg:py-20">
                    <div className="bg-grid pointer-events-none absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
                    <div className="pointer-events-none absolute -top-24 -end-24 size-72 rounded-full bg-white/10 blur-2xl" />
                    <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
                        <h2 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">{t('Ready to land your next interview?')}</h2>
                        <p className="text-base leading-7 text-brand-100 sm:text-lg">{t('Create your professional CV today — it takes less than 10 minutes.')}</p>
                        <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                            <Link href={startHref} className="btn btn-lg bg-white text-brand-700 shadow-lg hover:-translate-y-px hover:bg-brand-50">
                                {t('Get started now')}
                                <Arrow />
                            </Link>
                            <Link href={route('pricing')} className="btn btn-lg border border-white/25 bg-white/10 text-white hover:bg-white/20">
                                {t('Compare plans')}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </SiteLayout>
    );
}
