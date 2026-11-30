import { useLocale } from '@/hooks/use-locale';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Plan, type SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { Check, Crown, FileText, Infinity as InfinityIcon, LoaderCircle, Rocket } from 'lucide-react';
import { useState } from 'react';

const planIcons = [FileText, Rocket, Crown];

export function planName(plan: Pick<Plan, 'name' | 'name_ar'>, isAr: boolean) {
    return isAr ? plan.name_ar || plan.name : plan.name;
}

/** "per month", "one-time", "per 90 days"… */
export function usePlanPeriod() {
    const { t } = useLocale();
    return (plan: Pick<Plan, 'duration_days'>) => {
        if (!plan.duration_days) return t('one-time payment');
        if (plan.duration_days === 30 || plan.duration_days === 31) return t('per month');
        if (plan.duration_days === 45) return t('for a month and a half');
        if (plan.duration_days === 365) return t('per year');
        return t('for {n} days', { n: plan.duration_days });
    };
}

export function PlanCard({ plan, index }: { plan: Plan; index: number }) {
    const { auth } = usePage<SharedData>().props;
    const { t, isAr, locale } = useLocale();
    const period = usePlanPeriod();
    const [busy, setBusy] = useState(false);
    const Icon = planIcons[index % planIcons.length];
    const features = (isAr ? plan.features_ar : plan.features) ?? [];
    const popular = plan.is_popular;

    const choose = () => {
        if (!auth.user) {
            router.visit(route('register'));
            return;
        }
        setBusy(true);
        router.post(route('orders.store'), { plan_id: plan.id }, { onFinish: () => setBusy(false) });
    };

    return (
        <div
            className={cn(
                'group relative flex flex-col rounded-3xl p-[1.5px] transition duration-300 hover:-translate-y-1',
                popular ? 'bg-gradient-to-b from-brand-500 via-violet-brand to-cyan-500 shadow-lift' : 'bg-slate-200/80 hover:shadow-card',
            )}
        >
            {popular && (
                <span className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 py-1 text-xs font-bold whitespace-nowrap text-white shadow-md">
                    {t('Most popular')}
                </span>
            )}
            <div className={cn('flex h-full flex-col rounded-[calc(1.5rem-1.5px)] p-6 sm:p-7', popular ? 'bg-slate-950 text-white' : 'bg-white')}>
                <div className="flex items-center gap-3">
                    <span
                        className={cn(
                            'flex size-11 items-center justify-center rounded-2xl',
                            popular ? 'bg-white/10 text-white ring-1 ring-white/15' : 'bg-brand-50 text-brand-600 ring-1 ring-brand-100',
                        )}
                    >
                        <Icon className="size-5" />
                    </span>
                    <div>
                        <h3 className={cn('font-display text-lg font-bold', popular ? 'text-white' : 'text-slate-900')}>{planName(plan, isAr)}</h3>
                        <p className={cn('text-xs font-medium', popular ? 'text-brand-200' : 'text-brand-600')}>
                            {plan.cv_limit === null ? t('Unlimited CVs') : t(plan.cv_limit === 1 ? '{n} CV' : '{n} CVs', { n: plan.cv_limit })}
                        </p>
                    </div>
                </div>

                <p className={cn('mt-4 min-h-[48px] text-sm leading-6', popular ? 'text-slate-300' : 'text-slate-500')}>
                    {isAr ? plan.description_ar || plan.description : plan.description}
                </p>

                <div className="mt-5 flex items-end gap-2">
                    <span className={cn('font-display text-5xl font-extrabold tracking-tight', popular ? 'text-white' : 'text-slate-900')} dir="ltr">
                        {formatMoney(plan.price, plan.currency, locale)}
                    </span>
                </div>
                <p className={cn('mt-1 text-sm', popular ? 'text-slate-400' : 'text-slate-500')}>{period(plan)}</p>

                <button
                    type="button"
                    onClick={choose}
                    disabled={busy}
                    className={cn('btn btn-lg mt-6 w-full', popular ? 'btn-gradient' : 'btn-primary')}
                >
                    {busy && <LoaderCircle className="animate-spin" />}
                    {t('Choose {plan}', { plan: planName(plan, isAr) })}
                </button>

                <ul className="mt-7 flex flex-col gap-3 border-t pt-6 text-sm" style={{ borderColor: popular ? 'rgba(255,255,255,0.1)' : undefined }}>
                    {features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3">
                            <span
                                className={cn(
                                    'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full',
                                    popular ? 'bg-emerald-400/15 text-emerald-300' : 'bg-emerald-50 text-emerald-600',
                                )}
                            >
                                {feature.toLowerCase().includes('unlimited') || feature.includes('بلا حدود') ? (
                                    <InfinityIcon className="size-3" />
                                ) : (
                                    <Check className="size-3" strokeWidth={3} />
                                )}
                            </span>
                            <span className={popular ? 'text-slate-200' : 'text-slate-600'}>{feature}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export function PricingGrid({ plans }: { plans: Plan[] }) {
    return (
        <div className={cn('mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-6 md:gap-5 lg:gap-7', plans.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 md:max-w-4xl')}>
            {plans.map((plan, i) => (
                <PlanCard key={plan.id} plan={plan} index={i} />
            ))}
        </div>
    );
}
