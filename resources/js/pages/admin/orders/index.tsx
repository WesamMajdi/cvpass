import { DataTable, EmptyState, FilterTabs, Pagination, Panel, SearchBox, useFilters } from '@/components/admin/ui';
import { StatusBadge } from '@/components/billing/status-badge';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatMoney } from '@/lib/format';
import { type Order, type Paginated } from '@/types';
import { Link } from '@inertiajs/react';

interface Props {
    orders: Paginated<Order>;
    counts: Record<string, number>;
    filters: { status: string; search: string };
}

export default function AdminOrders({ orders, counts, filters }: Props) {
    const { t, locale } = useLocale();
    const apply = useFilters('admin.orders.index', filters);
    const total = Object.values(counts).reduce((a, b) => a + Number(b), 0);

    const tabs = [
        { value: '', label: 'All', count: total },
        { value: 'review', label: 'Under review', count: Number(counts.review ?? 0) },
        { value: 'pending', label: 'Awaiting payment', count: Number(counts.pending ?? 0) },
        { value: 'paid', label: 'Paid', count: Number(counts.paid ?? 0) },
        { value: 'rejected', label: 'Rejected', count: Number(counts.rejected ?? 0) },
        { value: 'cancelled', label: 'Cancelled', count: Number(counts.cancelled ?? 0) },
    ];

    return (
        <AdminLayout title="Orders" description="Every plan purchase, from creation to activation.">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <FilterTabs value={filters.status} options={tabs} onChange={(status) => apply({ status })} />
                <SearchBox value={filters.search} onSearch={(search) => apply({ search })} placeholder="Order number, name or email…" />
            </div>

            <Panel>
                {orders.data.length === 0 ? (
                    <EmptyState message="No orders match these filters." />
                ) : (
                    <DataTable head={['Order', 'Customer', 'Plan', 'Amount', 'Status', 'Date', '']}>
                        {orders.data.map((order) => (
                            <tr key={order.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">{order.number}</td>
                                <td className="px-5 py-3.5">
                                    {order.user && (
                                        <Link href={route('admin.users.show', order.user.id)} className="flex items-center gap-2.5">
                                            <UserAvatar user={order.user} />
                                            <span className="min-w-0">
                                                <span className="block truncate font-medium text-slate-900">{order.user.name}</span>
                                                <span className="block truncate text-xs text-slate-500">{order.user.email}</span>
                                            </span>
                                        </Link>
                                    )}
                                </td>
                                <td className="px-5 py-3.5 font-medium text-slate-800">{t(order.plan_name)}</td>
                                <td className="px-5 py-3.5 font-semibold text-slate-900" dir="ltr">
                                    {formatMoney(order.amount, order.currency, locale)}
                                </td>
                                <td className="px-5 py-3.5">
                                    <StatusBadge status={order.status} />
                                </td>
                                <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">{formatDate(order.created_at, locale)}</td>
                                <td className="px-5 py-3.5 text-end">
                                    <Link href={route('admin.orders.show', order.id)} className="btn btn-secondary btn-sm">
                                        {order.status === 'review' ? t('Review') : t('Open')}
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                )}
                <Pagination data={orders} />
            </Panel>
        </AdminLayout>
    );
}
