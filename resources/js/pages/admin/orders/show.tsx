import { PaymentReview } from '@/components/admin/payment-review';
import { EmptyState, Panel } from '@/components/admin/ui';
import { StatusBadge } from '@/components/billing/status-badge';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate, formatMoney } from '@/lib/format';
import { type Order, type PaymentMethod } from '@/types';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, BadgeCheck, Ban, CreditCard, Trash2 } from 'lucide-react';

export default function AdminOrderShow({ order, methods }: { order: Order; methods: PaymentMethod[] }) {
    const { t, isAr, locale } = useLocale();
    const Back = isAr ? ArrowRight : ArrowLeft;
    const noteForm = useForm({ admin_note: order.admin_note ?? '' });

    const markPaid = () => {
        if (confirm(t('Mark this order as paid and activate the plan?'))) router.post(route('admin.orders.paid', order.id), {}, { preserveScroll: true });
    };
    const cancel = () => {
        if (confirm(t('Cancel this order?'))) router.post(route('admin.orders.cancel', order.id), {}, { preserveScroll: true });
    };
    const destroy = () => {
        if (confirm(t('Delete this order permanently?'))) router.delete(route('admin.orders.destroy', order.id));
    };

    const methodName = (key: string) => {
        const method = methods.find((m) => m.key === key);
        return method ? (isAr ? method.name_ar : method.name) : key === 'manual' ? t('Manual') : key;
    };

    return (
        <AdminLayout title="Order details">
            <Link href={route('admin.orders.index')} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-600">
                <Back className="size-4" />
                {t('All orders')}
            </Link>

            <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="font-mono text-xl font-bold text-slate-900">{order.number}</h1>
                        <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        {t(order.plan_name)} · {formatDate(order.created_at, locale, true)}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="me-2 font-display text-3xl font-extrabold text-slate-900" dir="ltr">
                        {formatMoney(order.amount, order.currency, locale)}
                    </span>
                    {order.status !== 'paid' && (
                        <button type="button" onClick={markPaid} className="btn btn-success">
                            <BadgeCheck />
                            {t('Mark as paid')}
                        </button>
                    )}
                    {order.status !== 'paid' && order.status !== 'cancelled' && (
                        <button type="button" onClick={cancel} className="btn btn-secondary">
                            <Ban />
                            {t('Cancel')}
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="flex flex-col gap-6">
                    <Panel title="Payments" bodyClassName="flex flex-col gap-4 p-5">
                        {order.payments && order.payments.length > 0 ? (
                            order.payments.map((payment) => <PaymentReview key={payment.id} payment={payment} methodName={methodName(payment.method)} />)
                        ) : (
                            <EmptyState message="The customer has not submitted a payment yet." icon={CreditCard} />
                        )}
                    </Panel>

                    <Panel title="Internal note" bodyClassName="p-5">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                noteForm.patch(route('admin.orders.update', order.id), { preserveScroll: true });
                            }}
                            className="flex flex-col gap-3"
                        >
                            <textarea rows={3} className="field" value={noteForm.data.admin_note} onChange={(e) => noteForm.setData('admin_note', e.target.value)} />
                            <button type="submit" disabled={noteForm.processing} className="btn btn-secondary self-start">
                                {t('Save note')}
                            </button>
                        </form>
                    </Panel>
                </div>

                <div className="flex flex-col gap-6">
                    {order.user && (
                        <Panel title="Customer" bodyClassName="p-5">
                            <Link href={route('admin.users.show', order.user.id)} className="flex items-center gap-3">
                                <UserAvatar user={order.user} className="size-11" />
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-slate-900">{order.user.name}</p>
                                    <p className="truncate text-sm text-slate-500">{order.user.email}</p>
                                </div>
                            </Link>
                        </Panel>
                    )}

                    <Panel title="Plan" bodyClassName="flex flex-col gap-2.5 p-5 text-sm">
                        <div className="flex justify-between">
                            <span className="text-slate-500">{t('Plan')}</span>
                            <span className="font-semibold text-slate-900">{order.plan ? (isAr ? order.plan.name_ar : order.plan.name) : order.plan_name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">{t('CVs')}</span>
                            <span className="font-semibold text-slate-900">{order.plan?.cv_limit ?? t('Unlimited')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">{t('Duration')}</span>
                            <span className="font-semibold text-slate-900">{order.plan?.duration_days ? t('{n} days', { n: order.plan.duration_days }) : t('No expiry')}</span>
                        </div>
                        {order.paid_at && (
                            <div className="flex justify-between">
                                <span className="text-slate-500">{t('Paid at')}</span>
                                <span className="font-semibold text-slate-900">{formatDate(order.paid_at, locale, true)}</span>
                            </div>
                        )}
                        {order.subscription && (
                            <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-emerald-700">
                                {t('Plan active until {date}', { date: order.subscription.ends_at ? formatDate(order.subscription.ends_at, locale) : t('No expiry') })}
                            </p>
                        )}
                    </Panel>

                    <button type="button" onClick={destroy} className="btn btn-ghost self-start text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                        <Trash2 />
                        {t('Delete order')}
                    </button>
                </div>
            </div>
        </AdminLayout>
    );
}
