import { DataTable, EmptyState, Panel, StatCard } from '@/components/admin/ui';
import { useLocale } from '@/hooks/use-locale';
import UserLayout from '@/layouts/user-layout';
import { formatDate, formatMoney, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { CircleDollarSign, Clock, HandCoins, LifeBuoy, MessageCircle, Receipt, UserPlus } from 'lucide-react';
import { useState } from 'react';

type IssueType = 'payment_waiting' | 'payment_refused' | 'order_unpaid' | 'no_plan';

interface Issue {
    type: IssueType;
    user: { id: number; name: string; email: string } | null;
    phone: string | null;
    at: string;
    order?: string | null;
    plan?: string | null;
    amount?: number;
    method?: string;
    reason?: string | null;
    late?: boolean;
}

interface Props {
    month: string;
    sharePercent: number;
    stats: { revenue: number; share: number; orders: number; new_users: number; waiting: number };
    byPlan: { plan: string; orders: number; revenue: number }[];
    byMethod: { method: string; orders: number; revenue: number }[];
    history: { month: string; orders: number; revenue: number; share: number }[];
    issues: Issue[];
}

const ISSUE_LABEL: Record<IssueType, string> = {
    payment_waiting: 'Payment waiting for review',
    payment_refused: 'Payment refused',
    order_unpaid: 'Chose a plan but did not pay',
    no_plan: 'Signed up without a plan',
};

const ISSUE_TINT: Record<IssueType, string> = {
    payment_waiting: 'bg-amber-50 text-amber-700',
    payment_refused: 'bg-rose-50 text-rose-700',
    order_unpaid: 'bg-sky-50 text-sky-700',
    no_plan: 'bg-slate-100 text-slate-600',
};

const METHOD_LABEL: Record<string, string> = { jawwal_pay: 'Jawwal Pay', palpay: 'PalPay', bank: 'Bank of Palestine', cash: 'Cash / In person', other: 'Other' };

/** 059xxxxxxx → 97059xxxxxxx for a WhatsApp link (Palestine). */
function whatsappLink(phone: string | null) {
    const digits = (phone ?? '').replace(/\D/g, '');
    if (!digits) return null;
    const intl = digits.startsWith('0') ? `970${digits.slice(1)}` : digits;
    return `https://wa.me/${intl}`;
}

/** Translate the stored reason of a refused payment into something readable. */
function useReason() {
    const { t } = useLocale();
    return (reason?: string | null) => {
        if (!reason) return '';
        if (/balance/i.test(reason)) return t('Not enough Jawwal Pay balance');
        if (/unreachable/i.test(reason)) return t('Jawwal Pay was not responding');
        if (/cancelled by the customer/i.test(reason)) return t('Customer cancelled the Jawwal Pay payment');
        if (/cancelled|wrong_otp/i.test(reason)) return t('Wrong SMS code too many times');
        if (/^Jawwal Pay: rejected/i.test(reason)) return t('Jawwal Pay declined the payment');
        return reason;
    };
}

export default function PartnerDashboard({ month, sharePercent, stats, byPlan, byMethod, history, issues }: Props) {
    const { t, locale } = useLocale();
    const money = (v: number) => formatMoney(v, 'ILS', locale);
    const reasonText = useReason();
    const [filter, setFilter] = useState<IssueType | 'all'>('all');

    const monthLabel = (ym: string) => new Date(`${ym}-01T00:00:00`).toLocaleDateString(locale === 'ar' ? 'ar' : 'en', { month: 'long', year: 'numeric' });
    const shown = filter === 'all' ? issues : issues.filter((i) => i.type === filter);
    const counts = issues.reduce<Record<string, number>>((acc, i) => ({ ...acc, [i.type]: (acc[i.type] ?? 0) + 1 }), {});

    return (
        <UserLayout
            title="Partner dashboard"
            description={t('Sales, your {p}% share and customers who need a follow-up.', { p: sharePercent })}
            actions={
                <select
                    className="field h-10 w-auto py-0"
                    value={month}
                    onChange={(e) => router.get(route('partner.dashboard'), { month: e.target.value }, { preserveScroll: true })}
                    aria-label={t('Month')}
                >
                    {history.map((h) => (
                        <option key={h.month} value={h.month}>
                            {monthLabel(h.month)}
                        </option>
                    ))}
                </select>
            }
        >
            <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label="Sales this month" value={money(stats.revenue)} hint={monthLabel(month)} icon={CircleDollarSign} />
                    <StatCard
                        label="Your share"
                        value={money(stats.share)}
                        hint={t('{p}% of the sales', { p: sharePercent })}
                        icon={HandCoins}
                        tint="bg-emerald-50 text-emerald-600"
                    />
                    <StatCard label="Paid subscriptions" value={formatNumber(stats.orders, locale)} icon={Receipt} tint="bg-violet-50 text-violet-600" />
                    <StatCard label="New sign-ups" value={formatNumber(stats.new_users, locale)} icon={UserPlus} tint="bg-sky-50 text-sky-600" />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Panel title="Sales by plan">
                        {byPlan.length === 0 ? (
                            <EmptyState message="No sales this month yet." />
                        ) : (
                            <DataTable head={['Plan', 'Subscriptions', 'Sales']} minWidth={360}>
                                {byPlan.map((p) => (
                                    <tr key={p.plan}>
                                        <td className="px-5 py-3 font-semibold text-slate-900">{t(p.plan)}</td>
                                        <td className="px-5 py-3">{formatNumber(p.orders, locale)}</td>
                                        <td className="px-5 py-3 font-semibold" dir="ltr">
                                            {money(p.revenue)}
                                        </td>
                                    </tr>
                                ))}
                            </DataTable>
                        )}
                    </Panel>
                    <Panel title="Sales by payment method">
                        {byMethod.length === 0 ? (
                            <EmptyState message="No sales this month yet." />
                        ) : (
                            <DataTable head={['Method', 'Subscriptions', 'Sales']} minWidth={360}>
                                {byMethod.map((m) => (
                                    <tr key={m.method}>
                                        <td className="px-5 py-3 font-semibold text-slate-900">{t(METHOD_LABEL[m.method] ?? m.method)}</td>
                                        <td className="px-5 py-3">{formatNumber(m.orders, locale)}</td>
                                        <td className="px-5 py-3 font-semibold" dir="ltr">
                                            {money(m.revenue)}
                                        </td>
                                    </tr>
                                ))}
                            </DataTable>
                        )}
                    </Panel>
                </div>

                <Panel title="Monthly settlement">
                    <DataTable head={['Month', 'Subscriptions', 'Sales', 'Your share']} minWidth={480}>
                        {history.map((h) => (
                            <tr key={h.month} className={cn(h.month === month && 'bg-brand-50/50')}>
                                <td className="px-5 py-3 font-semibold text-slate-900">{monthLabel(h.month)}</td>
                                <td className="px-5 py-3">{formatNumber(h.orders, locale)}</td>
                                <td className="px-5 py-3" dir="ltr">
                                    {money(h.revenue)}
                                </td>
                                <td className="px-5 py-3 font-semibold text-emerald-700" dir="ltr">
                                    {money(h.share)}
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                </Panel>

                <Panel
                    title="Customers who need help"
                    action={
                        <div className="flex flex-wrap gap-1.5">
                            {(['all', 'payment_waiting', 'payment_refused', 'order_unpaid', 'no_plan'] as const).map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setFilter(key)}
                                    className={cn(
                                        'rounded-full px-3 py-1 text-xs font-semibold transition',
                                        filter === key ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                                    )}
                                >
                                    {t(key === 'all' ? 'All' : ISSUE_LABEL[key])} ({key === 'all' ? issues.length : (counts[key] ?? 0)})
                                </button>
                            ))}
                        </div>
                    }
                >
                    {shown.length === 0 ? (
                        <EmptyState message="No customer has a problem right now." icon={LifeBuoy} />
                    ) : (
                        <DataTable head={['Customer', 'Problem', 'Details', 'Date', '']} minWidth={820}>
                            {shown.map((issue, i) => {
                                const wa = whatsappLink(issue.phone);
                                return (
                                    <tr key={`${issue.type}-${issue.order ?? issue.user?.id}-${i}`}>
                                        <td className="px-5 py-3">
                                            <p className="font-semibold text-slate-900">{issue.user?.name ?? '—'}</p>
                                            <p className="text-xs text-slate-500" dir="ltr">
                                                {issue.user?.email}
                                            </p>
                                            {issue.phone && (
                                                <p className="font-mono text-xs text-slate-500" dir="ltr">
                                                    {issue.phone}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', ISSUE_TINT[issue.type])}>
                                                {issue.late && <Clock className="size-3" />}
                                                {t(ISSUE_LABEL[issue.type])}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-xs text-slate-600">
                                            {issue.plan && (
                                                <p>
                                                    {t(issue.plan)}
                                                    {issue.amount !== undefined && (
                                                        <span dir="ltr"> · {money(issue.amount)}</span>
                                                    )}
                                                    {issue.method && <span> · {t(METHOD_LABEL[issue.method] ?? issue.method)}</span>}
                                                </p>
                                            )}
                                            {issue.order && (
                                                <p className="font-mono text-slate-400" dir="ltr">
                                                    {issue.order}
                                                </p>
                                            )}
                                            {issue.reason && <p className="mt-0.5 text-rose-600">{reasonText(issue.reason)}</p>}
                                            {issue.late && <p className="mt-0.5 text-amber-700">{t('Waiting more than a day')}</p>}
                                        </td>
                                        <td className="px-5 py-3 text-xs whitespace-nowrap text-slate-500">{formatDate(issue.at, locale, true)}</td>
                                        <td className="px-5 py-3 text-end">
                                            {wa && (
                                                <a href={wa} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                                                    <MessageCircle className="text-emerald-600" />
                                                    {t('WhatsApp')}
                                                </a>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </DataTable>
                    )}
                </Panel>
            </div>
        </UserLayout>
    );
}
