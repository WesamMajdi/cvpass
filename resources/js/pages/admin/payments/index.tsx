import { DataTable, EmptyState, FilterTabs, Pagination, Panel, SearchBox, StatCard, useFilters } from '@/components/admin/ui';
import { StatusBadge } from '@/components/billing/status-badge';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatMoney } from '@/lib/format';
import { type Paginated, type Payment, type PaymentMethod } from '@/types';
import { Link, router } from '@inertiajs/react';
import { Check, CircleDollarSign, Clock, ExternalLink, XCircle } from 'lucide-react';

interface Props {
    payments: Paginated<Payment>;
    counts: Record<string, number>;
    totals: { approved: number; pending: number };
    methods: PaymentMethod[];
    filters: { status: string; search: string };
}

export default function AdminPayments({ payments, counts, totals, methods, filters }: Props) {
    const { t, isAr, locale } = useLocale();
    const apply = useFilters('admin.payments.index', filters);
    const methodName = (key: string) => {
        const m = methods.find((x) => x.key === key);
        return m ? (isAr ? m.name_ar : m.name) : key;
    };

    const approve = (payment: Payment) => {
        if (confirm(t('Approve this payment and activate the plan?'))) router.post(route('admin.payments.approve', payment.id), {}, { preserveScroll: true });
    };

    const tabs = [
        { value: '', label: 'All' },
        { value: 'pending', label: 'Pending review', count: Number(counts.pending ?? 0) },
        { value: 'approved', label: 'Approved', count: Number(counts.approved ?? 0) },
        { value: 'rejected', label: 'Rejected', count: Number(counts.rejected ?? 0) },
    ];

    return (
        <AdminLayout title="Payments" description="Verify transfers submitted by customers and activate their plans.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard label="Collected" value={<span dir="ltr">{formatMoney(totals.approved, 'ILS', locale)}</span>} icon={CircleDollarSign} tint="bg-emerald-50 text-emerald-600" />
                <StatCard label="Waiting for review" value={<span dir="ltr">{formatMoney(totals.pending, 'ILS', locale)}</span>} icon={Clock} tint="bg-amber-50 text-amber-600" />
                <StatCard label="Rejected payments" value={Number(counts.rejected ?? 0)} icon={XCircle} tint="bg-rose-50 text-rose-600" />
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <FilterTabs value={filters.status} options={tabs} onChange={(status) => apply({ status })} />
                <SearchBox value={filters.search} onSearch={(search) => apply({ search })} placeholder="Reference, name, phone…" />
            </div>

            <Panel>
                {payments.data.length === 0 ? (
                    <EmptyState message="No payments match these filters." />
                ) : (
                    <DataTable head={['Customer', 'Order', 'Method', 'Reference', 'Amount', 'Status', 'Date', '']} minWidth={980}>
                        {payments.data.map((payment) => (
                            <tr key={payment.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3.5">
                                    {payment.user && (
                                        <div className="flex items-center gap-2.5">
                                            <UserAvatar user={payment.user} />
                                            <span className="min-w-0">
                                                <span className="block truncate font-medium text-slate-900">{payment.payer_name || payment.user.name}</span>
                                                <span className="block truncate text-xs text-slate-500" dir="ltr">
                                                    {payment.payer_phone}
                                                </span>
                                            </span>
                                        </div>
                                    )}
                                </td>
                                <td className="px-5 py-3.5">
                                    <Link href={route('admin.orders.show', payment.order_id)} className="font-mono text-xs font-semibold text-brand-600 hover:underline">
                                        {payment.order?.number}
                                    </Link>
                                    <p className="text-xs text-slate-500">{t(payment.order?.plan_name ?? '')}</p>
                                </td>
                                <td className="px-5 py-3.5 text-slate-700">{methodName(payment.method)}</td>
                                <td className="max-w-[160px] truncate px-5 py-3.5 font-mono text-xs text-slate-700">{payment.reference}</td>
                                <td className="px-5 py-3.5 font-semibold text-slate-900" dir="ltr">
                                    {formatMoney(payment.amount, payment.currency, locale)}
                                </td>
                                <td className="px-5 py-3.5">
                                    <StatusBadge status={payment.status} kind="payment" />
                                </td>
                                <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">{formatDate(payment.created_at, locale, true)}</td>
                                <td className="px-5 py-3.5">
                                    <div className="flex justify-end gap-1.5">
                                        {payment.has_receipt && (
                                            <a href={route('payments.receipt', payment.id)} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" aria-label={t('View receipt')}>
                                                <ExternalLink />
                                            </a>
                                        )}
                                        {payment.status === 'pending' && (
                                            <button type="button" onClick={() => approve(payment)} className="btn btn-success btn-sm">
                                                <Check />
                                                {t('Approve')}
                                            </button>
                                        )}
                                        <Link href={route('admin.orders.show', payment.order_id)} className="btn btn-secondary btn-sm">
                                            {t('Open')}
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                )}
                <Pagination data={payments} />
            </Panel>
        </AdminLayout>
    );
}
