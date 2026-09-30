import { EmptyState, Panel, StatCard } from '@/components/admin/ui';
import { RevenueChart } from '@/components/admin/revenue-chart';
import { StatusBadge } from '@/components/billing/status-badge';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatMoney, formatNumber } from '@/lib/format';
import { type Order, type Payment, type User } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, BadgeCheck, CircleDollarSign, Clock, FileText, Users, Wallet } from 'lucide-react';

interface Props {
    stats: {
        revenue_total: number;
        revenue_month: number;
        revenue_change: number | null;
        orders_review: number;
        orders_pending: number;
        orders_paid_month: number;
        users_total: number;
        users_month: number;
        cvs_total: number;
        cvs_month: number;
        active_subscriptions: number;
    };
    series: { date: string; total: number; orders: number }[];
    plans: { id: number; name: string; name_ar: string; orders: number; revenue: number }[];
    pendingPayments: Payment[];
    recentOrders: Order[];
    recentUsers: User[];
}

export default function AdminDashboard({ stats, series, plans, pendingPayments, recentOrders, recentUsers }: Props) {
    const { t, isAr, locale } = useLocale();
    const Arrow = isAr ? ArrowLeft : ArrowRight;
    const maxPlanRevenue = Math.max(...plans.map((p) => p.revenue), 1);
    const monthTotal = series.reduce((sum, d) => sum + d.total, 0);

    const seeAll = (href: string) => (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            {t('View all')}
            <Arrow className="size-4" />
        </Link>
    );

    return (
        <AdminLayout title="Overview">
            {stats.orders_review > 0 && (
                <Link
                    href={route('admin.payments.index', { status: 'pending' })}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 transition hover:shadow-card"
                >
                    <span className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-amber-400 text-amber-950">
                            <Clock className="size-5" />
                        </span>
                        <span className="text-sm font-semibold text-amber-900">{t('{n} payments are waiting for your review', { n: stats.orders_review })}</span>
                    </span>
                    <Arrow className="size-5 text-amber-700" />
                </Link>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Revenue this month"
                    value={<span dir="ltr">{formatMoney(stats.revenue_month, 'ILS', locale)}</span>}
                    trend={stats.revenue_change}
                    hint={t('vs last month')}
                    icon={CircleDollarSign}
                    tint="bg-emerald-50 text-emerald-600"
                />
                <StatCard
                    label="Total revenue"
                    value={<span dir="ltr">{formatMoney(stats.revenue_total, 'ILS', locale)}</span>}
                    hint={t('{n} paid orders this month', { n: stats.orders_paid_month })}
                    icon={Wallet}
                />
                <StatCard
                    label="Users"
                    value={formatNumber(stats.users_total, locale)}
                    hint={t('+{n} this month', { n: stats.users_month })}
                    icon={Users}
                    tint="bg-sky-50 text-sky-600"
                />
                <StatCard
                    label="CVs created"
                    value={formatNumber(stats.cvs_total, locale)}
                    hint={t('+{n} this month · {s} active plans', { n: stats.cvs_month, s: stats.active_subscriptions })}
                    icon={FileText}
                    tint="bg-sky-50 text-sky-600"
                />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Panel
                    title="Revenue — last 30 days"
                    className="xl:col-span-2"
                    bodyClassName="p-5"
                    action={
                        <span className="font-display text-lg font-bold text-slate-900" dir="ltr">
                            {formatMoney(monthTotal, 'ILS', locale)}
                        </span>
                    }
                >
                    <RevenueChart data={series} />
                </Panel>

                <Panel title="Sales by plan" bodyClassName="flex flex-col gap-5 p-5">
                    {plans.map((plan) => (
                        <div key={plan.id}>
                            <div className="mb-2 flex items-baseline justify-between gap-2 text-sm">
                                <span className="font-semibold text-slate-800">{isAr ? plan.name_ar : plan.name}</span>
                                <span className="text-slate-500">
                                    <span className="font-semibold text-slate-900" dir="ltr">
                                        {formatMoney(plan.revenue, 'ILS', locale)}
                                    </span>{' '}
                                    · {t('{n} orders', { n: plan.orders })}
                                </span>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                <div className="h-full rounded-full bg-brand-500" style={{ width: `${(plan.revenue / maxPlanRevenue) * 100}%` }} />
                            </div>
                        </div>
                    ))}
                    <div className="mt-auto grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-center">
                        <div className="rounded-xl bg-slate-50 p-3">
                            <p className="font-display text-xl font-bold text-slate-900">{stats.orders_pending}</p>
                            <p className="text-xs text-slate-500">{t('Awaiting payment')}</p>
                        </div>
                        <div className="rounded-xl bg-amber-50 p-3">
                            <p className="font-display text-xl font-bold text-amber-700">{stats.orders_review}</p>
                            <p className="text-xs text-amber-700/80">{t('Under review')}</p>
                        </div>
                    </div>
                </Panel>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Panel title="Payments to review" action={seeAll(route('admin.payments.index', { status: 'pending' }))} className="xl:col-span-2">
                    {pendingPayments.length === 0 ? (
                        <EmptyState message="All caught up — no payments to review." icon={BadgeCheck} />
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {pendingPayments.map((payment) => (
                                <li key={payment.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                                    {payment.user && <UserAvatar user={payment.user} className="size-9" />}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-900">{payment.user?.name}</p>
                                        <p className="truncate text-xs text-slate-500">
                                            {t(payment.order?.plan_name ?? '')} · <span className="font-mono">{payment.reference}</span>
                                        </p>
                                    </div>
                                    <span className="font-semibold text-slate-900" dir="ltr">
                                        {formatMoney(payment.amount, payment.currency, locale)}
                                    </span>
                                    <Link href={route('admin.orders.show', payment.order_id)} className="btn btn-primary btn-sm">
                                        {t('Review')}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel title="New users" action={seeAll(route('admin.users.index'))}>
                    <ul className="divide-y divide-slate-100">
                        {recentUsers.map((user) => (
                            <li key={user.id}>
                                <Link href={route('admin.users.show', user.id)} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                                    <UserAvatar user={user} className="size-9" />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                                        <p className="truncate text-xs text-slate-500">{user.email}</p>
                                    </div>
                                    <span className="text-xs whitespace-nowrap text-slate-400">{formatDate(user.created_at, locale)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>

            <Panel title="Recent orders" action={seeAll(route('admin.orders.index'))}>
                {recentOrders.length === 0 ? (
                    <EmptyState message="No orders yet." />
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {recentOrders.map((order) => (
                            <li key={order.id}>
                                <Link href={route('admin.orders.show', order.id)} className="flex flex-wrap items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                                    {order.user && <UserAvatar user={order.user} className="size-9" />}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-900">{order.user?.name}</p>
                                        <p className="truncate text-xs text-slate-500">
                                            <span className="font-mono">{order.number}</span> · {t(order.plan_name)}
                                        </p>
                                    </div>
                                    <span className="text-sm font-semibold text-slate-900" dir="ltr">
                                        {formatMoney(order.amount, order.currency, locale)}
                                    </span>
                                    <StatusBadge status={order.status} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        </AdminLayout>
    );
}
