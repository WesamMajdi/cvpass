import { usePlanPeriod } from '@/components/billing/pricing-grid';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type Plan } from '@/types';
import { router, useForm } from '@inertiajs/react';
import { Check, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';

type Row = Plan & { paid_orders: number; active_subscriptions: number; revenue: number | null };

type FormData = {
    name: string;
    name_ar: string;
    description: string;
    description_ar: string;
    price: string;
    currency: string;
    cv_limit: string;
    duration_days: string;
    features: string;
    features_ar: string;
    is_popular: boolean;
    is_active: boolean;
    sort_order: string;
};

const toForm = (plan?: Plan): FormData => ({
    name: plan?.name ?? '',
    name_ar: plan?.name_ar ?? '',
    description: plan?.description ?? '',
    description_ar: plan?.description_ar ?? '',
    price: plan ? String(plan.price) : '',
    currency: plan?.currency ?? 'ILS',
    cv_limit: plan?.cv_limit ? String(plan.cv_limit) : '',
    duration_days: plan?.duration_days ? String(plan.duration_days) : '',
    features: (plan?.features ?? []).join('\n'),
    features_ar: (plan?.features_ar ?? []).join('\n'),
    is_popular: plan?.is_popular ?? false,
    is_active: plan?.is_active ?? true,
    sort_order: String(plan?.sort_order ?? 0),
});

function PlanForm({ plan, onDone }: { plan?: Plan; onDone: () => void }) {
    const { t } = useLocale();
    const form = useForm<FormData>(toForm(plan));

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            price: Number(data.price),
            cv_limit: data.cv_limit ? Number(data.cv_limit) : null,
            duration_days: data.duration_days ? Number(data.duration_days) : null,
            sort_order: Number(data.sort_order || 0),
            features: data.features.split('\n').map((s) => s.trim()).filter(Boolean),
            features_ar: data.features_ar.split('\n').map((s) => s.trim()).filter(Boolean),
        }));
        const options = { preserveScroll: true, onSuccess: onDone };
        if (plan) form.put(route('admin.plans.update', plan.id), options);
        else form.post(route('admin.plans.store'), options);
    };

    const err = (key: keyof FormData) => form.errors[key] && <p className="mt-1 text-xs text-rose-600">{form.errors[key]}</p>;

    return (
        <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label className="field-label">{t('Name (English)')}</label>
                <input className="field" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
                {err('name')}
            </div>
            <div>
                <label className="field-label">{t('Name (Arabic)')}</label>
                <input className="field" dir="rtl" value={form.data.name_ar} onChange={(e) => form.setData('name_ar', e.target.value)} required />
                {err('name_ar')}
            </div>
            <div className="sm:col-span-2 grid grid-cols-3 gap-3">
                <div>
                    <label className="field-label">{t('Price')}</label>
                    <input type="number" step="0.01" min="0" className="field" value={form.data.price} onChange={(e) => form.setData('price', e.target.value)} required />
                    {err('price')}
                </div>
                <div>
                    <label className="field-label">{t('Currency')}</label>
                    <select className="field" value={form.data.currency} onChange={(e) => form.setData('currency', e.target.value)}>
                        <option value="ILS">ILS ₪</option>
                        <option value="USD">USD $</option>
                        <option value="JOD">JOD</option>
                    </select>
                </div>
                <div>
                    <label className="field-label">{t('Order')}</label>
                    <input type="number" min="0" className="field" value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
                </div>
            </div>
            <div>
                <label className="field-label">{t('CV limit')}</label>
                <input type="number" min="1" className="field" placeholder={t('Empty = unlimited')} value={form.data.cv_limit} onChange={(e) => form.setData('cv_limit', e.target.value)} />
                {err('cv_limit')}
            </div>
            <div>
                <label className="field-label">{t('Duration (days)')}</label>
                <input type="number" min="1" className="field" placeholder={t('Empty = never expires')} value={form.data.duration_days} onChange={(e) => form.setData('duration_days', e.target.value)} />
                {err('duration_days')}
            </div>
            <div>
                <label className="field-label">{t('Description (English)')}</label>
                <textarea rows={2} className="field" value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} />
            </div>
            <div>
                <label className="field-label">{t('Description (Arabic)')}</label>
                <textarea rows={2} dir="rtl" className="field" value={form.data.description_ar} onChange={(e) => form.setData('description_ar', e.target.value)} />
            </div>
            <div>
                <label className="field-label">{t('Features (English, one per line)')}</label>
                <textarea rows={5} className="field" value={form.data.features} onChange={(e) => form.setData('features', e.target.value)} />
            </div>
            <div>
                <label className="field-label">{t('Features (Arabic, one per line)')}</label>
                <textarea rows={5} dir="rtl" className="field" value={form.data.features_ar} onChange={(e) => form.setData('features_ar', e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input type="checkbox" className="size-4 accent-brand-600" checked={form.data.is_active} onChange={(e) => form.setData('is_active', e.target.checked)} />
                    {t('Visible on the pricing page')}
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input type="checkbox" className="size-4 accent-brand-600" checked={form.data.is_popular} onChange={(e) => form.setData('is_popular', e.target.checked)} />
                    {t('Highlight as most popular')}
                </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 sm:col-span-2">
                <button type="button" onClick={onDone} className="btn btn-secondary">
                    {t('Cancel')}
                </button>
                <button type="submit" disabled={form.processing} className="btn btn-primary">
                    {t(plan ? 'Save plan' : 'Create plan')}
                </button>
            </div>
        </form>
    );
}

export default function AdminPlans({ plans }: { plans: Row[] }) {
    const { t, isAr, locale } = useLocale();
    const period = usePlanPeriod();
    const [editing, setEditing] = useState<Plan | null | 'new'>(null);

    const remove = (plan: Plan) => {
        if (confirm(t('Delete this plan? Plans with orders are hidden instead.'))) router.delete(route('admin.plans.destroy', plan.id), { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Plans"
            description="Set prices, CV limits and what each package includes."
            actions={
                <button type="button" onClick={() => setEditing('new')} className="btn btn-primary">
                    <Plus />
                    {t('New plan')}
                </button>
            }
        >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {plans.map((plan) => (
                    <div key={plan.id} className={cn('card relative flex flex-col gap-4 p-6', !plan.is_active && 'opacity-60')}>
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-display text-lg font-bold text-slate-900">{isAr ? plan.name_ar : plan.name}</h3>
                                    {plan.is_popular && <Star className="size-4 fill-amber-400 text-amber-400" />}
                                    {!plan.is_active && <EyeOff className="size-4 text-slate-400" />}
                                </div>
                                <p className="text-sm text-slate-500">{isAr ? plan.name : plan.name_ar}</p>
                            </div>
                            <div className="text-end">
                                <p className="font-display text-2xl font-extrabold text-slate-900" dir="ltr">
                                    {formatMoney(plan.price, plan.currency, locale)}
                                </p>
                                <p className="text-xs text-slate-500">{period(plan)}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <span className="chip bg-brand-50 text-brand-700">{plan.cv_limit === null ? t('Unlimited CVs') : t(plan.cv_limit === 1 ? '{n} CV' : '{n} CVs', { n: plan.cv_limit })}</span>
                            <span className="chip bg-slate-100 text-slate-600">{plan.duration_days ? t('{n} days', { n: plan.duration_days }) : t('No expiry')}</span>
                        </div>

                        <ul className="flex flex-col gap-1.5 text-sm text-slate-600">
                            {((isAr ? plan.features_ar : plan.features) ?? []).slice(0, 4).map((f) => (
                                <li key={f} className="flex items-start gap-2">
                                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                                    {f}
                                </li>
                            ))}
                        </ul>

                        <div className="mt-auto grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                            <div>
                                <p className="font-display text-lg font-bold text-slate-900">{plan.paid_orders}</p>
                                <p className="text-[11px] text-slate-500">{t('Sold')}</p>
                            </div>
                            <div>
                                <p className="font-display text-lg font-bold text-slate-900">{plan.active_subscriptions}</p>
                                <p className="text-[11px] text-slate-500">{t('Active')}</p>
                            </div>
                            <div>
                                <p className="font-display text-lg font-bold text-emerald-600" dir="ltr">
                                    {formatMoney(plan.revenue ?? 0, plan.currency, locale)}
                                </p>
                                <p className="text-[11px] text-slate-500">{t('Revenue')}</p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button type="button" onClick={() => setEditing(plan)} className="btn btn-secondary flex-1">
                                <Pencil />
                                {t('Edit')}
                            </button>
                            <button type="button" onClick={() => remove(plan)} className="btn btn-ghost text-rose-600 hover:bg-rose-50" aria-label={t('Delete')}>
                                <Trash2 />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{t(editing === 'new' ? 'New plan' : 'Edit plan')}</DialogTitle>
                    </DialogHeader>
                    {editing !== null && <PlanForm key={editing === 'new' ? 'new' : editing.id} plan={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
