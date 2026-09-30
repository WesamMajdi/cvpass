import { Panel } from '@/components/admin/ui';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { cn } from '@/lib/utils';
import { type PaymentMethod } from '@/types';
import { useForm } from '@inertiajs/react';
import { LoaderCircle, Plus, Trash2 } from 'lucide-react';

type Settings = {
    site_name: string;
    support_email: string;
    whatsapp: string;
    signup_bonus_cvs: number;
    announcement: string;
    announcement_ar: string;
    payment_methods: PaymentMethod[];
};

export default function AdminSettings({ settings }: { settings: Settings }) {
    const { t } = useLocale();
    const form = useForm<Settings>({ ...settings, announcement: settings.announcement ?? '', announcement_ar: settings.announcement_ar ?? '' });
    const errors = form.errors as Record<string, string>;

    const setMethod = (index: number, patch: Partial<PaymentMethod>) => {
        form.setData(
            'payment_methods',
            form.data.payment_methods.map((m, i) => (i === index ? { ...m, ...patch } : m)),
        );
    };

    const addMethod = () =>
        form.setData('payment_methods', [
            ...form.data.payment_methods,
            { key: `method_${form.data.payment_methods.length + 1}`, name: '', name_ar: '', enabled: true, account: '', account_name: '', instructions: '', instructions_ar: '' },
        ]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(route('admin.settings.update'), { preserveScroll: true });
    };

    return (
        <AdminLayout title="Settings" description="Site details, sign-up bonus and payment methods.">
            <form onSubmit={submit} className="flex flex-col gap-6">
                <Panel title="General" bodyClassName="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                    <div>
                        <label className="field-label">{t('Site name')}</label>
                        <input className="field" value={form.data.site_name} onChange={(e) => form.setData('site_name', e.target.value)} />
                        {errors.site_name && <p className="mt-1 text-xs text-rose-600">{errors.site_name}</p>}
                    </div>
                    <div>
                        <label className="field-label">{t('Support email')}</label>
                        <input className="field" dir="ltr" value={form.data.support_email ?? ''} onChange={(e) => form.setData('support_email', e.target.value)} />
                        {errors.support_email && <p className="mt-1 text-xs text-rose-600">{errors.support_email}</p>}
                    </div>
                    <div>
                        <label className="field-label">{t('WhatsApp number')}</label>
                        <input className="field" dir="ltr" placeholder="+970599000000" value={form.data.whatsapp ?? ''} onChange={(e) => form.setData('whatsapp', e.target.value)} />
                    </div>
                    <div>
                        <label className="field-label">{t('Free CVs for new accounts')}</label>
                        <input
                            type="number"
                            min={0}
                            max={50}
                            className="field"
                            value={form.data.signup_bonus_cvs}
                            onChange={(e) => form.setData('signup_bonus_cvs', Number(e.target.value))}
                        />
                        <p className="mt-1 text-xs text-slate-500">{t('0 = new users must buy a plan before creating a CV.')}</p>
                    </div>
                    <div>
                        <label className="field-label">{t('Announcement bar (English)')}</label>
                        <input className="field" value={form.data.announcement} onChange={(e) => form.setData('announcement', e.target.value)} />
                    </div>
                    <div>
                        <label className="field-label">{t('Announcement bar (Arabic)')}</label>
                        <input className="field" dir="rtl" value={form.data.announcement_ar} onChange={(e) => form.setData('announcement_ar', e.target.value)} />
                    </div>
                </Panel>

                <Panel
                    title="Payment methods"
                    action={
                        <button type="button" onClick={addMethod} className="btn btn-secondary btn-sm">
                            <Plus />
                            {t('Add method')}
                        </button>
                    }
                    bodyClassName="flex flex-col gap-4 p-5"
                >
                    {form.data.payment_methods.map((method, i) => (
                        <div key={i} className={cn('rounded-2xl border p-4 sm:p-5', method.enabled ? 'border-slate-200' : 'border-dashed border-slate-200 bg-slate-50/60')}>
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-900">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={method.enabled}
                                        onClick={() => setMethod(i, { enabled: !method.enabled })}
                                        className={cn('relative h-6 w-11 rounded-full transition', method.enabled ? 'bg-brand-600' : 'bg-slate-300')}
                                    >
                                        <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', method.enabled ? 'start-[22px]' : 'start-0.5')} />
                                    </button>
                                    {method.name || t('New method')}
                                </label>
                                <button
                                    type="button"
                                    onClick={() => form.setData('payment_methods', form.data.payment_methods.filter((_, idx) => idx !== i))}
                                    className="btn btn-ghost btn-sm text-rose-600"
                                    aria-label={t('Delete')}
                                >
                                    <Trash2 />
                                </button>
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                    <label className="field-label">{t('Key')}</label>
                                    <input className="field font-mono" dir="ltr" value={method.key} onChange={(e) => setMethod(i, { key: e.target.value })} />
                                    {errors[`payment_methods.${i}.key`] && <p className="mt-1 text-xs text-rose-600">{errors[`payment_methods.${i}.key`]}</p>}
                                </div>
                                <div>
                                    <label className="field-label">{t('Name (English)')}</label>
                                    <input className="field" value={method.name} onChange={(e) => setMethod(i, { name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="field-label">{t('Name (Arabic)')}</label>
                                    <input className="field" dir="rtl" value={method.name_ar} onChange={(e) => setMethod(i, { name_ar: e.target.value })} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="field-label">{t('Account / wallet number shown to customers')}</label>
                                    <input className="field font-mono" dir="ltr" value={method.account} onChange={(e) => setMethod(i, { account: e.target.value })} />
                                </div>
                                <div>
                                    <label className="field-label">{t('Account holder name')}</label>
                                    <input className="field" value={method.account_name ?? ''} onChange={(e) => setMethod(i, { account_name: e.target.value })} />
                                </div>
                                <div className="sm:col-span-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="field-label">{t('Instructions (English)')}</label>
                                        <textarea rows={4} className="field" value={method.instructions} onChange={(e) => setMethod(i, { instructions: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="field-label">{t('Instructions (Arabic)')}</label>
                                        <textarea rows={4} dir="rtl" className="field" value={method.instructions_ar} onChange={(e) => setMethod(i, { instructions_ar: e.target.value })} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {errors.payment_methods && <p className="text-sm text-rose-600">{errors.payment_methods}</p>}
                </Panel>

                <div className="sticky bottom-4 z-10 flex justify-end">
                    <button type="submit" disabled={form.processing} className="btn btn-primary btn-lg shadow-lift">
                        {form.processing && <LoaderCircle className="animate-spin" />}
                        {t('Save settings')}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
