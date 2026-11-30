import { EmptyState, Panel } from '@/components/admin/ui';
import { StatusBadge } from '@/components/billing/status-badge';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Order, type Plan, type Quota, type SharedData, type Subscription, type User } from '@/types';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Ban, Eye, Gift, HandCoins, Infinity as InfinityIcon, ShieldCheck, ShieldOff, Trash2, UserCheck } from 'lucide-react';
import { useState } from 'react';

interface Props {
    user: User & { cvs_count: number };
    quota: Quota;
    subscriptions: Subscription[];
    orders: Order[];
    cvs: { id: number; title: string; template: string; is_published: boolean; updated_at: string; personal_info?: { full_name: string; job_title: string } | null }[];
    plans: Pick<Plan, 'id' | 'name' | 'name_ar' | 'price' | 'cv_limit' | 'duration_days'>[];
}

export default function AdminUserShow({ user, quota, subscriptions, orders, cvs, plans }: Props) {
    const { auth } = usePage<SharedData>().props;
    const { t, isAr, locale } = useLocale();
    const Back = isAr ? ArrowRight : ArrowLeft;
    const isSelf = auth.user.id === user.id;
    const [grantMode, setGrantMode] = useState<'plan' | 'credits'>('plan');

    const profile = useForm({ name: user.name, email: user.email, phone: (user.phone as string) ?? '' });
    const grant = useForm<{ plan_id: string; credits: string }>({ plan_id: String(plans[0]?.id ?? ''), credits: '1' });

    const update = (data: Record<string, unknown>, message: string) => {
        if (confirm(t(message))) router.patch(route('admin.users.update', user.id), data as never, { preserveScroll: true });
    };

    return (
        <AdminLayout title="User details">
            <Link href={route('admin.users.index')} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-600">
                <Back className="size-4" />
                {t('All users')}
            </Link>

            {/* Header */}
            <div className="card flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                    <UserAvatar user={user} className="size-16 text-lg" />
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="truncate font-display text-2xl font-bold text-slate-900">{user.name}</h1>
                            {user.role === 'admin' && <StatusBadge status="admin" />}
                            {user.role === 'marketer' && (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">{t('Marketer')}</span>
                            )}
                            {!user.is_active && <StatusBadge status="blocked" />}
                        </div>
                        <p className="truncate text-sm text-slate-500">
                            {user.email} · {t('Joined {date}', { date: formatDate(user.created_at, locale) })}
                        </p>
                        {user.last_seen_at && <p className="text-xs text-slate-400">{t('Last active {date}', { date: formatDate(user.last_seen_at, locale, true) })}</p>}
                    </div>
                </div>
                {!isSelf && (
                    <div className="flex flex-wrap gap-2">
                        {user.role !== 'admin' &&
                            (user.role === 'marketer' ? (
                                <button type="button" className="btn btn-secondary" onClick={() => update({ role: 'user' }, 'Remove the partner dashboard from this user?')}>
                                    <HandCoins />
                                    {t('Remove marketer')}
                                </button>
                            ) : (
                                <button type="button" className="btn btn-secondary" onClick={() => update({ role: 'marketer' }, 'Make this user a marketer? They will see sales, the partner share and customers who need help.')}>
                                    <HandCoins />
                                    {t('Make marketer')}
                                </button>
                            ))}
                        {user.role === 'admin' ? (
                            <button type="button" className="btn btn-secondary" onClick={() => update({ role: 'user' }, 'Remove admin access from this user?')}>
                                <ShieldOff />
                                {t('Remove admin')}
                            </button>
                        ) : (
                            <button type="button" className="btn btn-secondary" onClick={() => update({ role: 'admin' }, 'Give this user full admin access?')}>
                                <ShieldCheck />
                                {t('Make admin')}
                            </button>
                        )}
                        {user.is_active ? (
                            <button type="button" className="btn btn-secondary text-rose-600" onClick={() => update({ is_active: false }, 'Block this user? They will be signed out immediately.')}>
                                <Ban />
                                {t('Block')}
                            </button>
                        ) : (
                            <button type="button" className="btn btn-success" onClick={() => update({ is_active: true }, 'Unblock this user?')}>
                                <UserCheck />
                                {t('Unblock')}
                            </button>
                        )}
                        <button
                            type="button"
                            className="btn btn-ghost text-rose-600 hover:bg-rose-50"
                            onClick={() => confirm(t('Delete this user and all of their CVs permanently?')) && router.delete(route('admin.users.destroy', user.id))}
                        >
                            <Trash2 />
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Access */}
                <Panel title="CV access" bodyClassName="flex flex-col gap-5 p-5">
                    <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-brand-900 p-5 text-white">
                        <p className="text-xs text-brand-200">{quota.plan ? t(quota.plan) : t('No active plan')}</p>
                        {quota.unlimited ? (
                            <p className="mt-2 flex items-center gap-2 font-display text-2xl font-bold">
                                <InfinityIcon className="size-7" /> {t('Unlimited CVs')}
                            </p>
                        ) : (
                            <p className="mt-2 font-display text-3xl font-extrabold">
                                {quota.remaining} <span className="text-sm font-medium text-slate-300">{t('CVs remaining')}</span>
                            </p>
                        )}
                        {quota.ends_at && <p className="mt-1 text-xs text-slate-300">{t('Until {date}', { date: formatDate(quota.ends_at, locale) })}</p>}
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            const payload = grantMode === 'plan' ? { plan_id: grant.data.plan_id, credits: '' } : { plan_id: '', credits: grant.data.credits };
                            grant.transform(() => payload);
                            grant.post(route('admin.users.grant', user.id), { preserveScroll: true });
                        }}
                        className="flex flex-col gap-3"
                    >
                        <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <Gift className="size-4 text-brand-600" />
                            {t('Grant access for free')}
                        </p>
                        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
                            {(['plan', 'credits'] as const).map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setGrantMode(mode)}
                                    className={cn('flex-1 rounded-lg py-1.5 text-sm font-semibold', grantMode === mode ? 'bg-white text-brand-700 shadow-soft' : 'text-slate-500')}
                                >
                                    {t(mode === 'plan' ? 'A plan' : 'CV credits')}
                                </button>
                            ))}
                        </div>
                        {grantMode === 'plan' ? (
                            <select className="field" value={grant.data.plan_id} onChange={(e) => grant.setData('plan_id', e.target.value)}>
                                {plans.map((plan) => (
                                    <option key={plan.id} value={plan.id}>
                                        {isAr ? plan.name_ar : plan.name} — {formatMoney(plan.price, 'ILS', locale)}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input type="number" min={1} max={1000} className="field" value={grant.data.credits} onChange={(e) => grant.setData('credits', e.target.value)} />
                        )}
                        <button type="submit" disabled={grant.processing} className="btn btn-primary">
                            {t('Grant')}
                        </button>
                    </form>
                </Panel>

                {/* Profile */}
                <Panel title="Profile" className="lg:col-span-2" bodyClassName="p-5">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            profile.patch(route('admin.users.update', user.id), { preserveScroll: true });
                        }}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                        <div>
                            <label className="field-label">{t('Full name')}</label>
                            <input className="field" value={profile.data.name} onChange={(e) => profile.setData('name', e.target.value)} />
                            {profile.errors.name && <p className="mt-1 text-sm text-rose-600">{profile.errors.name}</p>}
                        </div>
                        <div>
                            <label className="field-label">{t('Email address')}</label>
                            <input className="field" dir="ltr" value={profile.data.email} onChange={(e) => profile.setData('email', e.target.value)} />
                            {profile.errors.email && <p className="mt-1 text-sm text-rose-600">{profile.errors.email}</p>}
                        </div>
                        <div>
                            <label className="field-label">{t('Phone number')}</label>
                            <input className="field" dir="ltr" value={profile.data.phone} onChange={(e) => profile.setData('phone', e.target.value)} />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" disabled={profile.processing} className="btn btn-primary">
                                {t('Save changes')}
                            </button>
                        </div>
                    </form>
                </Panel>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Panel title="Plans & credits">
                    {subscriptions.length === 0 ? (
                        <EmptyState message="No plans yet." />
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {subscriptions.map((sub) => (
                                <li key={sub.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-slate-900">
                                            {t(sub.name)} <span className="text-xs font-normal text-slate-400">· {t(sub.source)}</span>
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {sub.cv_limit === null ? t('Unlimited CVs') : t('{used} of {limit} CVs used', { used: sub.cvs_used, limit: sub.cv_limit })}
                                            {sub.ends_at && ` · ${t('Ends {date}', { date: formatDate(sub.ends_at, locale) })}`}
                                        </p>
                                    </div>
                                    <StatusBadge status={sub.status === 'cancelled' ? 'cancelled' : sub.is_usable ? 'active' : 'expired'} />
                                    {sub.is_usable && (
                                        <button
                                            type="button"
                                            className="btn btn-ghost btn-sm text-rose-600"
                                            onClick={() => confirm(t('Cancel this plan?')) && router.post(route('admin.subscriptions.cancel', sub.id), {}, { preserveScroll: true })}
                                        >
                                            {t('Cancel')}
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel title="Orders">
                    {orders.length === 0 ? (
                        <EmptyState message="No orders yet." />
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {orders.map((order) => (
                                <li key={order.id}>
                                    <Link href={route('admin.orders.show', order.id)} className="flex flex-wrap items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                                        <div className="min-w-0 flex-1">
                                            <p className="font-mono text-xs font-semibold text-slate-700">{order.number}</p>
                                            <p className="text-xs text-slate-500">
                                                {t(order.plan_name)} · {formatDate(order.created_at, locale)}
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
            </div>

            <Panel title={t('CVs ({n})', { n: user.cvs_count })}>
                {cvs.length === 0 ? (
                    <EmptyState message="This user has not created any CVs yet." />
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {cvs.map((cv) => (
                            <li key={cv.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-900">{cv.title}</p>
                                    <p className="truncate text-xs text-slate-500">
                                        {cv.personal_info?.full_name || '—'} · {t('Edited {time}', { time: formatDate(cv.updated_at, locale) })}
                                    </p>
                                </div>
                                <a href={route('cv.preview', cv.id)} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                                    <Eye />
                                    {t('Preview')}
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        </AdminLayout>
    );
}
