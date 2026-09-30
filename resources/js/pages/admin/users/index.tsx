import { DataTable, EmptyState, FilterTabs, Pagination, Panel, SearchBox, useFilters } from '@/components/admin/ui';
import { StatusBadge } from '@/components/billing/status-badge';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatMoney } from '@/lib/format';
import { type Paginated, type User } from '@/types';
import { Link } from '@inertiajs/react';

type Row = User & { cvs_count: number; orders_count: number; spent: number | null };

interface Props {
    users: Paginated<Row>;
    filters: { search: string; role: string; status: string };
    totals: { all: number; admins: number; blocked: number };
}

export default function AdminUsers({ users, filters, totals }: Props) {
    const { t, locale } = useLocale();
    const apply = useFilters('admin.users.index', filters);
    const tab = filters.role === 'admin' ? 'admin' : filters.status === 'blocked' ? 'blocked' : '';

    return (
        <AdminLayout title="Users" description="Everyone who signed up — their CVs, spending and access.">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <FilterTabs
                    value={tab}
                    options={[
                        { value: '', label: 'All', count: totals.all },
                        { value: 'admin', label: 'Admins', count: totals.admins },
                        { value: 'blocked', label: 'Blocked', count: totals.blocked },
                    ]}
                    onChange={(v) => apply({ role: v === 'admin' ? 'admin' : '', status: v === 'blocked' ? 'blocked' : '' })}
                />
                <SearchBox value={filters.search} onSearch={(search) => apply({ search })} placeholder="Name, email or phone…" />
            </div>

            <Panel>
                {users.data.length === 0 ? (
                    <EmptyState message="No users match these filters." />
                ) : (
                    <DataTable head={['User', 'Role', 'CVs', 'Orders', 'Spent', 'Joined', '']}>
                        {users.data.map((user) => (
                            <tr key={user.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3.5">
                                    <Link href={route('admin.users.show', user.id)} className="flex items-center gap-2.5">
                                        <UserAvatar user={user} className="size-9" />
                                        <span className="min-w-0">
                                            <span className="block truncate font-semibold text-slate-900">{user.name}</span>
                                            <span className="block truncate text-xs text-slate-500">{user.email}</span>
                                        </span>
                                    </Link>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex flex-wrap gap-1">
                                        {user.role === 'admin' ? <StatusBadge status="admin" /> : <span className="text-slate-500">{t('User')}</span>}
                                        {!user.is_active && <StatusBadge status="blocked" />}
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 font-medium text-slate-800">{user.cvs_count}</td>
                                <td className="px-5 py-3.5 font-medium text-slate-800">{user.orders_count}</td>
                                <td className="px-5 py-3.5 font-semibold text-slate-900" dir="ltr">
                                    {formatMoney(user.spent ?? 0, 'ILS', locale)}
                                </td>
                                <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">{formatDate(user.created_at, locale)}</td>
                                <td className="px-5 py-3.5 text-end">
                                    <Link href={route('admin.users.show', user.id)} className="btn btn-secondary btn-sm">
                                        {t('Manage')}
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                )}
                <Pagination data={users} />
            </Panel>
        </AdminLayout>
    );
}
