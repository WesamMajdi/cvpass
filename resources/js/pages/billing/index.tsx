import { planName } from '@/components/billing/pricing-grid';
import { StatusBadge } from '@/components/billing/status-badge';
import { useLocale } from '@/hooks/use-locale';
import SiteLayout from '@/layouts/site-layout';
import { daysUntil, formatDate, formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Order, type Plan, type SharedData, type Subscription } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CalendarClock, CreditCard, FileText, Gift, Infinity as InfinityIcon, Receipt, Sparkles } from 'lucide-react';

interface BillingProps {
    subscriptions: Subscription[];
    orders: Order[];
    plans: Plan[];
}

function SubscriptionRow({ sub }: { sub: Subscription }) {
    const { t, locale } = useLocale();
    const days = daysUntil(sub.ends_at);
    const pct = sub.cv_limit ? Math.min(100, (sub.cvs_used / sub.cv_limit) * 100) : 100;
    const expired = sub.ends_at && days === 0;
    const state = sub.status === 'cancelled' ? 'cancelled' : sub.is_usable ? 'active' : 'expired';

    return (
        <div className={cn('rounded-2xl border p-4 sm:p-5', sub.is_usable ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50/70')}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className={cn('flex size-10 items-center justify-center rounded-xl', sub.is_usable ? 'bg-brand-50 text-brand-600' : 'bg-slate-100 text-slate-400')}>
                        {sub.source === 'purchase' ? <CreditCard className="size-5" /> : <Gift className="size-5" />}
                    </span>
                    <div>
                        <p className="font-semibold text-slate-900">{t(sub.name)}</p>
                        <p className="text-xs text-slate-500">
                            {t('Started {date}', { date: formatDate(sub.starts_at, locale) })}
                            {sub.ends_at && ` · ${expired ? t('Ended {date}', { date: formatDate(sub.ends_at, locale) }) : t('Ends {date}', { date: formatDate(sub.ends_at, locale) })}`}
                        </p>
                    </div>
                </div>
                <StatusBadge status={state} />
            </div>

            <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs font-medium">
                    <span className="text-slate-500">{sub.cv_limit === null ? t('Unlimited CVs') : t('{used} of {limit} CVs used', { used: sub.cvs_used, limit: sub.cv_limit })}</span>
                    {sub.is_usable && days !== null && <span className="text-slate-700">{t('{n} days left', { n: days })}</span>}
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className={cn('h-full rounded-full', sub.cv_limit === null ? 'bg-gradient-to-r from-brand-500 to-violet-brand' : pct >= 100 ? 'bg-slate-300' : 'bg-brand-500')}
                        style={{ width: `${pct}%` }}
                    />
                </div>
            </div>
        </div>
    );
}

export default function BillingIndex({ subscriptions, orders, plans }: BillingProps) {
    const { auth } = usePage<SharedData>().props;
    const { t, isAr, locale } = useLocale();
    const quota = auth.quota;
    const Arrow = isAr ? ArrowLeft : ArrowRight;
    const usable = subscriptions.filter((s) => s.is_usable);
    const history = subscriptions.filter((s) => !s.is_usable);
    const openOrders = orders.filter((o) => o.status === 'pending' || o.status === 'rejected' || o.status === 'review');

    return (
        <SiteLayout active="billing">
            <Head title={t('Billing & plans')} />

            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
                <div>
                    <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">{t('Billing & plans')}</h1>
                    <p className="mt-1 text-slate-500">{t('Manage your plan, see your CV credits and track your orders.')}</p>
                </div>

                {/* Overview */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-brand-950 to-brand-800 p-6 text-white shadow-lift sm:p-8 lg:col-span-2">
                        <div className="pointer-events-none absolute -top-20 -end-20 size-64 rounded-full bg-sky-500/30 blur-3xl" />
                        <div className="relative flex h-full flex-col justify-between gap-6">
                            <div className="flex items-center gap-2 text-sm font-medium text-brand-200">
                                <Sparkles className="size-4" />
                                {t('Your CV credits')}
                            </div>
                            <div>
                                {quota?.unlimited ? (
                                    <div className="flex items-center gap-3">
                                        <InfinityIcon className="size-14" strokeWidth={2.5} />
                                        <span className="font-display text-2xl font-bold">{t('Unlimited CVs')}</span>
                                    </div>
                                ) : (
                                    <p className="flex items-baseline gap-3">
                                        <span className="font-display text-6xl font-extrabold">{quota?.remaining ?? 0}</span>
                                        <span className="text-lg text-slate-300">{t('CVs remaining')}</span>
                                    </p>
                                )}
                                <p className="mt-2 text-sm text-slate-300">
                                    {quota?.can_create
                                        ? quota.ends_at
                                            ? t('{plan} · renews manually on {date}', { plan: t(quota.plan ?? ''), date: formatDate(quota.ends_at, locale) })
                                            : t(quota.plan ?? '')
                                        : t('You have no active plan. Choose one to start creating CVs.')}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {quota?.can_create ? (
                                    <Link href={route('cv.create')} className="btn bg-white text-slate-900 hover:bg-brand-50">
                                        <FileText />
                                        {t('Create a CV')}
                                    </Link>
                                ) : null}
                                <Link href={route('pricing')} className="btn border border-white/20 bg-white/10 text-white hover:bg-white/20">
                                    {quota?.can_create ? t('Add more CVs') : t('Choose a plan')}
                                    <Arrow />
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="card flex flex-col gap-4 p-6">
                        <p className="text-sm font-semibold text-slate-900">{t('Quick upgrade')}</p>
                        {plans.map((plan) => (
                            <button
                                key={plan.id}
                                type="button"
                                onClick={() => router.post(route('orders.store'), { plan_id: plan.id })}
                                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-start transition hover:border-brand-300 hover:bg-brand-50/40"
                            >
                                <span>
                                    <span className="block text-sm font-semibold text-slate-900">{planName(plan, isAr)}</span>
                                    <span className="block text-xs text-slate-500">
                                        {plan.cv_limit === null ? t('Unlimited CVs') : t(plan.cv_limit === 1 ? '{n} CV' : '{n} CVs', { n: plan.cv_limit })}
                                    </span>
                                </span>
                                <span className="font-display text-base font-bold text-brand-700" dir="ltr">
                                    {formatMoney(plan.price, plan.currency, locale)}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {openOrders.length > 0 && (
                    <div className="flex flex-col gap-3">
                        {openOrders.map((order) => (
                            <Link
                                key={order.id}
                                href={route('orders.show', order.id)}
                                className={cn(
                                    'flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition',
                                    order.status === 'review' ? 'border-amber-200 bg-amber-50/60 hover:bg-amber-50' : 'border-brand-200 bg-brand-50/60 hover:bg-brand-50',
                                )}
                            >
                                <span className="flex items-center gap-3">
                                    <CalendarClock className={cn('size-5', order.status === 'review' ? 'text-amber-600' : 'text-brand-600')} />
                                    <span className="text-sm font-medium text-slate-800">
                                        {order.status === 'review'
                                            ? t('Your payment for {plan} is being verified.', { plan: t(order.plan_name) })
                                            : t('Your order for {plan} is waiting for payment.', { plan: t(order.plan_name) })}
                                    </span>
                                </span>
                                <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900">
                                    {order.status === 'review' ? t('View') : t('Complete payment')}
                                    <Arrow className="size-4" />
                                </span>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Subscriptions */}
                <section className="flex flex-col gap-4">
                    <h2 className="font-display text-xl font-bold text-slate-900">{t('Your plans')}</h2>
                    {subscriptions.length === 0 ? (
                        <div className="card flex flex-col items-center gap-3 p-10 text-center">
                            <CreditCard className="size-8 text-slate-300" />
                            <p className="text-sm text-slate-500">{t('You have not purchased a plan yet.')}</p>
                            <Link href={route('pricing')} className="btn btn-primary">
                                {t('See plans')}
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {[...usable, ...history].map((sub) => (
                                <SubscriptionRow key={sub.id} sub={sub} />
                            ))}
                        </div>
                    )}
                </section>

                {/* Orders */}
                <section className="flex flex-col gap-4">
                    <h2 className="font-display text-xl font-bold text-slate-900">{t('Order history')}</h2>
                    {orders.length === 0 ? (
                        <div className="card flex flex-col items-center gap-3 p-10 text-center">
                            <Receipt className="size-8 text-slate-300" />
                            <p className="text-sm text-slate-500">{t('No orders yet.')}</p>
                        </div>
                    ) : (
                        <div className="card overflow-hidden">
                            <div className="scrollbar-thin overflow-x-auto">
                                <table className="w-full min-w-[620px] text-sm">
                                    <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                                        <tr>
                                            <th className="px-5 py-3 text-start">{t('Order')}</th>
                                            <th className="px-5 py-3 text-start">{t('Plan')}</th>
                                            <th className="px-5 py-3 text-start">{t('Date')}</th>
                                            <th className="px-5 py-3 text-start">{t('Amount')}</th>
                                            <th className="px-5 py-3 text-start">{t('Status')}</th>
                                            <th className="px-5 py-3" />
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {orders.map((order) => (
                                            <tr key={order.id} className="hover:bg-slate-50/60">
                                                <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">{order.number}</td>
                                                <td className="px-5 py-3.5 font-medium text-slate-900">{t(order.plan_name)}</td>
                                                <td className="px-5 py-3.5 text-slate-500">{formatDate(order.created_at, locale)}</td>
                                                <td className="px-5 py-3.5 font-semibold text-slate-900" dir="ltr">
                                                    {formatMoney(order.amount, order.currency, locale)}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <StatusBadge status={order.status} />
                                                </td>
                                                <td className="px-5 py-3.5 text-end">
                                                    <Link href={route('orders.show', order.id)} className="font-semibold text-brand-600 hover:text-brand-700">
                                                        {t('Details')}
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </SiteLayout>
    );
}
