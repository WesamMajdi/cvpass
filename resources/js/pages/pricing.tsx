import { PricingGrid } from '@/components/billing/pricing-grid';
import { useLocale } from '@/hooks/use-locale';
import SiteLayout from '@/layouts/site-layout';
import { type Plan, type SharedData } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Building2, Clock, RefreshCw, ShieldCheck, Smartphone, Wallet } from 'lucide-react';

const assurances = [
    { icon: ShieldCheck, title: 'Secure & manual verification', body: 'Every payment is checked by our team before activation.' },
    { icon: Clock, title: 'Fast activation', body: 'Most payments are verified within a few hours.' },
    { icon: RefreshCw, title: 'No auto-renewal', body: 'You are never charged again unless you choose to.' },
];

const methods = [
    { icon: Smartphone, label: 'Jawwal Pay' },
    { icon: Wallet, label: 'PalPay' },
    { icon: Building2, label: 'Bank transfer' },
];

export default function Pricing({ plans }: { plans: Plan[] }) {
    const { auth } = usePage<SharedData>().props;
    const { t } = useLocale();
    const quota = auth.quota;

    return (
        <SiteLayout active="pricing">
            <Head title={t('Pricing')} />

            <section className="relative overflow-hidden px-4 pt-14 pb-24 sm:px-6 lg:px-8 lg:pt-20">
                <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_65%)]" />
                <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-300/35 via-sky-300/25 to-transparent blur-3xl" />

                <div className="relative mx-auto flex max-w-2xl animate-fade-up flex-col items-center gap-4 text-center">
                    <span className="eyebrow">{t('Pricing')}</span>
                    <h1 className="font-display text-4xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                        {t('Choose the plan that')} <span className="text-gradient">{t('fits your goals')}</span>
                    </h1>
                    <p className="text-base leading-7 text-slate-500 sm:text-lg">{t('Pay in shekels with local payment methods. No hidden fees, no automatic renewals.')}</p>

                    {quota && !auth.isAdmin && quota.can_create && (
                        <p className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
                            {quota.unlimited ? t('You currently have unlimited CVs.') : t('You currently have {n} CVs left.', { n: quota.remaining })}
                        </p>
                    )}
                </div>

                <div className="relative mt-16">
                    <PricingGrid plans={plans} />
                </div>

                <div className="relative mx-auto mt-16 flex max-w-4xl flex-col items-center gap-4">
                    <p className="text-sm font-semibold text-slate-500">{t('Accepted payment methods')}</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        {methods.map(({ icon: Icon, label }) => (
                            <span key={label} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-soft">
                                <Icon className="size-4 text-brand-600" />
                                {t(label)}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="relative mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-3">
                    {assurances.map(({ icon: Icon, title, body }) => (
                        <div key={title} className="card flex items-start gap-4 p-5">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                                <Icon className="size-5" />
                            </span>
                            <div>
                                <p className="font-semibold text-slate-900">{t(title)}</p>
                                <p className="mt-1 text-sm leading-6 text-slate-500">{t(body)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </SiteLayout>
    );
}
